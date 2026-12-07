import { test, expect } from '@playwright/test';
import { setupApp, register } from './helpers/app';

// Konuşma kontrolü üç dilde: tanıyıcı sayıları rakamla yazar ("dieci" → "10", "halb neun" → "8:30").
// 2026-12-07: İtalyanca 2. bölümde "Dieci" için duyulan "10" yanlış sayılıyordu (rakam eşlemesi sadece İngilizcedeydi).

const DURUMLAR: Record<string, [string, string, boolean][]> = {
  en: [['Ten', '10', true], ['Ten', '9', false], ['Sixteen', '60', false], ['Twenty', '20', true], ['One hundred', '100', true],
    ['One thousand', '1,000', true], ['Half past eight', '8:30', true], ['It is quarter to ten.', 'it is 9:45', true],
    ['It is seven o\'clock.', 'it is 7:00', true], ['I am thirty years old.', "i'm 30 years old", true], ['Platform two', 'platform 2', true]],
  it: [['Dieci', '10', true], ['Dieci', '9', false], ['Uno', '1', true], ['Tre', '3', true], ['Sei', '6', true], ['Sessanta', '70', false],
    ['Sessanta', '60', true], ['Settanta', 'sessanta', false], ['Cento', '100', true], ['Mille', '1000', true], ['Mille', '1.000', true],
    ['Diciassette', '17', true], ['Sono le otto e mezza.', 'sono le 8:30', true], ['Le dieci meno un quarto', 'le 9:45', true],
    ['Le nove e un quarto', 'le 9:45', false], ['Sono le sette.', 'sono le 7', true], ['Ho trent\'anni.', 'ho 30 anni', true],
    ['Ha dieci anni.', 'ha 10 anni', true], ['Binario due', 'binario 2', true], ['Mi sveglio alle sette.', 'mi sveglio alle 7', true],
    ['Prenda due pastiglie al giorno.', 'prenda 2 pastiglie al giorno', true], ['Dieci', 'dici', true], ['Giallo', 'bianco', false]],
  de: [['Zehn', '10', true], ['Zehn', '2', false], ['Eins', '1', true], ['Zwölf', '12', true], ['Dreißig', '30', true], ['Sechzig', '70', false],
    ['Hundert', '100', true], ['Tausend', '1000', true], ['Halb neun', '8:30', true], ['Es ist halb neun.', 'es ist halb 9', true],
    ['Viertel vor zehn', '9:45', true], ['Es ist zehn Uhr dreißig.', 'es ist 10:30 uhr', true], ['Sieben Uhr', '7 uhr', true],
    ['Ich wache um sieben Uhr auf.', 'ich wache um 7 uhr auf', true], ['Er ist zehn Jahre alt.', 'er ist 10 jahre alt', true],
    ['Gleis zwei', 'gleis 2', true], ['Zehn', 'zen', true], ['Blau', 'braun', false]],
};

for (const dil of ['en', 'it', 'de']) test(`${dil}: rakamla duyulan sayılar ve saatler doğru değerlendirilir`, async ({ page }) => {
  const app = await setupApp(page, { confirm: false });
  await page.evaluate(d => localStorage.setItem('lv_target_lang', d), dil);
  await page.goto('http://app/index.html'); await page.waitForTimeout(1600);
  await register(page);
  const r = await page.evaluate(({ dil, durumlar }) => {
    const w = window as any;
    w.gameState.chapterId = dil === 'en' ? 7 : 1; // rakip kuralı için bir bölüm açık olsun
    return durumlar.map(([h, s, b]: any) => [h, s, b, w.isLenientMatch(h, s)]).filter((x: any) => x[2] !== x[3]);
  }, { dil, durumlar: DURUMLAR[dil] });
  expect(r).toEqual([]);
  expect(app.errors).toEqual([]);
});

// Bütün bölümler: her konuşma sorusunun hedefi kendisiyle ve rakamlı yazılışıyla kabul edilir;
// İtalyanca/Almanca bölümlerde İngilizce talimat kalmaz.
for (const dil of ['en', 'it', 'de']) test(`${dil}: 91 bölümün bütün konuşma soruları`, async ({ page }) => {
  test.setTimeout(240_000);
  const app = await setupApp(page, { confirm: false });
  await page.evaluate(d => localStorage.setItem('lv_target_lang', d), dil);
  await page.goto('http://app/index.html'); await page.waitForTimeout(1600);
  await register(page);
  const r = await page.evaluate((dil) => {
    const w = window as any;
    w.speechSynthesis.speak = () => {}; w.sesOnYukle = () => {}; w.sesOnYukleSorular = () => {};
    const sayilar: Record<string, number> = {};
    for (let n = 0; n <= 100; n++) { const y = w.normalizePhrase(w.sayiYazi(n, dil), dil); if (y.length === 1) sayilar[y[0]] = n; }
    const rakamla = (t: string) => w.normalizePhrase(t, dil).map((x: string) => (x in sayilar && !['uno', 'eins', 'one'].includes(x)) ? String(sayilar[x]) : x).join(' ');
    const hatalar: string[] = [], talimatlar = new Set<string>();
    let soru = 0;
    for (const c of w.CHAPTERS) {
      const id = c.id, ch = w.CHAPTER_DATA[id];
      w.gameState.chapterId = id;
      const gruplar = ch.paragrafMode ? [[]] : (ch.batches || [Object.keys(ch.items || {})]);
      for (const keys of gruplar) {
        let qs: any[] = [];
        try { qs = w.generateQuestions(keys) || []; } catch (e: any) { hatalar.push(id + ' soru üretimi: ' + e.message); continue; }
        for (const q of qs) {
          if (typeof q.prompt === 'string') talimatlar.add(q.prompt);
          if (q.type !== 'speak') continue;
          const d = ch.items[q.key];
          if (!d) { hatalar.push(id + ' öğe yok: ' + q.key); continue; }
          const hedef = ch.isQAMode ? d.sentence : d.word;
          soru++;
          if (!w.isLenientMatch(hedef, hedef.toLowerCase())) hatalar.push(id + ' kendisi: ' + hedef);
          const rk = rakamla(hedef);
          if (!w.isLenientMatch(hedef, rk)) hatalar.push(id + ' rakamlı: ' + hedef + ' <= ' + rk);
        }
      }
    }
    return { hatalar, soru, talimatlar: Array.from(talimatlar) };
  }, dil);
  console.log(dil, 'konuşma sorusu', r.soru, 'talimat', r.talimatlar.length);
  expect(r.hatalar).toEqual([]);
  expect(r.soru).toBeGreaterThan(300);
  if (dil !== 'en') {
    // İngilizce kalan talimat olmamalı (Türkçe talimatlar ve bölüm kelimeleri hariç)
    const ingilizce = r.talimatlar.filter(t => /\b(the|say|find|choose|select|match|listen|read|what|which|answer|repeat|pronounce|name it|complete|click|correct)\b/i.test(t));
    expect(ingilizce).toEqual([]);
  }
  expect(app.errors).toEqual([]);
});

// Ekranda: İtalyanca 2. bölümde "Dieci" sorulurken tanıyıcı "10" yazarsa doğru sayılır; yanlışta ipucu İtalyanca
test('it 2. bölüm: "Dieci" için duyulan "10" doğru, "9" yanlış ve ipucu İtalyanca', async ({ page }) => {
  await setupApp(page, { confirm: false });
  await page.evaluate(() => localStorage.setItem('lv_target_lang', 'it'));
  await page.goto('http://app/index.html'); await page.waitForTimeout(1600);
  await register(page);
  const r = await page.evaluate(async () => {
    const w = window as any; const bekle = (ms: number) => new Promise(r => setTimeout(r, ms));
    w.SpeechRecognition = function (this: any) {
      const self = this;
      this.start = () => { setTimeout(() => self.onaudiostart && self.onaudiostart(), 20); };
      this.abort = () => { setTimeout(() => self.onend && self.onend(), 20); };
      this.stop = this.abort;
      this.sonuc = (t: string) => { self.onresult({ results: [Object.assign([{ transcript: t }], { isFinal: true })] }); };
    };
    w.webkitSpeechRecognition = w.SpeechRecognition; w._taniyici = null;
    w.mikrofonOlcerBaslat = async () => ({ yakinMi: () => true, durdur: () => {} });
    if (navigator.mediaDevices) (navigator.mediaDevices as any).getUserMedia = async () => ({ getTracks: () => [] });
    w.playTTS = () => {}; w.playNativeTTS = () => {}; w.renderQuestion = () => {}; w.startWinnerMode = () => {};
    w.startChapter(2); w.startQuizPhase();
    const sonuc: any = {};
    for (const [duyulan, ad] of [['9', 'yanlis'], ['10', 'dogru']]) {
      const qs = w.gameState.questions;
      qs.push({ key: 'ten', type: 'speak', prompt: 'Di\' il numero' });
      w.gameState.qIndex = qs.length - 1; w.gameState.answering = true; w.gameState.hearts = 5;
      let dogru = 0; w.correctAns = () => { dogru++; }; w.loseHeart = () => {};
      w.renderSpeakWord(qs[qs.length - 1]);
      const mic = document.getElementById('btn-speak-mic')! as any;
      await mic.onclick(); await bekle(150);
      w._taniyici.sonuc(duyulan); await bekle(150);
      sonuc[ad] = { dogru, yazi: document.getElementById('speak-result-text')!.textContent };
      try { w._taniyici.abort(); } catch (e) {}
      await bekle(200);
    }
    return { hedef: w.CHAPTER_DATA[2].items.ten.word, ...sonuc };
  });
  expect(r.hedef).toBe('Dieci');
  expect(r.dogru.dogru).toBe(1);
  expect(r.yanlis.dogru).toBe(0);
  expect(r.yanlis.yazi).toContain('Ho sentito');
  expect(r.yanlis.yazi).toContain('dieci');
});
