import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { setupApp, register, ROOT } from './helpers/app';

// 57 ve sonrası: Restoranda, Kafede, Evin Bölümleri, Evde, Mahallede, Yol Sorma, ... (7'nin katları tekrar)
test('57 ve sonraki bölümler haritada 56\'dan sonra sırayla gelir, görselleri var ve soruları hatasız açılır', async ({ page }) => {
  const app = await setupApp(page, { confirm: false });
  await register(page);
  const r = await page.evaluate(() => {
    const w = window as any, out: any[] = [];
    const ids = w.CHAPTERS.map((c: any) => c.id);
    for (const id of ids.filter((i: number) => i >= 57 && !w.CHAPTER_DATA[i].isReview && !w.CHAPTER_DATA[i].paragrafMode)) {
      const ch = w.CHAPTER_DATA[id];
      const hatalar: string[] = [];
      for (let b = 0; b < ch.batches.length; b++) {
        w.startChapter(id);
        w.gameState.currentBatch = b;
        const qs = w.generateQuestions(ch.batches[b]);
        w.gameState.questions = qs;
        for (let i = 0; i < qs.length; i++) { try { w.gameState.qIndex = i; w.renderQuestion(); } catch (e: any) { hatalar.push(e.message); } }
      }
      out.push({ id, gorseller: Object.values(ch.items).map((d: any) => d.image), hatalar,
        kelimeler: new Set(Object.values(ch.items).map((d: any) => d.word)).size, oge: Object.keys(ch.items).length });
    }
    w.stopTimer && w.stopTimer();
    return { out, sira: ids.slice(55), tekrar: ids.filter((i: number) => i > 56 && w.CHAPTER_DATA[i].isReview) };
  });
  expect(r.sira).toEqual(Array.from({ length: r.sira.length }, (_, i) => 56 + i));
  expect(r.sira.length).toBeGreaterThanOrEqual(15);
  // 77 okuma bölümü, tekrar değil (Berker); okuma bölümleri tests/okuma.spec.ts'te
  expect(r.tekrar).toEqual(r.sira.filter((i: number) => i > 56 && i % 7 === 0 && i !== 77));
  for (const b of r.out) {
    expect(b.hatalar).toEqual([]);
    expect(b.kelimeler).toBe(b.oge);
    for (const g of b.gorseller) {
      expect(g, `bölüm ${b.id}`).toBeTruthy();
      expect(fs.existsSync(path.join(ROOT, g)), g).toBe(true);
    }
  }
  expect(app.errors).toEqual([]);
});

// 61 ve sonrası şimdilik yalnızca İngilizce: İtalyanca/Almanca listede ve veride görünmez
test('61 ve sonrası İtalyanca ve Almancada gizli, çeviri eksiği yok', async ({ page }) => {
  const app = await setupApp(page, { confirm: false });
  const r = await page.evaluate(() => {
    const w = window as any;
    return ['IT', 'DE'].map(B => ({
      son: w['CHAPTERS_' + B].map((c: any) => c.id).slice(-1)[0],
      veri61: !!w['CHAPTER_DATA_' + B][61] || !!w['CHAPTER_DATA_' + B][63],
      eksik: w[B + '_EKSIK_CEVIRI']
    }));
  });
  for (const d of r) { expect(d.son).toBe(60); expect(d.veri61).toBe(false); expect(d.eksik).toEqual([]); }
  expect(app.errors).toEqual([]);
});

// 63: 57-62'nin kelimeleri (hafıza, görsel→kelime) ve cümleleri (görsel bul, dinle, sırala, söyle)
for (const [tid, bas] of [[63, 57], [70, 64]]) test(`${tid} tekrar bölümü ${bas}-${tid - 1} kelime ve cümle sorularını hatasız açar`, async ({ page }) => {
  const app = await setupApp(page, { confirm: false });
  await register(page);
  const r = await page.evaluate((tid) => {
    const w = window as any, hatalar: string[] = [];
    w.startChapter(tid);
    const qs = w.generateQuestions([]);
    w.gameState.questions = qs;
    for (let i = 0; i < qs.length; i++) { try { w.gameState.qIndex = i; w.renderQuestion(); } catch (e: any) { hatalar.push(qs[i].type + ': ' + e.message); } }
    w.stopTimer && w.stopTimer();
    const kaynak = new Set(Object.values(w.CHAPTER_DATA[tid].items).map((d: any) => d.sourceChapter));
    return { hatalar, turler: qs.map((q: any) => q.type), kaynak: [...kaynak].sort() };
  }, tid);
  expect(r.hatalar).toEqual([]);
  expect(r.kaynak).toEqual([0, 1, 2, 3, 4, 5].map(i => bas + i));
  for (const t of ['memory-match', 'word-choice', 'image-choice', 'listen-choice', 'word-ordering', 'speak']) expect(r.turler, t).toContain(t);
  expect(app.errors).toEqual([]);
});

// İngilizcede 61, 63 ve 68 baştan sona oynanır, bölüm sonu ekranı gelir
for (const bolum of [61, 63, 68]) test(`en ${bolum}. bölüm baştan sona oynanır ve biter`, async ({ page }) => {
  test.setTimeout(240_000);
  const app = await setupApp(page, { confirm: false });
  await register(page);
  const r = await page.evaluate(async (bolum) => {
    const w = window as any; let soru = 0;
    w.startWinnerMode = () => { w.renderQuestion(); };
    w.speechSynthesis.speak = () => {};
    const bekle = (ms: number) => new Promise(r => setTimeout(r, ms));
    const gorunur = (id: string) => { const e = document.getElementById(id); return !!e && !e.classList.contains('hidden') && e.offsetParent !== null; };
    w.startChapter(bolum); await bekle(300);
    for (let adim = 0; adim < 400; adim++) {
      if (gorunur('screen-results')) break;
      if (gorunur('screen-transition')) { (document.getElementById('btn-continue-transition') as HTMLElement).click(); await bekle(300); continue; }
      if (gorunur('screen-learn')) { (document.getElementById('btn-next-card') as HTMLElement).click(); await bekle(120); continue; }
      if (gorunur('screen-quiz')) {
        const q = w.gameState.questions[w.gameState.qIndex];
        if (!q || w.gameState.answering === false) { await bekle(300); continue; }
        soru++; w.stopTimer && w.stopTimer(); w.correctAns(null, 'word'); await bekle(900); continue;
      }
      await bekle(300);
    }
    return { bitti: gorunur('screen-results'), soru };
  }, bolum);
  expect(r.bitti).toBe(true);
  expect(r.soru).toBeGreaterThan(5);
  expect(app.errors).toEqual([]);
});
