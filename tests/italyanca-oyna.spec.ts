import { test, expect } from '@playwright/test';
import { setupApp, register } from './helpers/app';

// İtalyancada bir bölümü baştan sona oynar: bütün gruplar (alt bölümler) gelir, bölüm biter, sonraki açılır.
for (const bolum of [1, 2, 8, 15]) test(`İtalyanca ${bolum}. bölüm: bütün alt bölümler oynanır ve bölüm tamamlanır`, async ({ page }) => {
  test.setTimeout(120_000);
  const app = await setupApp(page, { confirm: false });
  await page.evaluate(() => localStorage.setItem('lv_target_lang', 'it'));
  await page.goto('http://app/index.html'); await page.waitForTimeout(1600);
  await register(page);
  const r = await page.evaluate(async (bolum) => {
    const w = window as any; const gorulen: string[] = []; const gruplar = new Set<number>(); let gecis = 0;
    w.startWinnerMode = () => { w.gameState.qIndex; w.renderQuestion(); };
    w.speechSynthesis.speak = () => {};
    const bekle = (ms: number) => new Promise(r => setTimeout(r, ms));
    w.startChapter(bolum); await bekle(300);
    for (let adim = 0; adim < 400; adim++) {
      const gorunur = (id: string) => { const e = document.getElementById(id); return e && !e.classList.contains('hidden') && e.offsetParent !== null; };
      if (gorunur('screen-results')) break;
      if (gorunur('screen-transition')) { gecis++; (document.getElementById('btn-continue-transition') as HTMLElement).click(); await bekle(300); continue; }
      if (gorunur('screen-learn')) {
        gruplar.add(w.gameState.currentBatch);
        const ch = w.CHAPTER_DATA[bolum]; const k = ch.batches[w.gameState.currentBatch][w.gameState.cardIndex];
        if (k) gorulen.push(ch.items[k].word);
        (document.getElementById('btn-next-card') as HTMLElement).click(); await bekle(150); continue;
      }
      if (gorunur('screen-quiz')) {
        const q = w.gameState.questions[w.gameState.qIndex];
        if (!q) { await bekle(300); continue; }
        if (w.gameState.answering === false) { await bekle(300); continue; }
        w.stopTimer && w.stopTimer(); w.correctAns(null, 'word'); await bekle(900); continue;
      }
      await bekle(300);
    }
    const sonuc = !!document.getElementById('screen-results') && !document.getElementById('screen-results')!.classList.contains('hidden');
    const tamam = (w.getCurrentUser() || {}).completedChapters || (w.getCurrentUser() || {}).completed_chapters;
    return { gorulen, gruplar: Array.from(gruplar), gecis, sonuc, toplamGrup: w.CHAPTER_DATA[bolum].batches.length, bolumSayisi: w.CHAPTERS.length, tamam, user: Object.keys(w.getCurrentUser()||{}) };
  }, bolum);
  console.log(bolum, JSON.stringify(r));
  expect(r.bolumSayisi).toBe(60);
  expect(r.gruplar.length).toBe(r.toplamGrup);
  expect(r.gecis).toBe(r.toplamGrup - 1);
  expect(r.sonuc).toBe(true);
  expect(app.errors).toEqual([]);
});
