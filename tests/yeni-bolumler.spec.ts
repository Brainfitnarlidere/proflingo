import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { setupApp, register, ROOT } from './helpers/app';

// 57 Restoranda, 58 Kafede, 59 Evin Bölümleri, 60 Evde
test('57-60 bölümleri haritada 56\'dan sonra gelir, görselleri var ve soruları hatasız açılır', async ({ page }) => {
  const app = await setupApp(page, { confirm: false });
  await register(page);
  const r = await page.evaluate(() => {
    const w = window as any, out: any[] = [];
    const ids = w.CHAPTERS.map((c: any) => c.id);
    for (const id of [57, 58, 59, 60]) {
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
    return { out, sira: ids.slice(-5) };
  });
  expect(r.sira).toEqual([56, 57, 58, 59, 60]);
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
