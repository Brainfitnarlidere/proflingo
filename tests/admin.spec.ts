import { test, expect } from '@playwright/test';
import { setupApp, register } from './helpers/app';

// Admin hesabında bütün bölümler açık; diğer hesaplarda kilit sistemi aynen çalışır.
test.describe('Admin hesabı', () => {
  test('admin e-postasıyla tüm bölümler kilitsiz görünür', async ({ page }) => {
    const app = await setupApp(page, { confirm: false });
    await register(page, 'berkeryildizsahan@gmail.com');
    const kilitliSayisi = await page.evaluate(() => {
      const w = window as any; let toplam = 0;
      const sayfa = Math.ceil(w.CHAPTERS.length / 7);
      for (let p = 1; p <= sayfa; p++) {
        w.gameState.homePage = p;
        w.renderHome(w.getCurrentUser(), w.gameState, w.startChapter);
        toplam += Array.from(document.querySelectorAll('#journey .map-pin')).filter(e => e.textContent === '🔒').length;
      }
      return toplam;
    });
    expect(kilitliSayisi).toBe(0);
    expect(await page.evaluate(() => (window as any).getCurrentUser().completedChapters)).toEqual([]); // ilerleme değişmedi
    expect(app.errors).toEqual([]);
  });

  test('normal hesapta 2. bölüm kilitli kalır', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await register(page, 'baska@example.com');
    const pinler = await page.locator('#journey .map-pin').allTextContents();
    expect(pinler[0]).toBe('1');
    expect(pinler[1]).toBe('🔒');
  });
});
