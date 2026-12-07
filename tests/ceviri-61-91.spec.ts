import { test, expect } from '@playwright/test';
import { setupApp, register } from './helpers/app';

// İtalyanca ve Almanca 61-91 (2026-12-07): İngilizceyle aynı bölümler, görseller ve yapı; metinler çeviri.
// Tekrar bölümleri (63, 70, 84, 91), okuma bölümleri (71-77) ve bölüm sonu paragrafları (78+) dahil.

async function dilAc(page: any, dil: string) {
  const app = await setupApp(page, { confirm: false });
  await page.evaluate((d: string) => localStorage.setItem('lv_target_lang', d), dil);
  await page.goto('http://app/index.html'); await page.waitForTimeout(1600);
  await register(page);
  return app;
}

for (const dil of ['it', 'de']) test(`${dil}: 61-91 listede, çeviri eksiği yok, İngilizceyle aynı görseller, metinler çevrilmiş`, async ({ page }) => {
  const app = await dilAc(page, dil);
  const r = await page.evaluate((dil: string) => {
    const w = window as any, B = dil.toUpperCase();
    const V = w['CHAPTER_DATA_' + B], EN = w.__ORIGINAL_EN_DATA || w.dilVerisi('en').data;
    const ayni: string[] = [], gorsel: string[] = [];
    for (let id = 61; id <= 91; id++) {
      const v = V[id], e = EN[id];
      if (!v) { ayni.push(id + ' yok'); continue; }
      if (!e.isReview && !e.paragrafMode) for (const [k, d] of Object.entries<any>(e.items)) {
        if (v.items[k].image !== d.image) gorsel.push(id + '.' + k);
        if (v.items[k].sentence === d.sentence) ayni.push(id + '.' + k + ': ' + d.sentence);
      }
      const ep = e.paragraflar || e.sonParagraflar || [], vp = v.paragraflar || v.sonParagraflar || [];
      ep.forEach((p: any, i: number) => {
        if (vp[i].gorsel !== p.gorsel || vp[i].tur !== p.tur) gorsel.push(id + '.p' + i);
        p.cumleler.forEach((c: string, j: number) => { if (vp[i].cumleler[j] === c) ayni.push(id + '.p' + i + ': ' + c); });
        p.sorular.forEach((s: any, j: number) => { if (vp[i].sorular[j].soru === s.soru || vp[i].sorular[j].siklar.length !== 3) ayni.push(id + '.s' + i + ': ' + s.soru); });
      });
    }
    const liste = w['CHAPTERS_' + B];
    return { eksik: w[B + '_EKSIK_CEVIRI'], ayni, gorsel, n: liste.length, son: liste.slice(-1)[0].id, ad63: liste.find((c: any) => c.id === 63).name };
  }, dil);
  expect(r.eksik).toEqual([]);
  expect(r.ayni).toEqual([]);
  expect(r.gorsel).toEqual([]);
  expect(r.n).toBe(91);
  expect(r.son).toBe(91);
  expect(r.ad63).toBe(dil === 'it' ? 'Grande ripasso 8' : 'Große Wiederholung 8');
  expect(app.errors).toEqual([]);
});

// Her bölümün bütün soruları hatasız açılır (normal bölümde her grup, tekrar ve okuma bölümünde hepsi)
for (const dil of ['it', 'de']) test(`${dil}: 61-91 bütün sorular hatasız açılır`, async ({ page }) => {
  test.setTimeout(240_000);
  const app = await dilAc(page, dil);
  const r = await page.evaluate(async () => {
    const w = window as any, hatalar: string[] = [], ingilizce: string[] = [];
    w.playNativeTTS = () => {}; w.okumaBitince = (cb: any) => setTimeout(cb, 10);
    let toplam = 0;
    for (let id = 61; id <= 91; id++) {
      const ch = w.CHAPTER_DATA[id];
      w.startChapter(id); await new Promise(r => setTimeout(r, 50));
      const gruplar = ch.batches && !ch.isReview && !ch.paragrafMode ? ch.batches.map((_: any, i: number) => i) : [null];
      for (const g of gruplar) {
        let qs;
        if (g === null) qs = w.gameState.questions && w.gameState.questions.length ? w.gameState.questions : w.generateQuestions([]);
        else { w.gameState.currentBatch = g; qs = w.generateQuestions(ch.batches[g]); }
        w.gameState.questions = qs;
        for (let i = 0; i < qs.length; i++) {
          toplam++;
          try { w.gameState.qIndex = i; w.renderQuestion(); } catch (e: any) { hatalar.push(id + ' ' + qs[i].type + ': ' + e.message); }
          const p = (qs[i].prompt || '') as string;
          if (/^(Listen|Read the|What do you|Choose the|Say it|Which way)/.test(p)) ingilizce.push(id + ': ' + p);
        }
      }
      w.stopTimer && w.stopTimer();
    }
    return { hatalar, toplam, ingilizce: [...new Set(ingilizce)] };
  });
  expect(r.hatalar).toEqual([]);
  expect(r.ingilizce).toEqual([]);
  expect(r.toplam).toBeGreaterThan(500);
  expect(app.errors).toEqual([]);
});

// Baştan sona oynanır: normal, tekrar (paragraflı ve paragrafsız), okuma (program/kullanıcı okur), bölüm sonu paragraflı
for (const [dil, bolum] of [['it', 61], ['it', 63], ['it', 71], ['it', 85], ['it', 91], ['de', 66], ['de', 70], ['de', 75], ['de', 84], ['de', 88]] as const)
  test(`${dil} ${bolum}. bölüm baştan sona oynanır ve biter`, async ({ page }) => {
    test.setTimeout(300_000);
    const app = await dilAc(page, dil);
    const r = await page.evaluate(async (bolum: number) => {
      const w = window as any; let soru = 0, paragraf = 0;
      w.startWinnerMode = () => { w.renderQuestion(); };
      w.speechSynthesis.speak = () => {};
      w.playNativeTTS = () => {};
      w.okumaBitince = (cb: any) => setTimeout(cb, 10);
      const bekle = (ms: number) => new Promise(r => setTimeout(r, ms));
      const gorunur = (id: string) => { const e = document.getElementById(id); return !!e && !e.classList.contains('hidden') && e.offsetParent !== null; };
      w.startChapter(bolum); await bekle(300);
      for (let adim = 0; adim < 600; adim++) {
        if (gorunur('screen-results')) break;
        if (gorunur('screen-transition')) { (document.getElementById('btn-continue-transition') as HTMLElement).click(); await bekle(300); continue; }
        if (gorunur('screen-learn')) { (document.getElementById('btn-next-card') as HTMLElement).click(); await bekle(120); continue; }
        const q = w.gameState.questions && w.gameState.questions[w.gameState.qIndex];
        if (q && String(q.type).startsWith('paragraf')) {
          if (q.type === 'paragraf-soru' && w.gameState.answering) { paragraf++; (document.querySelector('#paragraf-siklar [data-dogru="1"]') as HTMLElement).click(); await bekle(800); continue; }
          if (gorunur('btn-paragraf-gec')) { (document.getElementById('btn-paragraf-gec') as HTMLElement).click(); await bekle(200); continue; }
          if (gorunur('btn-paragraf-devam')) { (document.getElementById('btn-paragraf-devam') as HTMLElement).click(); await bekle(200); continue; }
          if (q.type === 'paragraf-sesli') { (document.getElementById('paragraf-mikrofon') as HTMLElement).click(); await bekle(300); continue; }
          await bekle(300); continue;
        }
        if (gorunur('screen-quiz')) {
          if (!q || w.gameState.answering === false) { await bekle(300); continue; }
          soru++; w.stopTimer && w.stopTimer(); w.correctAns(null, 'word'); await bekle(900); continue;
        }
        await bekle(300);
      }
      return { bitti: gorunur('screen-results'), soru, paragraf };
    }, bolum);
    expect(r.bitti).toBe(true);
    expect(r.soru + r.paragraf).toBeGreaterThan(5);
    expect(app.errors).toEqual([]);
  });
