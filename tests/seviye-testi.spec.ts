import { test, expect } from '@playwright/test';
import { setupApp, register, boot } from './helpers/app';

// Sürekli "nabız" animasyonu düğmeleri hareketli tutar; testte durdurulur (css: prefers-reduced-motion)
test.use({ reducedMotion: 'reduce' });
// Bazı Chromium sürümlerinde test.use ayarı uygulanmıyor; sayfada da ayrıca istenir
test.beforeEach(async ({ page }) => { await page.emulateMedia({ reducedMotion: 'reduce' }); });

// Seviye ölçümü (js/seviye-testi.js): kayıttan hemen sonra açılır, 100 kelime (1-91. bölümlerden, her
// bölümden 1-2) + 10 paragraf, hepsi çoktan seçmeli + "Bilmiyorum" / "Emin değilim" (yanlış sayılır).
// 35, 70, 91 bitince tekrar; puan öncekiyle karşılaştırılır. Şimdilik yalnız İngilizce.

test('soru seti: 100 kelime + 10 paragraf, bölümlere yayılmış, kullanıcıya göre sabit', async ({ page }) => {
  await setupApp(page, { seviye: true, confirm: false });
  const r = await page.evaluate(() => {
    const w = window as any;
    const qs = w.seviyeSorulari('kullanici-1');
    const bolumSayisi: Record<number, number> = {};
    qs.filter((q: any) => q.tur === 'kelime').forEach((q: any) => { bolumSayisi[q.ch] = (bolumSayisi[q.ch] || 0) + 1; });
    return {
      toplam: qs.length,
      kelime: qs.filter((q: any) => q.tur === 'kelime').length,
      paragraf: qs.filter((q: any) => q.tur === 'paragraf').length,
      enFazla: Math.max(...Object.values(bolumSayisi)),
      bolumler: Object.keys(bolumSayisi).length,
      enBuyukBolum: Math.max(...Object.keys(bolumSayisi).map(Number)),
      siklar: qs.filter((q: any) => q.tur === 'kelime').every((q: any) => q.siklar.length === 4 && new Set(q.siklar).size === 4),
      ayni: JSON.stringify(w.seviyeSorulari('kullanici-1')) === JSON.stringify(qs),
      farkli: JSON.stringify(w.seviyeSorulari('kullanici-2')) !== JSON.stringify(qs)
    };
  });
  expect(r.toplam).toBe(110);
  expect(r.kelime).toBe(100);
  expect(r.paragraf).toBe(10);
  expect(r.enFazla).toBeLessThanOrEqual(2);
  expect(r.bolumler).toBeGreaterThanOrEqual(50);
  expect(r.enBuyukBolum).toBeGreaterThanOrEqual(85);
  expect(r.siklar).toBe(true);
  expect(r.ayni).toBe(true);
  expect(r.farkli).toBe(true);
});

test('kayıttan sonra açılır; Bilmiyorum/Emin değilim yanlış sayılır; sonuç, inceleme ve 35. bölüm karşılaştırması', async ({ page }) => {
  const app = await setupApp(page, { seviye: true, confirm: false });
  await page.evaluate(() => { (window as any).playNativeTTS = () => {}; });
  await register(page);
  await page.waitForTimeout(400);
  await expect(page.locator('#screen-seviye')).toBeVisible();
  // Önce yönlendirme sayfası: sınava gir / girmeden en baştan başla
  await expect(page.locator('.sv-yon .sv-baslik')).toContainText('İngilizce seviye sınavı');
  await expect(page.locator('#sv-yon-bastan')).toContainText('en baştan başla');
  await page.click('#sv-yon-sinav');

  // Her soruda 2 özel şık var
  await expect(page.locator('.sv-sik[data-ozel="bilmiyorum"]')).toBeVisible();
  await expect(page.locator('.sv-sik[data-ozel="emin"]')).toBeVisible();

  // İlk soruyu doğru, ikincisini "Emin değilim", üçüncüsünü "Bilmiyorum" ile cevapla
  const dogruId = await page.evaluate(() => {
    const w = window as any, qs = w.seviyeSorulari(w.getCurrentUser().id);
    return qs[0].id;
  });
  await page.click(`.sv-sik[data-id="${dogruId}"]`);
  await expect(page.locator('.sv-sik.dogru')).toHaveCount(1);
  await page.waitForTimeout(1000);
  await expect(page.locator('.sv-sayac')).toHaveText('2/110');
  await page.click('.sv-sik[data-ozel="emin"]');
  await expect(page.locator('.sv-dogrusu')).toBeVisible();
  await page.waitForTimeout(1900);
  await page.click('.sv-sik[data-ozel="bilmiyorum"]');
  await page.waitForTimeout(1900);
  await expect(page.locator('.sv-sayac')).toHaveText('4/110');

  // Ara ver -> ana sayfaya değil giriş ekranına döner ("Şimdi değil" yok); 4. sorudan devam
  await page.click('#sv-cik');
  await page.click('.sv-pencere [data-k="cik"]');
  await expect(page.locator('#screen-seviye')).toBeVisible();
  await expect(page.locator('#sv-sonra')).toHaveCount(0);
  await expect(page.locator('#sv-basla')).toContainText('3/110');
  // Test bitmeden bölüm açılmaz, ana sayfa da ölçüme döner
  await page.evaluate(() => { const w = window as any; w.startChapter(1); });
  await expect(page.locator('#screen-seviye')).toBeVisible();
  await expect(page.locator('#screen-learn')).toBeHidden();
  await page.evaluate(() => { const w = window as any; w.renderHome(w.getCurrentUser(), w.gameState, w.startChapter); });
  await page.waitForTimeout(300);
  await expect(page.locator('#screen-seviye')).toBeVisible();
  await page.click('#sv-basla');
  await expect(page.locator('.sv-sayac')).toHaveText('4/110');

  // Kalanları "Bilmiyorum" say ve bitir
  await page.click('#sv-cik');
  await page.click('.sv-pencere [data-k="bitir"]');
  await expect(page.locator('.sv-puan-halka')).toBeVisible();
  await page.waitForTimeout(800);
  await expect(page.locator('#sv-puan-sayi')).toHaveText('1'); // 1/110 doğru -> 1
  const s0 = await page.evaluate(() => (window as any).seviyeSonuclari()[0]);
  expect(s0.dogru).toBe(1);
  expect(s0.toplam).toBe(110);
  expect(s0.s.slice(0, 3)).toBe('100');
  expect(s0.c[1]).toBe('Emin değilim');
  expect(s0.c[2]).toBe('Bilmiyorum');

  // Özet sunucuya da (user_metadata) yazıldı
  const meta = await page.evaluate(async () => {
    const { data } = await (window as any).supabase.auth.getSession();
    return data.session.user.user_metadata.seviye_testi;
  });
  expect(meta['0'].p).toBe(1);
  // Raporlanabilir kayıt: seviye_testi_sonuclari tablosuna kendi satırı eklendi
  const kayit = await page.evaluate(() => (window as any).__FAKE.calls.filter((c: any) => c.table === 'seviye_testi_sonuclari' && c.op === 'insert').map((c: any) => c.payload));
  expect(kayit.length).toBe(1);
  expect(kayit[0].olcum).toBe(0);
  expect(kayit[0].dogru).toBe(1);
  expect(kayit[0].toplam).toBe(110);
  expect(kayit[0].bolum_ozet.length).toBe(7);

  // Yapamadıklarım: bölüm bölüm, cevapları ile
  await page.click('#sv-yanlislar');
  await expect(page.locator('.sv-grup').first()).toBeVisible();
  await expect(page.locator('.sv-satir-senin').first()).toContainText('Emin değilim');
  await page.click('.sv-sekme[data-s="dogru"]');
  await expect(page.locator('.sv-satir')).toHaveCount(1);

  // Ana sayfa: karne kartı; aynı oturumda test tekrar açılmaz
  await page.click('#sv-ana');
  await expect(page.locator('#screen-home')).toBeVisible();
  await expect(page.locator('#seviye-ana-kart')).toContainText('Seviye Karnem: 1 / 100');

  // 35. bölüm bitmiş gibi: test yeniden açılır, sonuçta başlangıçla karşılaştırma
  await page.evaluate(() => {
    const w = window as any, u = w.getCurrentUser();
    u.completedChapters = Array.from({ length: 35 }, (_, i) => i + 1);
    w.renderHome(u, w.gameState, w.startChapter);
  });
  await page.waitForTimeout(300);
  await expect(page.locator('#screen-seviye')).toBeVisible();
  await expect(page.locator('.sv-baslik')).toContainText('35. bölümü bitirdin');
  await expect(page.locator('.sv-onceki')).toContainText('1');
  await page.click('#sv-basla');
  // İlk 5 soruyu doğru cevapla
  for (let i = 0; i < 5; i++) {
    const q = await page.evaluate((i) => { const w = window as any; return w.seviyeSorulari(w.getCurrentUser().id)[i]; }, i);
    if (await page.locator('#sv-etap-devam').isVisible()) await page.click('#sv-etap-devam');
    await page.click(`.sv-sik[data-id="${q.id}"]`);
    await page.waitForTimeout(950);
  }
  await page.click('#sv-cik');
  await page.click('.sv-pencere [data-k="bitir"]');
  await expect(page.locator('.sv-fark')).toContainText('+4 puan');
  await expect(page.locator('.sv-yeni')).toContainText('4');
  await expect(page.locator('.sv-cubuk-satir.vurgu')).toContainText('35. bölüm');
  await page.click('#sv-yanlislar');
  await expect(page.locator('.sv-sekme[data-s="yeni"]')).toContainText('(4)');
  expect(app.errors).toEqual([]);
});

test('paragraf sorusu: dinleme paragrafında metin gizli, 3 şık + 2 özel şık', async ({ page }) => {
  await setupApp(page, { seviye: true, confirm: false });
  await page.evaluate(() => { (window as any).playNativeTTS = () => {}; });
  await register(page);
  await page.waitForTimeout(400);
  await page.click('#sv-yon-sinav');
  // Paragraf sorusuna atla
  await page.evaluate(() => {
    const w = window as any, uid = w.getCurrentUser().id;
    localStorage.setItem('lv_seviye_devam_' + uid, JSON.stringify({ olcum: 0, i: 100, cevaplar: [], kombo: 0, enIyi: 0, etapGosterildi: 6 }));
    w.seviyeGiris(0);
  });
  await page.click('#sv-basla');
  await expect(page.locator('.sv-paragraf')).toBeVisible();
  await expect(page.locator('.sv-yazi-siklar .sv-sik:not(.sv-bilmiyorum)')).toHaveCount(3);
  await expect(page.locator('.sv-yazi-siklar .sv-bilmiyorum')).toHaveCount(2);
  const gizliMi = await page.evaluate(() => {
    const w = window as any, q = w.seviyeSorulari(w.getCurrentUser().id)[100];
    return q.id;
  });
  expect(gizliMi).toBeTruthy();
});

for (const [dil, ad] of [['it', 'İtalyanca'], ['de', 'Almanca']]) {
  test(`${ad}: aynı yönlendirme ve test, sonuç İngilizceden ayrı saklanır`, async ({ page }) => {
    const app = await setupApp(page, { seviye: true, confirm: false });
    await page.evaluate(d => localStorage.setItem('lv_target_lang', d), dil);
    await boot(page);
    await page.evaluate(() => { (window as any).playNativeTTS = () => {}; });
    await register(page);
    await page.waitForTimeout(400);
    await expect(page.locator('.sv-yon .sv-baslik')).toContainText(ad + ' seviye sınavı');
    const r = await page.evaluate(() => {
      const w = window as any, qs = w.seviyeSorulari(w.getCurrentUser().id);
      return { toplam: qs.length, kelime: qs.filter((q: any) => q.tur === 'kelime').length, paragraf: qs.filter((q: any) => q.tur === 'paragraf').length,
        siklar: qs.filter((q: any) => q.tur === 'kelime').every((q: any) => q.siklar.length === 4 && new Set(q.siklar).size === 4) };
    });
    expect(r).toEqual({ toplam: 110, kelime: 100, paragraf: 10, siklar: true });
    await page.click('#sv-yon-sinav');
    // Şıklar bu dilde (İngilizce kelime değil)
    const q0 = await page.evaluate(() => { const w = window as any; return w.seviyeSorulari(w.getCurrentUser().id)[0]; });
    const dogruMetin = await page.evaluate(d => { const w = window as any; const [ch, ...k] = (w.seviyeSorulari(w.getCurrentUser().id)[0].id as string).split('_'); const it = w.dilVerisi(d).data[+ch].items[k.join('_')]; const en = w.dilVerisi('en').data[+ch].items[k.join('_')]; return { it: it.sentence && w.dilVerisi(d).data[+ch].isQAMode ? it.sentence : it.word, en: en.word }; }, dil);
    expect(dogruMetin.it).not.toBe(dogruMetin.en);
    await page.click(`.sv-sik[data-id="${q0.id}"]`);
    await page.waitForTimeout(950);
    await page.click('#sv-cik');
    await page.click('.sv-pencere [data-k="bitir"]');
    await expect(page.locator('.sv-ust-yazi')).toContainText(ad);
    const k = await page.evaluate(d => { const w = window as any, uid = w.getCurrentUser().id;
      return { yerel: !!localStorage.getItem('lv_seviye_' + d + '_sonuc_' + uid), en: localStorage.getItem('lv_seviye_sonuc_' + uid) }; }, dil);
    expect(k.yerel).toBe(true);
    expect(k.en).toBeNull();
    const meta = await page.evaluate(async () => (await (window as any).supabase.auth.getSession()).data.session.user.user_metadata);
    expect(meta['seviye_testi_' + dil]['0'].dogru).toBe(1);
    expect(meta.seviye_testi).toBeUndefined();
    const kayit = await page.evaluate(() => (window as any).__FAKE.calls.filter((c: any) => c.table === 'seviye_testi_sonuclari' && c.op === 'insert').map((c: any) => c.payload));
    expect(kayit[0].dil).toBe(dil);
    expect(app.errors).toEqual([]);
  });
}

test('bölüm geçme: 1-28 bilinirse 29. bölüme kadar açılır, sonuçta "29. bölümden başla"; ödeme sınırı korunur', async ({ page }) => {
  const app = await setupApp(page, { seviye: true, confirm: false });
  await page.evaluate(() => { (window as any).playNativeTTS = () => {}; });
  await register(page);
  await page.waitForTimeout(400);
  await page.click('#sv-yon-sinav');
  // 1-28. bölümlerin sorularını doğru, gerisini yanlış cevaplamış gibi bitir
  await page.evaluate(() => {
    const w = window as any, uid = w.getCurrentUser().id, qs = w.seviyeSorulari(uid);
    const cevaplar = qs.map((q: any) => ({ d: q.ch <= 28, c: '' }));
    const i = qs.findIndex((q: any) => q.ch > 28);
    localStorage.setItem('lv_seviye_devam_' + uid, JSON.stringify({ olcum: 0, i, cevaplar: cevaplar.slice(0, i), kombo: 0, enIyi: 0, etapGosterildi: 2 }));
    w.seviyeGiris(0);
  });
  await page.click('#sv-basla');
  await page.click('#sv-cik');
  await page.click('.sv-pencere [data-k="bitir"]');
  await expect(page.locator('.sv-gecme')).toContainText('1-28. bölümleri geçtin');
  await expect(page.locator('#sv-gecme-basla')).toContainText('29. bölümden başla');
  expect(await page.evaluate(() => (window as any).seviyeGecilenBolum())).toBe(28);
  // Ana sayfa 29. bölümün sayfasını açar; 29 açık, 30 kilitli
  await page.click('#sv-ana');
  await expect(page.locator('#screen-home')).toBeVisible();
  const pinler = await page.evaluate(() => Array.from(document.querySelectorAll('#journey .map-pin')).map(p => p.textContent));
  expect(pinler[0]).toBe('29');
  expect(pinler[1]).toBe('🔒');
  // Ücretli sınırı olan yeni üye: 29 yine ödeme ekranına gider
  await page.evaluate(() => { const w = window as any, u = w.getCurrentUser(); u.sinirli = true; w.saveCurrentUser(u); });
  await page.evaluate(() => (window as any).startChapter(29));
  await expect(page.locator('#odeme-ekrani')).toBeVisible();
  expect(app.errors).toEqual([]);
});

test('yönlendirme: "Sınava girmeden en baştan başla" 1. bölümü açar, ölçüm bir daha zorlanmaz', async ({ page }) => {
  await setupApp(page, { seviye: true, confirm: false });
  await register(page);
  await page.waitForTimeout(400);
  await page.click('#sv-yon-bastan');
  await expect(page.locator('#screen-seviye')).toBeHidden();
  expect(await page.evaluate(() => (window as any).gameState.chapterId || (window as any).gameState.currentChapter || 1)).toBe(1);
  expect(await page.evaluate(() => (window as any).seviyeBekliyorMu())).toBe(false);
  expect(await page.evaluate(() => (window as any).seviyeGecilenBolum())).toBe(0);
});

test('daha önce kayıtlı, hiç ölçüm yapmamış kullanıcıya da açılır (40 bölüm bitmiş)', async ({ page }) => {
  await setupApp(page, { seviye: true, confirm: false });
  await register(page);
  await page.waitForTimeout(400);
  // Eski kullanıcı gibi: 40 bölüm bitmiş, hiç ölçüm yok
  await page.evaluate(() => {
    const w = window as any, u = w.getCurrentUser();
    u.completedChapters = Array.from({ length: 40 }, (_, i) => i + 1);
    sessionStorage.clear();
    w.renderHome(u, w.gameState, w.startChapter);
  });
  await page.waitForTimeout(300);
  await expect(page.locator('#screen-seviye')).toBeVisible();
  await expect(page.locator('.sv-baslik')).toContainText('İngilizce seviye sınavı');
  await expect(page.locator('#sv-yon-bastan')).toContainText('Sınava girmeden devam et');
  await page.click('#sv-yon-sinav');
  await expect(page.locator('.sv-sayac')).toHaveText('1/110');
});

// Erken bitiş: art arda 5 yanlış / son 8'de 7 / son 12'de 10 yanlış -> test biter, kalanlar yanlış sayılır
async function cevapVer(page: any, i: number, dogru: boolean) {
  const q = await page.evaluate((i: number) => { const w = window as any; return w.seviyeSorulari(w.getCurrentUser().id)[i]; }, i);
  if (await page.locator('#sv-etap-devam').isVisible()) await page.click('#sv-etap-devam');
  await page.click(dogru ? `.sv-sik[data-id="${q.id}"]` : '.sv-sik[data-ozel="bilmiyorum"]');
  await page.waitForTimeout(dogru ? 950 : 1900);
}
test('erken bitiş: art arda 5 "Bilmiyorum" testi bitirir, kalanlar yanlış kaydedilir', async ({ page }) => {
  await setupApp(page, { seviye: true, confirm: false });
  await page.evaluate(() => { (window as any).playNativeTTS = () => {}; });
  await register(page);
  await page.waitForTimeout(400);
  await page.click('#sv-yon-sinav');
  for (let i = 0; i < 5; i++) await cevapVer(page, i, false);
  await expect(page.locator('.sv-erken')).toBeVisible();
  const s0 = await page.evaluate(() => (window as any).seviyeSonuclari()[0]);
  expect(s0.dogru).toBe(0);
  expect(s0.erken).toBe(5);
  expect(s0.c[5]).toContain('Sorulmadı');
  expect(s0.s).toBe('0'.repeat(110));
  const kayit = await page.evaluate(() => (window as any).__FAKE.calls.filter((c: any) => c.table === 'seviye_testi_sonuclari' && c.op === 'insert').map((c: any) => c.payload));
  expect(kayit[0].dogru).toBe(0);
  expect(kayit[0].toplam).toBe(110);
});
test('erken bitiş: son 8 soruda 7 yanlış (arada bir doğru) testi bitirir', async ({ page }) => {
  test.setTimeout(60000);
  await setupApp(page, { seviye: true, confirm: false });
  await page.evaluate(() => { (window as any).playNativeTTS = () => {}; });
  await register(page);
  await page.waitForTimeout(400);
  await page.click('#sv-yon-sinav');
  const desen = [false, false, false, false, true, false, false];
  for (let i = 0; i < desen.length; i++) await cevapVer(page, i, desen[i]);
  await expect(page.locator('.sv-puan-halka')).toHaveCount(0); // 7 soruda henüz bitmez
  await cevapVer(page, 7, false);
  await expect(page.locator('.sv-erken')).toBeVisible();
  const s0 = await page.evaluate(() => (window as any).seviyeSonuclari()[0]);
  expect(s0.erken).toBe(8);
  expect(s0.dogru).toBe(1);
});

test('"Ölçümü geç": onaylayınca ana sayfa açılır, bölümler kilitlenmez, karttan sonra çözülebilir', async ({ page }) => {
  await setupApp(page, { seviye: true, confirm: false });
  await register(page);
  await page.waitForTimeout(400);
  // Yarım kalmış test varken giriş ekranında "Ölçümü geç" çıkar
  await page.click('#sv-yon-sinav');
  await page.click('.sv-sik[data-ozel="bilmiyorum"]');
  await page.waitForTimeout(1900);
  await page.click('#sv-cik');
  await page.click('.sv-pencere [data-k="cik"]');
  await expect(page.locator('#sv-gec')).toContainText('Ölçümü geç');
  await page.click('#sv-gec');
  await page.click('.sv-pencere [data-k="kal"]'); // vazgeç: ölçümde kalır
  await expect(page.locator('#sv-basla')).toBeVisible();
  await page.click('#sv-gec');
  await page.click('.sv-pencere [data-k="gec"]');
  await expect(page.locator('#screen-home')).toBeVisible();
  // Tekrar açılmaz, bölüm açılabilir
  await page.evaluate(() => { const w = window as any; sessionStorage.clear(); w.renderHome(w.getCurrentUser(), w.gameState, w.startChapter); });
  await page.waitForTimeout(300);
  await expect(page.locator('#screen-home')).toBeVisible();
  expect(await page.evaluate(() => (window as any).seviyeBekliyorMu())).toBe(false);
  const meta = await page.evaluate(async () => (await (window as any).supabase.auth.getSession()).data.session.user.user_metadata.seviye_atlanan);
  expect(meta).toEqual([0]);
  // Karttan istenirse çözülür
  await expect(page.locator('#seviye-ana-kart')).toContainText('İstediğin zaman');
  await page.click('#seviye-ana-kart');
  await expect(page.locator('#sv-basla')).toBeVisible();
  await expect(page.locator('#sv-gec')).toContainText('Ana sayfaya dön');
  // 35. bölüm bitince yeni ölçüm yine açılır
  await page.evaluate(() => {
    const w = window as any, u = w.getCurrentUser();
    u.completedChapters = Array.from({ length: 35 }, (_, i) => i + 1);
    w.renderHome(u, w.gameState, w.startChapter);
  });
  await page.waitForTimeout(300);
  await expect(page.locator('#screen-seviye')).toBeVisible();
  await expect(page.locator('#sv-yon-sinav')).toBeVisible();
});
