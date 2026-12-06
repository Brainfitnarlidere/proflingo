import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { setupApp, register, ROOT } from './helpers/app';

// Bölüm sonu paragrafları (78+): biri yalnız dinlenir (metin gizli), biri program okuyup kullanıcı okur.
// Normal bölümde son grubun sonunda; tekrar bölümünde (84) hafıza oyunu yerine en başta.
test('78-91 bölüm sonu paragrafları: yapı ve görseller (78-84: 2, 85+: 4 paragraf)', async ({ page }) => {
  await setupApp(page, { confirm: false });
  await register(page);
  const r = await page.evaluate(() => {
    const w = window as any;
    return [78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91].map(id => ({ id, sp: (w.CHAPTER_DATA[id].sonParagraflar || []).map((p: any) => ({ tur: p.tur, g: p.gorsel, c: p.cumleler.length })) }));
  });
  for (const b of r) {
    expect(b.sp.map((p: any) => p.tur), `bölüm ${b.id}`).toEqual(b.id < 85 ? ['dinle', 'oku'] : ['dinle', 'oku', 'dinle', 'oku']);
    for (const p of b.sp) {
      expect(p.c).toBeGreaterThanOrEqual(4);
      expect(fs.existsSync(path.join(ROOT, p.g)), p.g).toBe(true);
    }
  }
});

test('78: paragraflar yalnız son grupta en sonda; dinleme paragrafında metin gizli ve okunur, okuma paragrafında kullanıcı okur', async ({ page }) => {
  const app = await setupApp(page, { confirm: false });
  await register(page);
  const r = await page.evaluate(async () => {
    const w = window as any, okunan: string[] = [];
    const bekle = (ms: number) => new Promise(r => setTimeout(r, ms));
    w.playNativeTTS = (t: string) => { okunan.push(t); };
    w.okumaBitince = (cb: any) => setTimeout(cb, 10);
    const ch = w.CHAPTER_DATA[78];
    w.startChapter(78); await bekle(200);
    w.gameState.currentBatch = 0;
    const ilk = w.generateQuestions(ch.batches[0]).map((q: any) => q.type);
    w.gameState.currentBatch = ch.batches.length - 1;
    const qs = w.generateQuestions(ch.batches[ch.batches.length - 1]);
    const son = qs.slice(-7).map((q: any) => q.type + (q.gizli ? ':gizli' : ''));
    w.gameState.questions = qs;
    const i0 = qs.length - 7;
    okunan.length = 0; w.gameState.qIndex = i0; w.renderQuestion(); await bekle(1800); // cümle cümle okunur
    const gizliMetin = document.getElementById('paragraf-metin')!.textContent!;
    const dinlemedeOkunan = okunan.slice();
    w.gameState.qIndex = i0 + 1; w.renderQuestion(); await bekle(100);
    const soruMetni = document.getElementById('paragraf-metin')!.textContent!;
    const sikSayisi = document.querySelectorAll('#paragraf-siklar button').length;
    w.gameState.qIndex = i0 + 3; w.renderQuestion(); await bekle(300);
    const okuMetin = document.getElementById('paragraf-metin')!.textContent!;
    const dugme = document.getElementById('btn-paragraf-devam')!.textContent;
    w.gameState.qIndex = i0 + 4; w.renderQuestion(); await bekle(100);
    const kelimeSayisi = document.querySelectorAll('#paragraf-metin .paragraf-kelime').length;
    const mikGorunur = !document.getElementById('paragraf-mikrofon')!.classList.contains('hidden');
    w.stopTimer && w.stopTimer();
    return { ilk, son, gizliMetin, dinlemedeOkunan, soruMetni, sikSayisi, okuMetin, dugme, kelimeSayisi, mikGorunur, c1: ch.sonParagraflar[0].cumleler, c2: ch.sonParagraflar[1].cumleler };
  });
  expect(r.ilk.some((t: string) => t.startsWith('paragraf'))).toBe(false);
  expect(r.son).toEqual(['paragraf-oku:gizli', 'paragraf-soru:gizli', 'paragraf-soru:gizli', 'paragraf-oku', 'paragraf-sesli', 'paragraf-soru', 'paragraf-soru']);
  expect(r.gizliMetin).not.toContain(r.c1[0]);
  expect(r.gizliMetin).toContain('Dinle');
  expect(r.dinlemedeOkunan).toEqual(r.c1);
  expect(r.soruMetni).not.toContain(r.c1[0]);
  expect(r.sikSayisi).toBe(3);
  expect(r.okuMetin).toContain(r.c2[0]);
  expect(r.dugme).toContain('Şimdi sen oku');
  expect(r.kelimeSayisi).toBe(r.c2.join(' ').split(/\s+/).length);
  expect(r.mikGorunur).toBe(true);
  expect(app.errors).toEqual([]);
});

for (const [id, n] of [[84, 2], [91, 4]]) test(`${id} tekrar: hafıza oyunu yerine ${n} paragraf en başta`, async ({ page }) => {
  const app = await setupApp(page, { confirm: false });
  await register(page);
  const r = await page.evaluate(async (id) => {
    const w = window as any;
    w.playNativeTTS = () => {};
    w.startChapter(id); await new Promise(r => setTimeout(r, 300));
    const tipler = w.gameState.questions.map((q: any) => q.type);
    const hatalar: string[] = [];
    for (let i = 0; i < w.gameState.questions.length; i++) { try { w.gameState.qIndex = i; w.renderQuestion(); } catch (e: any) { hatalar.push(e.message); } }
    w.stopTimer && w.stopTimer();
    return { tipler, hatalar };
  }, id);
  const cift = ['paragraf-oku', 'paragraf-soru', 'paragraf-soru', 'paragraf-oku', 'paragraf-sesli', 'paragraf-soru', 'paragraf-soru'];
  expect(r.tipler.slice(0, 7 * n / 2)).toEqual(n === 2 ? cift : [...cift, ...cift]);
  expect(r.tipler).not.toContain('memory-match');
  for (const t of ['word-choice', 'image-choice', 'listen-choice', 'word-ordering', 'speak']) expect(r.tipler).toContain(t);
  expect(r.hatalar).toEqual([]);
  expect(app.errors).toEqual([]);
});
