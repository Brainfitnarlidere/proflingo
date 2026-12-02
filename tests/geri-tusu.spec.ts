import { test, expect, devices } from '@playwright/test';
import { setupApp, register, APP } from './helpers/app';

// Geri tuşu / kenardan kaydırma: uygulama hemen kapanmamalı, önce sormalı.
const CIHAZLAR: [string, any][] = [
  ['bilgisayar', { viewport: { width: 1366, height: 800 } }],
  ['tablet (iPad)', devices['iPad (gen 7)']],
  ['telefon (iPhone)', devices['iPhone 13']],
  ['telefon (Android)', devices['Pixel 7']],
];

for (const [ad, cihaz] of CIHAZLAR) {
  test.describe(`Geri tuşu — ${ad}`, () => {
    const { defaultBrowserType, ...ayar } = cihaz;
    test.use(ayar);

    test('ana sayfada geri: sorar, "Hayır" ile kalır, "Evet" ile çıkar', async ({ page }) => {
      const app = await setupApp(page, { confirm: false });
      await register(page);
      await expect(page.locator('#screen-home')).toBeVisible();
      // uygulamaya başka bir sayfadan gelinmiş gibi
      await page.goto('http://app/kvkk.html');
      await page.goto(APP);
      await page.waitForTimeout(1600);
      await expect(page.locator('#screen-home')).toBeVisible();
      await page.locator('#screen-home').click({ position: { x: 5, y: 5 } }).catch(() => {});

      await page.goBack();
      await expect(page.locator('#cikis-onay')).toBeVisible();
      await expect(page.locator('#cikis-onay h3')).toHaveText('Çıkmak istediğinize emin misiniz?');
      expect(page.url()).toContain('index.html');

      await page.click('#cikis-onay-kal');
      await expect(page.locator('#cikis-onay')).toBeHidden();
      await expect(page.locator('#screen-home')).toBeVisible();

      // ikinci kez geri: yine sorar; pencere açıkken geri = kal
      await page.goBack();
      await expect(page.locator('#cikis-onay')).toBeVisible();
      await page.goBack();
      await expect(page.locator('#cikis-onay')).toBeHidden();
      expect(page.url()).toContain('index.html');

      // "Evet, çık" önceki sayfaya götürür
      await page.goBack();
      await expect(page.locator('#cikis-onay')).toBeVisible();
      await page.click('#cikis-onay-cik');
      await page.waitForURL('**/kvkk.html');
      expect(app.errors).toEqual([]);
    });

    test('alıştırmada geri: "Ana menüye dönmek istiyor musunuz?" diye sorar', async ({ page }) => {
      const app = await setupApp(page, { confirm: false });
      await register(page);
      await page.evaluate(() => (window as any).startChapter(1));
      await page.waitForTimeout(300);
      await expect(page.locator('#screen-home')).toBeHidden();

      // geri: ana menü sorusu, alıştırma duraklar
      await page.goBack();
      await expect(page.locator('#cikis-onay')).toBeVisible();
      await expect(page.locator('#cikis-onay h3')).toHaveText('Ana menüye dönmek istiyor musunuz?');
      await expect(page.locator('#cikis-onay-kal')).toHaveText('Hayır, devam et');
      await expect(page.locator('#cikis-onay-cik')).toHaveText('Evet, ana menü');
      expect(await page.evaluate(() => (window as any).oyunDuraklatildi)).toBe(true);

      // "Hayır, devam et": alıştırmada kalır, süre devam eder
      await page.click('#cikis-onay-kal');
      await expect(page.locator('#cikis-onay')).toBeHidden();
      await expect(page.locator('#screen-home')).toBeHidden();
      expect(await page.evaluate(() => (window as any).oyunDuraklatildi)).toBe(false);

      // tekrar geri + "Evet, ana menü": ana sayfaya döner, uygulamadan çıkmaz
      await page.goBack();
      await expect(page.locator('#cikis-onay')).toBeVisible();
      await page.click('#cikis-onay-cik');
      await expect(page.locator('#cikis-onay')).toBeHidden();
      await expect(page.locator('#screen-home')).toBeVisible();
      expect(page.url()).toContain('index.html');

      // ana sayfada bir daha geri: artık çıkış sorusu
      await page.goBack();
      await expect(page.locator('#cikis-onay')).toBeVisible();
      await expect(page.locator('#cikis-onay h3')).toHaveText('Çıkmak istediğinize emin misiniz?');
      expect(app.errors).toEqual([]);
    });

    test('profil menüsü açıkken geri: menüyü kapatır', async ({ page }) => {
      await setupApp(page, { confirm: false });
      await register(page);
      await page.click('#btn-avatar');
      await expect(page.locator('#profile-drawer')).toBeVisible();
      await page.goBack();
      await expect(page.locator('#profile-drawer')).toBeHidden();
      await expect(page.locator('#cikis-onay')).toBeHidden();
      await expect(page.locator('#screen-home')).toBeVisible();
    });

    test('giriş ekranında şifre yazdıktan sonra geri: sorar, "Evet" ile çıkar', async ({ page }) => {
      await setupApp(page, { confirm: false });
      await page.goto('http://app/kvkk.html');
      await page.goto(APP);
      await page.waitForTimeout(1600);
      await expect(page.locator('#screen-auth')).toBeVisible();
      const sifre = page.locator('#screen-auth input[type="password"]:visible').first();
      await sifre.click();
      await sifre.fill('deneme123');
      await page.goBack();
      await expect(page.locator('#cikis-onay')).toBeVisible();
      expect(page.url()).toContain('index.html');
      await page.click('#cikis-onay-kal');
      await page.goBack();
      await expect(page.locator('#cikis-onay')).toBeVisible();
      await page.click('#cikis-onay-cik');
      await page.waitForURL('**/kvkk.html');
    });

    test('menüde (ana sayfa) dokunduktan sonra üst üste geri: her seferinde sorar', async ({ page }) => {
      await setupApp(page, { confirm: false });
      await register(page);
      for (let i = 0; i < 3; i++) {
        await page.locator('.header-brand').click();
        await page.goBack();
        await expect(page.locator('#cikis-onay')).toBeVisible();
        expect(page.url()).toContain('index.html');
        await page.click('#cikis-onay-kal');
        await expect(page.locator('#cikis-onay')).toBeHidden();
      }
    });

    test('giriş ekranında geri: sorar', async ({ page }) => {
      await setupApp(page, { confirm: false });
      await expect(page.locator('#screen-auth')).toBeVisible();
      await page.locator('#screen-auth').click({ position: { x: 5, y: 5 } }).catch(() => {});
      await page.goBack();
      await expect(page.locator('#cikis-onay')).toBeVisible();
      await page.screenshot({ path: `test-results/geri-${ad.replace(/\W+/g, '-')}.png` });
    });
  });
}
