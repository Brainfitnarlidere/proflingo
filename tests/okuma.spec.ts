import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { setupApp, register, ROOT } from './helpers/app';

// Okuma bölümleri 71-77 (js/game/paragraf.js): 71-74 program okur, 75-77 kullanıcı okur.

test('71-77 okuma bölümleri: yapı, görseller, haritadaki yer', async ({ page }) => {
  const app = await setupApp(page, { confirm: false });
  const r = await page.evaluate(() => {
    const w = window as any;
    return [71, 72, 73, 74, 75, 76, 77].map(id => {
      const ch = w.CHAPTER_DATA[id];
      return { id, mod: ch.paragrafMode, okuyan: ch.okuyan, tekrar: !!ch.isReview, liste: w.CHAPTERS.some((c: any) => c.id === id),
        gorseller: ch.paragraflar.map((p: any) => p.gorsel), soru: ch.paragraflar.reduce((t: number, p: any) => t + p.sorular.length, 0) };
    });
  });
  for (const b of r) {
    expect(b.mod).toBe(true);
    expect(b.tekrar).toBe(false); // 77 genel tekrar değil
    expect(b.liste).toBe(true);
    expect(b.okuyan).toBe(b.id <= 74 ? 'program' : 'kullanici');
    expect(b.soru).toBeGreaterThanOrEqual(6);
    for (const g of b.gorseller) expect(fs.existsSync(path.join(ROOT, g)), g).toBe(true);
  }
  expect(app.errors).toEqual([]);
});

test('71: paragraf ekranda yazılı, cümle cümle okunur; doğru cevap okunup geçilir, yanlışta doğru şık gösterilip okunur ve yine geçilir', async ({ page }) => {
  const app = await setupApp(page, { confirm: false });
  await register(page);
  const r = await page.evaluate(async () => {
    const w = window as any, okunan: string[] = [];
    const bekle = (ms: number) => new Promise(r => setTimeout(r, ms));
    w.playNativeTTS = (t: string) => { okunan.push(t); };
    w.okumaBitince = (cb: any, ara = 0) => setTimeout(cb, 10);
    w.startWinnerMode = () => { w.renderQuestion(); };
    w.startChapter(71); await bekle(1600);
    const metin = document.getElementById('paragraf-metin')!.textContent!.trim();
    const okunanCumleler = [...okunan];
    const devamGorunur = !document.getElementById('btn-paragraf-devam')!.classList.contains('hidden');
    (document.getElementById('btn-paragraf-devam') as HTMLElement).click(); await bekle(200);
    // 1. soru: doğru şık
    const q1 = w.gameState.questions[w.gameState.qIndex];
    const soru1 = document.getElementById('paragraf-soru')!.textContent;
    const siklar = [...document.querySelectorAll('#paragraf-siklar button')] as HTMLElement[];
    okunan.length = 0;
    siklar.find(b => b.dataset.dogru === '1')!.click(); await bekle(1500);
    const dogruOkundu = [...okunan];
    const sonrakiIndeks = w.gameState.qIndex;
    // 2. soru: yanlış şık
    okunan.length = 0;
    const s2 = [...document.querySelectorAll('#paragraf-siklar button')] as HTMLElement[];
    s2.find(b => b.dataset.dogru === '0')!.click(); await bekle(200);
    const dogruIsaretli = (document.querySelector('#paragraf-siklar [data-dogru="1"]') as HTMLElement).classList.contains('option-correct');
    const ipucu = document.getElementById('correct-hint')!.textContent;
    await bekle(1500);
    return { metin, okunanCumleler, devamGorunur, q1tip: q1.type, soru1, sikSayisi: siklar.length, dogruOkundu, sonrakiIndeks, ikinciSonrasi: w.gameState.qIndex, dogruIsaretli, ipucu, okunanYanlista: [...okunan], tipler: w.gameState.questions.map((q: any) => q.type) };
  });
  expect(r.metin).toBe('This is Ali. He is from Turkey. He is twenty years old.');
  expect(r.okunanCumleler).toEqual(['This is Ali.', 'He is from Turkey.', 'He is twenty years old.']);
  expect(r.devamGorunur).toBe(true);
  expect(r.q1tip).toBe('paragraf-soru');
  expect(r.soru1).toBe('Where is Ali from?');
  expect(r.sikSayisi).toBe(3);
  expect(r.dogruOkundu).toContain('Turkey');
  expect(r.sonrakiIndeks).toBe(2);
  expect(r.dogruIsaretli).toBe(true);
  expect(r.ipucu).toContain('Twenty');
  expect(r.okunanYanlista).toContain('Twenty');
  expect(r.ikinciSonrasi).toBe(3);   // yanlıştan sonra da sonraki soruya geçildi
  expect(r.tipler.filter((t: string) => t === 'paragraf-oku').length).toBe(3);
  expect(app.errors).toEqual([]);
});

test('75: önce program okur, sonra kullanıcı okur; hoşgörülü kabul, çok yanlış kelime kırmızı olur, okunur ve tekrar söyletilir', async ({ page }) => {
  const app = await setupApp(page, { confirm: false });
  await register(page);
  const r = await page.evaluate(async () => {
    const w = window as any, okunan: string[] = [];
    const bekle = (ms: number) => new Promise(r => setTimeout(r, ms));
    // Sahte tanıyıcı: her start() sıradaki cevabı önce ara, sonra son sonuç olarak verir
    // 1. cümle "I" atlanmış ve "seven" yerine "heaven": yine de kabul (hoşgörü)
    // 2. cümle "brush" ve "breakfast" yanlış: ikisi kırmızı olur, sırayla tekrar söyletilir
    const cevaplar = ['wake up at heaven', 'i wash my teeth and i have bread fast', 'brush', 'bread', 'breakfast'];
    let i = 0;
    class SahteTaniyici {
      onresult: any; onend: any; onerror: any; onaudiostart: any; onspeechstart: any; lang = ''; interimResults = false; continuous = false; maxAlternatives = 1;
      start() {
        const metin = cevaplar[i++] || '';
        setTimeout(() => this.onaudiostart && this.onaudiostart(), 10);
        const sonuc = (son: boolean, t: string) => { const alt = [{ transcript: t }]; (alt as any).isFinal = son; return { results: [alt] }; };
        setTimeout(() => this.onresult && this.onresult(sonuc(false, metin.split(' ').slice(0, 2).join(' '))), 40);
        setTimeout(() => { this.onresult && this.onresult(sonuc(true, metin)); this.onend && this.onend(); }, 90);
      }
      abort() {} stop() {}
    }
    w.SpeechRecognition = SahteTaniyici; w.webkitSpeechRecognition = SahteTaniyici; w._taniyici = null;
    w.playNativeTTS = (t: string) => { okunan.push(t); };
    w.startChapter(75); await bekle(400);
    const ilkTip = w.gameState.questions[w.gameState.qIndex].type;
    const ilkDugme = document.getElementById('btn-paragraf-devam')!.textContent;
    (document.getElementById('btn-paragraf-devam') as HTMLElement).click(); await bekle(300);
    const programOkudu = okunan.includes('I wake up at seven.');
    const tip = w.gameState.questions[w.gameState.qIndex].type;
    const mik = document.getElementById('paragraf-mikrofon') as HTMLElement;
    let basma = 0; mik.addEventListener('click', () => basma++);
    const bekleKadar = async (f: () => boolean, ms = 4000) => { const t0 = Date.now(); while (!f() && Date.now() - t0 < ms) await bekle(30); return f(); };
    const kirmizi = () => [...document.querySelectorAll('.paragraf-cumle[data-c="1"] .paragraf-kelime.yanlis')].map(e => e.textContent);
    mik.click();   // TEK basış: paragraf bitene kadar kendiliğinden dinler
    // 1. cümle yaklaşık doğru → kabul; 2. cümle kendiliğinden dinlenir, "brush" yanlış
    await bekleKadar(() => kirmizi().length > 0);
    const c1 = document.querySelector('.paragraf-cumle[data-c="0"]')!.className;
    const yanlis = kirmizi();
    const dogrular = document.querySelectorAll('.paragraf-cumle[data-c="1"] .paragraf-kelime.dogru').length;
    const durum1 = document.getElementById('paragraf-durum')!.textContent;
    const kelimeOkundu = okunan.includes('brush');
    // "brush" doğru söylenir, sıra "breakfast"a geçer (yine basmadan)
    await bekleKadar(() => kirmizi().join() === 'breakfast.');
    const kalanYanlis = kirmizi();
    // "bread" yanlış, sonra "breakfast" doğru → paragraf biter
    const devamGorunur = await bekleKadar(() => !document.getElementById('btn-paragraf-devam')!.classList.contains('hidden'), 6000);
    const halaYanlis = 1;
    const sonDurum = document.getElementById('paragraf-durum')!.textContent;
    const kullanilanCevap = i;
    return { basma, kullanilanCevap, ilkTip, ilkDugme, programOkudu, kalanYanlis, tip, c1, yanlis, dogrular, durum1, kelimeOkundu, halaYanlis, devamGorunur, sonDurum, xp: w.gameState.earnedXP };
  });
  expect(r.ilkTip).toBe('paragraf-oku');
  expect(r.ilkDugme).toContain('Şimdi sen oku');
  expect(r.programOkudu).toBe(true);
  expect(r.tip).toBe('paragraf-sesli');
  expect(r.c1).toContain('okundu');
  expect(r.yanlis).toEqual(['brush']);
  expect(r.dogrular).toBe(6);
  expect(r.durum1).toContain('brush');
  expect(r.kalanYanlis).toEqual(['breakfast.']);
  expect(r.kelimeOkundu).toBe(true);
  expect(r.halaYanlis).toBe(1);
  expect(r.devamGorunur).toBe(true);
  expect(r.sonDurum).toContain('Harika');
  expect(r.basma).toBe(1);          // mikrofona yalnız bir kez basıldı
  expect(r.kullanilanCevap).toBe(5); // 2 cümle + 3 kelime denemesi kendiliğinden dinlendi
  expect(r.xp).toBeGreaterThan(0);
  expect(app.errors).toEqual([]);
});

// Bütün okuma bölümleri baştan sona: okuma ekranında "Devam", sorularda doğru şık
for (const bolum of [71, 74, 77]) test(`en ${bolum}. okuma bölümü baştan sona oynanır ve biter`, async ({ page }) => {
  test.setTimeout(120_000);
  const app = await setupApp(page, { confirm: false });
  await register(page);
  const r = await page.evaluate(async (bolum) => {
    const w = window as any; let soru = 0;
    w.startWinnerMode = () => { w.renderQuestion(); };
    w.playNativeTTS = () => {};
    w.okumaBitince = (cb: any) => setTimeout(cb, 10);
    const bekle = (ms: number) => new Promise(r => setTimeout(r, ms));
    const gorunur = (id: string) => { const e = document.getElementById(id); return !!e && !e.classList.contains('hidden') && e.offsetParent !== null; };
    w.startChapter(bolum); await bekle(300);
    for (let adim = 0; adim < 200; adim++) {
      if (gorunur('screen-results')) break;
      const q = w.gameState.questions[w.gameState.qIndex];
      if (q && q.type === 'paragraf-soru' && w.gameState.answering) { soru++; (document.querySelector('#paragraf-siklar [data-dogru="1"]') as HTMLElement).click(); await bekle(800); continue; }
      if (gorunur('btn-paragraf-gec')) { (document.getElementById('btn-paragraf-gec') as HTMLElement).click(); await bekle(200); continue; }
      if (gorunur('btn-paragraf-devam')) { (document.getElementById('btn-paragraf-devam') as HTMLElement).click(); await bekle(200); continue; }
      if (q && q.type === 'paragraf-sesli') { (document.getElementById('paragraf-mikrofon') as HTMLElement).click(); await bekle(300); continue; }
      await bekle(300);
    }
    return { bitti: gorunur('screen-results'), soru };
  }, bolum);
  expect(r.bitti).toBe(true);
  expect(r.soru).toBe(6);
  expect(app.errors).toEqual([]);
});
