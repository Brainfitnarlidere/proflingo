import { test, expect, Page } from '@playwright/test';
import { setupApp, register } from './helpers/app';

// Ücretli paketler (js/odeme.js, supabase/odeme_paketleri.sql)
async function profilAyarla(page: Page, alanlar: Record<string, any>) {
  await page.evaluate(a => {
    const w = window as any;
    const p = Object.values(w.__FAKE.profiles)[0] as any;
    Object.assign(p, a);
    const u = w.profileToUser(p, { email: p.email, user_metadata: {} });
    w.saveCurrentUser(u);
    w.gameState.homePage = 1;
    w.renderHome(u, w.gameState, w.startChapter);
  }, alanlar);
}
const pinler = (page: Page) => page.locator('#journey .map-pin').allTextContents();

test.describe('Ödeme ekranı', () => {
  test('yeni üye 4. bölümde ödeme ekranını görür', async ({ page }) => {
    const app = await setupApp(page, { confirm: false });
    await register(page, 'yeni@example.com');
    await profilAyarla(page, { sinirli: true, completed_chapters: [1, 2, 3] });
    await page.evaluate(() => sessionStorage.setItem('lv_odeme_gosterildi', '1'));
    const p = await pinler(page);
    expect(p.slice(0, 4)).toEqual(['⭐', '⭐', '⭐', '🔒']);
    await page.locator('#journey .map-pin').nth(3).click();
    const ekran = page.locator('#odeme-ekrani');
    await expect(ekran).toBeVisible();
    await expect(ekran).toContainText('2.200 TL');
    await expect(ekran).toContainText('950 TL');
    await expect(ekran).toContainText('%57 indirim');
    await expect(ekran).toContainText('15 dakika içinde alırsanız');
    await expect(ekran.locator('[data-paket="90"]')).toContainText('4.400 TL');
    await expect(ekran.locator('[data-paket="90"]')).toContainText('1.250 TL');
    await expect(ekran.locator('[data-paket="90"]')).toContainText('%72 indirim');
    await expect(ekran).toContainText('Satın almak ve bilgi almak için 0531 820 1470 numaralı telefondan bizlere ulaşabilirsiniz.');
    await expect(ekran.locator('.odeme-ara')).toHaveAttribute('href', 'tel:+905318201470');
    await expect(ekran.locator('.odeme-sayac-sure')).toHaveText(/^1[45]:\d\d$/);
    await expect(ekran).not.toContainText(/havale|nakit|elden/i);
    await page.screenshot({ path: 'test-results/odeme-ekrani.png' });
    // Doğrudan başlatma da engellenir
    await page.click('.odeme-simdilik');
    await page.evaluate(() => (window as any).startChapter(5));
    await expect(ekran).toBeVisible();
    await expect(page.locator('#screen-home')).toBeVisible();
    expect(app.errors).toEqual([]);
  });

  test('3. bölüm bitince ana sayfada kendiliğinden açılır', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await register(page, 'yeni2@example.com');
    await profilAyarla(page, { sinirli: true, completed_chapters: [1, 2, 3] });
    await expect(page.locator('#odeme-ekrani')).toBeVisible();
  });

  test('kod girince ilk 45 bölüm açılır', async ({ page }) => {
    const app = await setupApp(page, { confirm: false });
    await register(page, 'kod@example.com');
    await page.evaluate(() => sessionStorage.setItem('lv_odeme_gosterildi', '1'));
    await profilAyarla(page, { sinirli: true, completed_chapters: [1, 2, 3] });
    await page.evaluate(() => { (window as any).__FAKE.kodlar = { 'AYSE-45': { paket: 45 } }; });
    await page.locator('#journey .map-pin').nth(3).click();
    await page.fill('#odeme-kod-giris', 'yanlis');
    await page.click('.odeme-kod button');
    await expect(page.locator('.odeme-kod-mesaj')).toHaveText('Kod geçersiz.');
    await page.fill('#odeme-kod-giris', 'ayse-45');
    await page.click('.odeme-kod button');
    await expect(page.locator('#odeme-ekrani')).toHaveCount(0);
    expect((await pinler(page))[3]).toBe('4');
    const u = await page.evaluate(() => (window as any).getCurrentUser());
    expect(u.paket45).toBe(true);
    expect(await page.evaluate(() => (window as any).bolumSiniri((window as any).getCurrentUser()))).toBe(45);
    // 46. bölüm hâlâ kapalı; ekranda sadece 90 bölüm paketi var
    await page.evaluate(() => (window as any).startChapter(46));
    await expect(page.locator('#odeme-ekrani .odeme-paket')).toHaveCount(1);
    await expect(page.locator('#odeme-ekrani')).toContainText('91 bölümün tamamı');
    expect(app.errors).toEqual([]);
  });

  test('paket_90 her şeyi açar, eski üye ve admin sınırsız', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await register(page, 'p90@example.com');
    await profilAyarla(page, { sinirli: true, paket_90: true, completed_chapters: [1, 2, 3] });
    expect(await page.evaluate(() => (window as any).bolumSiniri((window as any).getCurrentUser()))).toBe(Infinity);
    await profilAyarla(page, { sinirli: true, paket_90: true, paket_bitis: '2020-01-01' });
    expect(await page.evaluate(() => (window as any).bolumSiniri((window as any).getCurrentUser()))).toBe(3);
    await profilAyarla(page, { sinirli: false, paket_90: false, paket_bitis: null, completed_chapters: [1, 2, 3] });
    expect((await pinler(page))[3]).toBe('4');
    await expect(page.locator('#journey .map-pin.is-paketli')).toHaveCount(0);
  });

  test('15 dakika dolunca indirim kalkar, normal fiyat görünür', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await register(page, 'sure@example.com');
    await page.evaluate(() => sessionStorage.setItem('lv_odeme_gosterildi', '1'));
    await profilAyarla(page, { sinirli: true });
    await page.evaluate(() => {
      const w = window as any; const u = w.getCurrentUser();
      w.odemeTeklifi(u); // 1. tur başlar
      const k = 'lv_teklif_' + u.id; const t = JSON.parse(localStorage.getItem(k)!);
      t.bas = Date.now() - 16 * 60 * 1000; localStorage.setItem(k, JSON.stringify(t));
      w.odemeEkraniAc(4);
    });
    await expect(page.locator('.odeme-paket-one')).toContainText('İndirim süresi doldu');
    await expect(page.locator('.odeme-paket-one')).toContainText('2.200 TL');
    await expect(page.locator('.odeme-paket-one')).not.toContainText('950 TL');
    await expect(page.locator('[data-paket="90"]')).toContainText('1.250 TL');
  });

  test('2. girişte 800 TL / 10 dk son şans, 3. ve sonrakilerde 950 TL', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await register(page, 'tur@example.com');
    await page.evaluate(() => sessionStorage.setItem('lv_odeme_gosterildi', '1'));
    await profilAyarla(page, { sinirli: true });
    const kart = page.locator('.odeme-paket-one');
    const yeniGiris = () => page.evaluate(() => { sessionStorage.removeItem('lv_teklif_oturum'); (window as any).odemeEkraniAc(4); });
    await page.evaluate(() => (window as any).odemeEkraniAc(4));
    await expect(kart).toContainText('950 TL');
    await expect(kart).toContainText('15 dakika içinde alırsanız');
    await page.evaluate(() => (window as any).odemeEkraniAc(4)); // aynı girişte tekrar açmak turu değiştirmez
    await expect(kart).toContainText('950 TL');
    await yeniGiris();
    await expect(kart).toContainText('800 TL');
    await expect(kart).toContainText('Bu son şans!');
    await expect(kart).toContainText('%64 indirim');
    await expect(kart).toContainText('10 dakika içinde alırsanız');
    await expect(page.locator('.odeme-sayac-sure')).toHaveText(/^(10:00|09:5\d)$/);
    await page.screenshot({ path: 'test-results/odeme-son-sans.png' });
    await yeniGiris();
    await expect(kart).toContainText('950 TL');
    await expect(kart).toContainText('%57 indirim');
    await expect(page.locator('.odeme-sayac')).toHaveCount(0);
    await yeniGiris();
    await expect(kart).toContainText('950 TL');
  });
});
