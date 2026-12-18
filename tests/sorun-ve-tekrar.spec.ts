import { test, expect, Page } from '@playwright/test';
import { setupApp, register } from './helpers/app';

async function dilSec(page: Page, dil: string) {
  await page.evaluate(d => localStorage.setItem('lv_target_lang', d), dil);
  await page.reload(); await page.waitForTimeout(1500);
}

test('Sorun bildir: alıştırmada görünür, son saniyelerin kaydını Supabase\'e yazar, soruyu geçirir', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 760 });
  await setupApp(page, { confirm: false }); await register(page);
  await page.evaluate(() => { const w = window as any; w.playTTS = () => {}; w.playNativeTTS = () => {}; });
  await page.waitForTimeout(1600);
  expect(await page.locator('#btn-sorun-bildir').isVisible()).toBe(false);   // ana sayfada yok
  await page.evaluate(() => { const w = window as any; w.startChapter(7); });
  await page.waitForTimeout(3500);                                           // kayıt başlasın, biraz olay birikssin
  await expect(page.locator('#btn-sorun-bildir')).toBeVisible();
  const once = await page.evaluate(() => (window as any).gameState.qIndex);
  await page.click('#btn-sorun-bildir');
  await page.fill('.sorun-kutu textarea', 'el parçası yerleşmiyor');
  await page.click('.sorun-gonder');
  await expect(page.locator('.sorun-gec')).toBeVisible();
  const satir = await page.evaluate(() => {
    const T = (window as any).__FAKE.tablolar.sorun_raporlari;
    const r = T[T.length - 1];
    return { n: T.length, aciklama: r.aciklama, bicim: r.kayit_bicim, olay: r.kayit_olay_sayisi, uzunluk: r.kayit.length,
      bolum: r.bolum, durumBolum: r.durum.bolum, soru: r.durum.soru && r.durum.soru.tur,
      olaylar: r.olaylar.map((o: any) => o.tur), kisisel: JSON.stringify(r).includes('test@example.com') };
  });
  expect(satir.n).toBe(1);
  expect(satir.aciklama).toBe('el parçası yerleşmiyor');
  expect(satir.bicim).toBe('gzip-b64');
  expect(satir.olay).toBeGreaterThan(1);
  expect(satir.uzunluk).toBeGreaterThan(100);
  expect(satir.bolum).toBe(7);
  expect(satir.durumBolum).toBe(7);
  expect(satir.soru).toBeTruthy();
  expect(satir.olaylar).toContain('bolum');
  expect(satir.olaylar).toContain('soru');
  expect(satir.kisisel).toBe(false);
  // Kayıt geri açılabiliyor (izleme sayfasındaki gibi)
  const cozuldu = await page.evaluate(async () => {
    const T = (window as any).__FAKE.tablolar.sorun_raporlari; const r = T[T.length - 1];
    const ikili = atob(r.kayit); const buf = new Uint8Array(ikili.length);
    for (let i = 0; i < ikili.length; i++) buf[i] = ikili.charCodeAt(i);
    const olay = JSON.parse(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
    return { n: olay.length, tamGoruntu: olay.some((e: any) => e.type === 2) };
  });
  expect(cozuldu.n).toBeGreaterThan(1);
  expect(cozuldu.tamGoruntu).toBe(true);
  await page.click('.sorun-gec');
  expect(await page.evaluate(() => (window as any).gameState.qIndex)).toBe(once + 1);
  await expect(page.locator('.sorun-perde')).toHaveCount(0);
});

test('Tekrar bölümleri: son 6 bölüm en fazla 1 hatayla bittiyse eski akış', async ({ page }) => {
  await setupApp(page, { confirm: false }); await register(page);
  const r = await page.evaluate(async () => {
    const w = window as any;
    for (let n = 1; n <= 6; n++) w.bolumSonucuKaydet(n, n % 2, 20);   // 0 ya da 1 hata
    w.startChapter(7); await new Promise(r => setTimeout(r, 50));
    return { alt: w.gameState.questions.filter((q: any) => q.altBolum).length, ilk: w.gameState.questions[0].type,
      sunucu: (w.__FAKE.tablolar.bolum_sonuclari || []).length };
  });
  expect(r.alt).toBe(0);
  expect(r.ilk).toBe('drag-drop-scene');
  expect(r.sunucu).toBe(6);
});

test('Tekrar bölümleri: fazla hata yapana her bölüm için 30 soruluk alt bölüm + Geç (8 doğru)', async ({ page }) => {
  await setupApp(page, { confirm: false }); await register(page);
  await page.evaluate(() => { const w = window as any; w.playTTS = () => {}; w.playNativeTTS = () => {}; w.startWinnerMode = () => {}; });
  const r = await page.evaluate(async () => {
    const w = window as any;
    w.bolumSonucuKaydet(3, 2, 20);                                     // 3. bölüm 2 hata
    w.startChapter(7); await new Promise(r => setTimeout(r, 300));
    const qs = w.gameState.questions;
    const gruplar: any = {};
    qs.forEach((q: any) => { const k = q.altBolum ? (q.altBolum.ek ? 'b' + q.altBolum.kaynak : 'genel') : 'yok'; gruplar[k] = (gruplar[k] || 0) + 1; });
    const kaynakDogru = qs.filter((q: any) => q.altBolum && q.altBolum.ek).every((q: any) => w.CHAPTER_DATA[7].items[q.key].sourceChapter === q.altBolum.kaynak);
    const btn = document.getElementById('btn-alt-gec') as HTMLButtonElement;
    const ilk = { gorunur: btn && btn.style.display !== 'none', kapali: btn && btn.disabled, yazi: btn && btn.textContent,
      cubuk: (document.getElementById('alt-bolum-cubuk') || {} as any).textContent, ilerleme: document.getElementById('progress-text')!.textContent };
    for (let i = 0; i < 8; i++) {
      w.gameState.firstTry = true; w.correctAns(null, 'word');
      await new Promise(r => setTimeout(r, 1500));
    }
    const sonra = { kapali: btn.disabled, yazi: btn.textContent, qIndex: w.gameState.qIndex };
    btn.click(); await new Promise(r => setTimeout(r, 100));
    const gec = { qIndex: w.gameState.qIndex, alt: w.gameState.questions[w.gameState.qIndex].altBolum.no, kapali: btn.disabled };
    return { gruplar, kaynakDogru, ilk, sonra, gec };
  });
  expect(r.gruplar).toMatchObject({ b1: 30, b2: 30, b3: 30, b4: 30, b5: 30, b6: 30 });
  expect(r.gruplar.genel).toBeGreaterThan(0);
  expect(r.gruplar.yok).toBeUndefined();
  expect(r.kaynakDogru).toBe(true);
  expect(r.ilk.gorunur).toBe(true);
  expect(r.ilk.kapali).toBe(true);
  expect(r.ilk.cubuk).toContain('Alt bölüm 1/7');
  expect(r.ilk.ilerleme).toBe('1/30');
  expect(r.sonra.kapali).toBe(false);
  expect(r.gec.qIndex).toBe(30);
  expect(r.gec.alt).toBe(2);
  expect(r.gec.kapali).toBe(true);
});

test('Tekrar bölümleri EN/IT/DE: bütün 7\'nin katı bölümlerde alt bölümler kurulur ve sorular hatasız çizilir', async ({ page }) => {
  test.setTimeout(300000);
  await setupApp(page, { confirm: false }); await register(page);
  const hatalar: string[] = [];
  for (const dil of ['en', 'it', 'de']) {
    await dilSec(page, dil);
    const r = await page.evaluate(async () => {
      const w = window as any; const out: string[] = []; const ozet: string[] = [];
      w.playTTS = () => {}; w.playNativeTTS = () => {};
      localStorage.setItem('lv_tekrar_alt_zorla', '1');
      const eskiErr = console.error; const hataVar: string[] = []; console.error = (...a: any[]) => { hataVar.push(String(a[0])); };
      for (let id = 7; id <= 91; id += 7) {
        if (!w.altBolumluTekrarMi(id)) continue;
        w.startChapter(id); await new Promise(r => setTimeout(r, 30));
        const qs = w.gameState.questions;
        const ek = qs.filter((q: any) => q.altBolum && q.altBolum.ek);
        const kaynak = w.tekrarKaynakBolumleri(id);
        ozet.push(id + ':' + kaynak.join(','));
        if (kaynak.length < 6 && id !== 21 && id !== 28) out.push(id + ': kaynak bölüm az ' + kaynak.join(','));
        if (ek.length !== kaynak.length * 30) out.push(id + ': ' + ek.length + ' ek soru');
        // Her alt bölümden birkaç soruyu gerçekten çiz
        for (let i = 0; i < ek.length; i += 7) {
          hataVar.length = 0;
          w.gameState.qIndex = i; w.renderQuestion(); w.stopTimer && w.stopTimer();
          const sec = document.querySelector('.quiz-section:not(.hidden)');
          if (!sec || hataVar.length) { out.push(`${id} soru ${i} (${ek[i].type} ${ek[i].key}) çizilemedi ${hataVar.join(' ')}`); }
          if (w.gameState.qIndex !== i) out.push(`${id} soru ${i} atlandı`);
        }
      }
      console.error = eskiErr;
      localStorage.removeItem('lv_tekrar_alt_zorla');
      return { out, ozet };
    });
    console.log(dil, r.ozet.join(' | '));
    hatalar.push(...r.out.map(x => dil + ' ' + x));
  }
  expect(hatalar).toEqual([]);
});
