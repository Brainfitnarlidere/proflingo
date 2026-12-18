import { test, expect, Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { ROOT, setupApp, register } from './helpers/app';

// Meta Pixel (js/meta-pixel.js): yalnızca proflingo.com'da, çerez onayından sonra yüklenir.
const FAKE = fs.readFileSync(path.join(__dirname, 'helpers', 'fake-supabase.js'), 'utf8');
const CANLI = 'https://proflingo.com/';

async function canliAc(page: Page) {
  const istekler: string[] = [];
  await page.context().route('**/*', route => {
    const url = route.request().url();
    if (url.includes('supabase-js')) return route.fulfill({ body: FAKE, contentType: 'application/javascript' });
    if (url.includes('connect.facebook.net')) { istekler.push(url); return route.fulfill({ body: '', contentType: 'application/javascript' }); }
    if (url.startsWith(CANLI)) {
      const rel = decodeURIComponent(url.slice(CANLI.length).split('?')[0].split('#')[0]) || 'index.html';
      const file = path.join(ROOT, rel);
      return fs.existsSync(file) ? route.fulfill({ path: file }) : route.fulfill({ status: 404, body: '' });
    }
    return route.fulfill({ status: 204, body: '' });
  });
  await page.goto(CANLI + 'index.html');
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('lv_target_lang', 'en');
    localStorage.setItem('lv_onboard_seen', '1');
    localStorage.setItem('lv_landing_atla', '1');
    localStorage.setItem('lv_seviye_test_kapali', '1');
    localStorage.setItem('__fake_cfg', JSON.stringify({ confirm: false }));
  });
  await page.goto(CANLI + 'index.html');
  await page.waitForTimeout(1600);
  return istekler;
}

// fbq kuyruğundaki 'track' olayları (sahte fbevents.js kuyruğu işlemez)
const olaylar = (page: Page) => page.evaluate(() =>
  ((window as any).fbq?.queue || []).map((a: any) => Array.from(a)).filter((a: any) => a[0] === 'track').map((a: any) => a[1]));

test.describe('Meta Pixel', () => {
  test('yerelde/testte yüklenmez, çubuk görünmez', async ({ page }) => {
    await setupApp(page);
    await expect(page.locator('#cerez-cubuk')).toHaveCount(0);
    expect(await page.evaluate(() => typeof (window as any).fbq)).toBe('undefined');
  });

  test('canlı sitede onay sonrası PageView, kayıt ve paket ekranı olayları', async ({ page }) => {
    const istekler = await canliAc(page);
    const cubuk = page.locator('#cerez-cubuk');
    await expect(cubuk).toBeVisible();
    expect(istekler.length).toBe(0);
    await cubuk.getByText('Kabul et').click();
    await expect(cubuk).toHaveCount(0);
    expect(istekler.length).toBe(1);
    const init = await page.evaluate(() => ((window as any).fbq.queue || []).map((a: any) => Array.from(a)).find((a: any) => a[0] === 'init'));
    expect(init).toEqual(['init', '2332336447324853']);
    expect(await olaylar(page)).toEqual(['PageView']);

    await register(page, 'piksel@example.com');
    expect(await olaylar(page)).toContain('CompleteRegistration');

    await page.evaluate(() => (window as any).odemeEkraniAc(4));
    await expect(page.locator('#odeme-ekrani')).toBeVisible();
    expect(await olaylar(page)).toContain('InitiateCheckout');
    await page.locator('#odeme-ekrani .odeme-ara').evaluate(a => a.addEventListener('click', e => e.preventDefault()));
    await page.locator('#odeme-ekrani .odeme-ara').click();
    expect(await olaylar(page)).toContain('Contact');

    // Sonraki açılışta çubuk yok, Pixel doğrudan yüklenir
    await page.reload();
    await page.waitForTimeout(800);
    await expect(cubuk).toHaveCount(0);
    expect(await olaylar(page)).toEqual(['PageView']);
  });

  test('reddedilirse Pixel hiç yüklenmez', async ({ page }) => {
    const istekler = await canliAc(page);
    await page.locator('#cerez-cubuk').getByText('Reddet').click();
    await page.reload();
    await page.waitForTimeout(800);
    await expect(page.locator('#cerez-cubuk')).toHaveCount(0);
    expect(istekler.length).toBe(0);
    expect(await page.evaluate(() => typeof (window as any).fbq)).toBe('undefined');
  });
});
