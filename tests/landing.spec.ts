import { test, expect } from '@playwright/test';
import { setupApp, boot, register } from './helpers/app';

// Tanıtım sayfası (js/landing.js): oturum yokken giriş ekranından önce açılır, müzik çalmaz.
async function tanitimla(page: any) {
  const h = await setupApp(page);
  await page.evaluate(() => localStorage.removeItem('lv_landing_atla'));
  await boot(page);
  return h;
}
const muzikCaliyor = (page: any) => page.evaluate(() => !(window as any).SOUNDS.bgm.paused);

test.describe('tanıtım sayfası', () => {
  test('oturum yokken önce tanıtım açılır, tıklamak müziği başlatmaz', async ({ page }) => {
    const h = await tanitimla(page);
    await expect(page.locator('#landing')).toBeVisible();
    await expect(page.locator('#landing h1')).toContainText('görerek');
    await page.click('.lp-sorun h2');                       // sayfada herhangi bir tıklama
    await page.waitForTimeout(300);
    expect(await muzikCaliyor(page)).toBe(false);
    await expect(page.locator('#lp-yorumlar')).toBeHidden();   // gerçek yorum yokken gizli
    await expect(page.locator('#lp-fiyat')).toContainText('950 TL');
    await expect(page.locator('#lp-fiyat')).toContainText('Satın almak ve bilgi almak için 0531 820 1470 numaralı telefondan bizlere ulaşabilirsiniz.');
    expect(h.errors).toEqual([]);
  });

  test('Giriş yap: giriş formu açılır ve müzik başlar', async ({ page }) => {
    await tanitimla(page);
    await page.locator('.lp-nav [data-lp="giris"]').click();
    await expect(page.locator('#landing')).toBeHidden();
    await expect(page.locator('#form-login')).toBeVisible();
    await page.waitForTimeout(300);
    expect(await muzikCaliyor(page)).toBe(true);
  });

  test('Ücretsiz başla: dil seçimi, sonra kayıt formu', async ({ page }) => {
    await tanitimla(page);
    await page.locator('.lp-hero [data-lp="basla"]').click();
    await expect(page.locator('#screen-language-select')).toBeVisible();
    await page.click('.lang-card[data-lang="de"]');
    await expect(page.locator('#form-register')).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('lv_target_lang'))).toBe('de');
  });

  test('dil kartı doğrudan o dille kayda götürür; geri dönüş bağlantısı tanıtımı açar', async ({ page }) => {
    await tanitimla(page);
    await page.click('.lp-dil[data-dil="it"]');
    await expect(page.locator('#form-register')).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('lv_target_lang'))).toBe('it');
    await page.locator('#form-register .auth-tanitim-don').click();
    await expect(page.locator('#landing')).toBeVisible();
    await page.waitForTimeout(200);
    expect(await muzikCaliyor(page)).toBe(false);
  });

  test('giriş ekranındaki müzik düğmesi kapatır, tercih hatırlanır', async ({ page }) => {
    await tanitimla(page);
    await page.locator('.lp-nav [data-lp="giris"]').click();
    await page.waitForTimeout(200);
    expect(await muzikCaliyor(page)).toBe(true);
    await page.click('#btn-auth-muzik');
    expect(await muzikCaliyor(page)).toBe(false);
    await expect(page.locator('#btn-auth-muzik')).toHaveAttribute('aria-pressed', 'false');
    await boot(page);
    await page.locator('.lp-nav [data-lp="giris"]').click();
    await page.waitForTimeout(200);
    expect(await muzikCaliyor(page)).toBe(false);
    await page.click('#btn-auth-muzik');                    // yeniden aç
    expect(await muzikCaliyor(page)).toBe(true);
  });

  test('oturum açıkken de tanıtım açılır, Zaten hesabım var ana sayfaya götürür; #giris tanıtımı atlar', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await register(page);
    await expect(page.locator('#screen-home')).toBeVisible();
    await page.evaluate(() => localStorage.removeItem('lv_landing_atla'));
    await boot(page);
    await expect(page.locator('#landing')).toBeVisible();
    expect(await muzikCaliyor(page)).toBe(false);
    await page.locator('.lp-hero [data-lp="giris"]').click();
    await expect(page.locator('#landing')).toBeHidden();
    await expect(page.locator('#screen-home')).toBeVisible();
    await expect(page.locator('#app-header')).toBeVisible();
    await page.evaluate(() => document.getElementById('btn-logout')!.click());
    await page.goto('about:blank');
    await page.goto('http://app/index.html#giris'); await page.waitForTimeout(1600);
    await expect(page.locator('#landing')).toBeHidden();
    await expect(page.locator('#form-login')).toBeVisible();
  });
});
