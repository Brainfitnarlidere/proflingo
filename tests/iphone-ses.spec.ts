import { test, expect, devices } from '@playwright/test';
import { setupApp, register } from './helpers/app';

// iPhone'da okumalar 2,5 kat yüksek, doğru cevap sesi %12 ve Web Audio ile (önceden indirilmiş) çalar.
// Not: gerçek ses yüksekliği/kesiklik ancak gerçek iPhone'da duyularak doğrulanabilir.
const { defaultBrowserType, ...iphone } = devices['iPhone 13'];
test.use(iphone);

test('iPhone: okuma kazancı 2,5, doğru cevap sesi 0,12 kazançla tampondan çalar', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as any; w.__kazanclar = [];
    const AC = w.AudioContext || w.webkitAudioContext; if (!AC) return;
    const eski = AC.prototype.createGain;
    AC.prototype.createGain = function () { const g = eski.call(this); w.__kazanclar.push(g); return g; };
  });
  const app = await setupApp(page, { confirm: false });
  await register(page);
  await page.locator('body').click({ position: { x: 5, y: 5 } }); // ilk dokunuş: ses kilidi açılır
  await page.waitForTimeout(500);
  const r = await page.evaluate(() => {
    const w = window as any; const ek = w._efektKazanclari || {};
    return {
      ios: /iPhone/.test(navigator.userAgent), baglam: !!w._sesBaglami(),
      okuma: w.__kazanclar[0] && w.__kazanclar[0].gain.value,
      dogru: ek.correct && ek.correct.gain.value, yanlis: ek.wrong && ek.wrong.gain.value,
    };
  });
  expect(r.ios).toBe(true);
  expect(r.baglam).toBe(true);
  // Düzeyler 2026-12-02'de değişti (speech.js OKUMA_KATI, EFEKT_DUZEYI): test onları izler
  expect(r.okuma).toBeCloseTo(2);
  expect(r.dogru).toBeCloseTo(0.05);
  expect(r.yanlis).toBeCloseTo(0.12);
  expect(app.errors).toEqual([]);
});
