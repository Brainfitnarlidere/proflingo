import { test, expect } from '@playwright/test';
import { setupApp, register } from './helpers/app';

// İtalyancada bir bölümü baştan sona oynar: bütün gruplar (alt bölümler) gelir, bölüm biter, sonraki açılır.
for (const [dil, bolum] of [['it', 1], ['it', 2], ['it', 8], ['it', 15], ['de', 1], ['de', 17], ['de', 33]] as const) test(`${dil} ${bolum}. bölüm: bütün alt bölümler oynanır ve bölüm tamamlanır`, async ({ page }) => {
  test.setTimeout(360_000); // tekrar bölümleri (ör. 15) 6 grup ~170 soru, 3-4 dk sürer
  const app = await setupApp(page, { confirm: false });
  await page.evaluate(d => localStorage.setItem('lv_target_lang', d), dil);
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
  console.log(dil, bolum, JSON.stringify(r));
  expect(r.bolumSayisi).toBe(60);
  expect(r.gruplar.length).toBe(r.toplamGrup);
  expect(r.gecis).toBe(r.toplamGrup - 1);
  expect(r.sonuc).toBe(true);
  expect(app.errors).toEqual([]);
});

test('üst menüden dil değişir: İngilizce → İtalyanca → Almanca, oturum açık kalır', async ({ page }) => {
  const app = await setupApp(page, { confirm: false });
  await register(page);
  await expect(page.locator('#btn-lang-switch')).toHaveText('🇬🇧');
  await page.click('#btn-lang-switch');
  await page.click('.lang-menu-item[data-lang="it"]');
  await expect(page.locator('#btn-lang-switch')).toHaveText('🇮🇹');
  await expect(page.locator('#lang-menu')).toBeHidden();
  let r = await page.evaluate(() => { const w = window as any; return { ilk: w.CHAPTER_DATA[1].items.red.word, n: w.CHAPTERS.length, ev: !document.getElementById('screen-home')!.classList.contains('hidden'), dil: localStorage.getItem('lv_target_lang') }; });
  expect(r).toEqual({ ilk: 'Rosso', n: 60, ev: true, dil: 'it' });
  await page.screenshot({ path: 'test-results/dil-menusu-it.png' });
  await page.click('#btn-lang-switch');
  await page.screenshot({ path: 'test-results/dil-menusu-acik.png' });
  await page.click('.lang-menu-item[data-lang="de"]');
  r = await page.evaluate(() => { const w = window as any; return { ilk: w.CHAPTER_DATA[1].items.red.word, n: w.CHAPTERS.length, ev: !document.getElementById('screen-home')!.classList.contains('hidden'), dil: localStorage.getItem('lv_target_lang') }; });
  expect(r).toEqual({ ilk: 'Rot', n: 60, ev: true, dil: 'de' });
  // yenileyince Almanca kalır
  await page.goto('http://app/index.html'); await page.waitForTimeout(1600);
  r = await page.evaluate(() => { const w = window as any; return { ilk: w.CHAPTER_DATA[1].items.red.word, n: w.CHAPTERS.length, ev: !document.getElementById('screen-home')!.classList.contains('hidden'), dil: localStorage.getItem('lv_target_lang') }; });
  expect(r).toEqual({ ilk: 'Rot', n: 60, ev: true, dil: 'de' });
  await expect(page.locator('#btn-lang-switch')).toHaveText('🇩🇪');
  await page.click('#btn-lang-switch');
  await page.click('.lang-menu-item[data-lang="en"]');
  r = await page.evaluate(() => { const w = window as any; return { ilk: w.CHAPTER_DATA[1].items.red.word, n: w.CHAPTERS.length, ev: !document.getElementById('screen-home')!.classList.contains('hidden'), dil: localStorage.getItem('lv_target_lang') }; });
  expect({ ...r, n: r.n > 60 }).toEqual({ ilk: 'Red', n: true, ev: true, dil: 'en' }); // İngilizcede 61+ yeni bölümler de var
  expect(app.errors).toEqual([]);
});

test('her dilin ilerlemesi ayrı: İngilizcede bitirilen bölüm İtalyancada/Almancada açılmaz, kaldığı yerden devam eder', async ({ page }) => {
  const app = await setupApp(page, { confirm: false });
  await register(page);
  const durum = () => page.evaluate(() => {
    const w = window as any; const u = w.getCurrentUser();
    const pins = Array.from(document.querySelectorAll('#journey .map-pin')).map(p => p.textContent);
    return { dil: w.hedefDil(), biten: w.dilinBitenBolumleri(u), pins: pins.slice(0, 3) };
  });
  // İngilizce 1 ve 2 bitti
  await page.evaluate(async () => { const w = window as any;
    for (const id of [1, 2]) { const r = await w.completeChapter({ chapterId: id, earnedXP: 100, correct: 10, wrong: 0 }); w.saveCurrentUser(r.user); }
    w.renderHome(w.getCurrentUser(), w.gameState, w.startChapter); });
  expect(await durum()).toEqual({ dil: 'en', biten: [1, 2], pins: ['⭐', '⭐', '3'] });
  await page.click('#btn-lang-switch'); await page.click('.lang-menu-item[data-lang="it"]');
  expect(await durum()).toEqual({ dil: 'it', biten: [], pins: ['1', '🔒', '🔒'] });
  await page.evaluate(async () => { const w = window as any;
    const r = await w.completeChapter({ chapterId: 1, earnedXP: 100, correct: 10, wrong: 0 }); w.saveCurrentUser(r.user);
    w.renderHome(w.getCurrentUser(), w.gameState, w.startChapter); });
  expect(await durum()).toEqual({ dil: 'it', biten: [1], pins: ['⭐', '2', '🔒'] });
  await page.click('#btn-lang-switch'); await page.click('.lang-menu-item[data-lang="de"]');
  expect(await durum()).toEqual({ dil: 'de', biten: [], pins: ['1', '🔒', '🔒'] });
  await page.click('#btn-lang-switch'); await page.click('.lang-menu-item[data-lang="en"]');
  expect(await durum()).toEqual({ dil: 'en', biten: [1, 2], pins: ['⭐', '⭐', '3'] });
  // sunucuda: İngilizce 1, 2 ve İtalyanca 1 (201)
  expect(await page.evaluate(() => Object.values((window as any).__FAKE.profiles)[0] as any).then(p => p.completed_chapters)).toEqual([1, 2, 201]);
  // yenileyip İtalyancaya geçince kaldığı yer duruyor
  await page.click('#btn-lang-switch'); await page.click('.lang-menu-item[data-lang="it"]');
  await page.goto('http://app/index.html'); await page.waitForTimeout(1600);
  expect(await durum()).toEqual({ dil: 'it', biten: [1], pins: ['⭐', '2', '🔒'] });
  expect(app.errors).toEqual([]);
});
