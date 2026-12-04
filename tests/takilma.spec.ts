import { test, expect } from '@playwright/test';
import { setupApp, register } from './helpers/app';

// Telefonda (iPhone 15 Safari) oyunun takılması / dokunuşların algılanmaması için önlemler (2026-12-04)
test.describe('Telefonda takılma önlemleri', () => {
  test('ses kayıtları bellekte sınırsız birikmez; bölüm başına sınırlı kayıt önceden indirilir', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await register(page);
    const r = await page.evaluate(async () => {
      const w = window as any; const indirilen: string[] = [];
      w.__sesBaglamiSifirla();
      // Her kayıt çözülünce 1 MB yer kaplasın (gerçekte ~0,3 MB)
      w.AudioContext = function () { return { state: 'running', destination: {}, resume: () => Promise.resolve(),
        createGain: () => ({ gain: { value: 1 }, connect() {} }),
        decodeAudioData: (_b: ArrayBuffer, ok: any) => ok({ duration: 1, length: 250000, numberOfChannels: 1 }),
        createBufferSource: () => ({ connect() {}, start() {}, stop() {} }) }; };
      const f = w.fetch; w.fetch = (u: string) => { indirilen.push(u); return f(u); };
      w.startWinnerMode = () => {};
      const sonuc: any[] = [];
      for (const id of [52, 50, 21]) {
        const n = w.sesOnYukle(id);
        await new Promise(r => setTimeout(r, 2500));
        sonuc.push({ id, n, ...w.__sesBellegi() });
      }
      return { sonuc, indirilen: indirilen.length, sinir: w.SES_ONBELLEK };
    });
    for (const s of r.sonuc) {
      expect(s.n).toBeLessThanOrEqual(r.sinir.DOSYA_SINIRI);
      expect(s.mb).toBeLessThanOrEqual(r.sinir.MB_SINIRI);
    }
    expect(r.indirilen).toBeLessThanOrEqual(3 * r.sinir.DOSYA_SINIRI);
  });

  test('okuma bitişi hiç gelmese de doğru cevaptan sonra sonraki soruya geçilir', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await register(page);
    const r = await page.evaluate(async () => {
      const w = window as any;
      w.startWinnerMode = () => {}; w.onQuizDone = () => {};
      w.startChapter(1); await new Promise(r => setTimeout(r, 100)); w.startQuizPhase();
      const i = w.gameState.questions.findIndex((q: any) => q.type === 'word-choice');
      w.gameState.qIndex = i; w.renderQuestion();
      w.okumaSuruyor = () => true; // takılı kalmış "konuşuyor" durumu
      const q = w.gameState.questions[i];
      (document.querySelector(`#quiz-word-options [data-key="${q.key}"]`) as HTMLElement).click();
      const t0 = Date.now();
      while (w.gameState.qIndex === i && Date.now() - t0 < 8000) await new Promise(r => setTimeout(r, 100));
      return { gecti: w.gameState.qIndex === i + 1, sure: Date.now() - t0 };
    });
    expect(r.gecti).toBe(true);
    expect(r.sure).toBeLessThan(5000);
  });

  test('soru çizilirken hata olursa oyun donmaz, soru atlanır', async ({ page }) => {
    const app = await setupApp(page, { confirm: false });
    await register(page);
    const r = await page.evaluate(async () => {
      const w = window as any;
      w.startWinnerMode = () => {}; w.onQuizDone = () => {};
      w.startChapter(1); await new Promise(r => setTimeout(r, 100)); w.startQuizPhase();
      const i = w.gameState.qIndex, tur = w.gameState.questions[i].type;
      const fn = { 'word-choice': 'renderWordChoice', 'image-choice': 'renderImageChoice', 'listen-choice': 'renderListenChoice',
        'speak': 'renderSpeakWord', 'match-pairs': 'renderMatchPairs', 'word-ordering': 'renderWordOrdering' }[tur as string] as string;
      const eski = w[fn]; let ilk = true;
      w[fn] = function () { if (ilk) { ilk = false; throw new Error('deneme'); } return eski.apply(this, arguments); };
      w.gameState.qIndex = i; w.renderQuestion();
      await new Promise(r => setTimeout(r, 200));
      return { once: i, simdi: w.gameState.qIndex };
    });
    expect(r.simdi).toBe(r.once + 1);
    expect(app.errors).toEqual([]);
  });

  test('yanlıştan sonra doğru şıkka 1 sn içinde basılabilir', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await register(page);
    const r = await page.evaluate(async () => {
      const w = window as any;
      w.startWinnerMode = () => {}; w.onQuizDone = () => {};
      w.startChapter(1); await new Promise(r => setTimeout(r, 100)); w.startQuizPhase();
      const i = w.gameState.questions.findIndex((q: any) => q.type === 'word-choice');
      w.gameState.qIndex = i; w.renderQuestion();
      const q = w.gameState.questions[i];
      (document.querySelector(`#quiz-word-options button:not([data-key="${q.key}"])`) as HTMLElement).click();
      await new Promise(r => setTimeout(r, 1000));
      return w.gameState.answering;
    });
    expect(r).toBe(true);
  });
});
