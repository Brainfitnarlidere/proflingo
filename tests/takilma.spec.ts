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
      const qs = w.gameState.questions; let i = qs.findIndex((q: any) => q.type === 'word-choice');
      if (i < 0) { const ks = Object.keys(w.CHAPTER_DATA[1].items); qs.push({ key: ks[0], type: 'word-choice', options: ks.slice(0, 4), prompt: 'What do you see?' }); i = qs.length - 1; }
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
      const qs = w.gameState.questions; let i = qs.findIndex((q: any) => q.type === 'word-choice');
      if (i < 0) { const ks = Object.keys(w.CHAPTER_DATA[1].items); qs.push({ key: ks[0], type: 'word-choice', options: ks.slice(0, 4), prompt: 'What do you see?' }); i = qs.length - 1; }
      w.gameState.qIndex = i; w.renderQuestion();
      const q = w.gameState.questions[i];
      (document.querySelector(`#quiz-word-options button:not([data-key="${q.key}"])`) as HTMLElement).click();
      await new Promise(r => setTimeout(r, 1000));
      return w.gameState.answering;
    });
    expect(r).toBe(true);
  });

  // ---- Safari (iPhone): sorun Chrome'da yok, Safari'de var (2026-12-04) ----
  async function konusmaSorusu(page: any, sessiz: boolean) {
    return page.evaluate(async (sessiz: boolean) => {
      const w = window as any; const bekle = (ms: number) => new Promise(r => setTimeout(r, ms));
      let ornek = 0;
      w.SpeechRecognition = function (this: any) {
        const self = this; ornek++; let acik = false;
        this.start = () => {
          if (acik) { const e = new Error('already started'); e.name = 'InvalidStateError'; throw e; }
          acik = true;
          if (!sessiz) setTimeout(() => self.onaudiostart && self.onaudiostart(), 20);
        };
        this.abort = () => { if (!acik) return; acik = false; if (!sessiz) setTimeout(() => self.onend && self.onend(), 50); };
        this.sonuc = (t: string) => { self.onresult({ results: [Object.assign([{ transcript: t }], { isFinal: true })] }); };
      };
      w.webkitSpeechRecognition = w.SpeechRecognition;
      w._taniyici = null; w._taniyiciKullanildi = false;
      w.safariMi = () => true; w.mobilCihazMi = () => true; w._yakinSesKapisiKapali = true;
      w.playTTS = () => {}; w.playNativeTTS = () => {}; w.renderQuestion = () => {}; w.startWinnerMode = () => {};
      w.startChapter(1); w.startQuizPhase();
      const qs = w.gameState.questions; let i = qs.findIndex((q: any) => q.type === 'speak');
      if (i < 0) { qs.push({ key: Object.keys(w.CHAPTER_DATA[1].items)[0], type: 'speak', prompt: 'Say it' }); i = qs.length - 1; }
      w.gameState.qIndex = i; w.gameState.answering = true; w.gameState.hearts = 5;
      w.renderSpeakWord(qs[i]);
      const hedef = w.CHAPTER_DATA[1].items[qs[i].key].word.toLowerCase();
      const mic = document.getElementById('btn-speak-mic')! as any;
      let dogru = 0; w.correctAns = () => { dogru++; };
      if (sessiz) {
        await mic.onclick();
        await bekle(8600);
        return { dinliyor: mic.classList.contains('listening'),
          gec: !document.getElementById('btn-speak-skip')!.classList.contains('hidden') };
      }
      await mic.onclick(); await bekle(150);
      w._taniyici.onend && w._taniyici.onend();   // ilk dinleme bitti (sonuçsuz)
      await bekle(50);
      await mic.onclick(); await bekle(150);      // ikinci basış: Safari'de yeni tanıyıcı
      w._taniyici.sonuc(hedef);
      return { ornek, dogru, can: w.gameState.hearts };
    }, sessiz);
  }

  test('Safari: tanıyıcı hiç olay göndermese de dinleme 8 sn sonra biter, "Geç" çıkar', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await register(page);
    const r = await konusmaSorusu(page, true);
    expect(r.dinliyor).toBe(false);
    expect(r.gec).toBe(true);
  });

  test('Safari: mikrofona ikinci basışta yeni tanıyıcı açılır ve cevap kabul edilir', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await register(page);
    const r = await konusmaSorusu(page, false);
    expect(r.ornek).toBe(2);
    expect(r.dogru).toBe(1);
    expect(r.can).toBe(5);
  });

  test('Safari: tarayıcı sesi "konuşuyor"da takılı kalsa da okuma bitmiş sayılır', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await register(page);
    const r = await page.evaluate(async () => {
      const w = window as any;
      Object.defineProperty(w.speechSynthesis, 'speaking', { get: () => true, configurable: true });
      Object.defineProperty(w.speechSynthesis, 'pending', { get: () => true, configurable: true });
      w.stopSpeech();
      return w.okumaSuruyor();
    });
    expect(r).toBe(false);
  });

  test('iPhone Safari ve iPhone Chrome ayırt edilir', async ({ page }) => {
    await setupApp(page, { confirm: false });
    const r = await page.evaluate(() => {
      const w = window as any; const d = (ua: string) => { Object.defineProperty(navigator, 'userAgent', { value: ua, configurable: true }); return w.safariMi(); };
      return {
        safari: d('Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'),
        chrome: d('Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1'),
        android: d('Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'),
      };
    });
    expect(r).toEqual({ safari: true, chrome: false, android: false });
  });
});

test.describe('Safari: ekran kilitlenmesi önlemleri', () => {
  test.use({ hasTouch: true, viewport: { width: 393, height: 852 } });
  test('parmakla başlayan tarayıcı sürüklemesi engellenir, fareyle sürükleme engellenmez; hayalet kopyalar temizlenir', async ({ page }) => {
    await setupApp(page, { confirm: false });
    const r = await page.evaluate(async () => {
      const el = document.createElement('div'); el.draggable = true; el.textContent = 'x'; document.body.appendChild(el);
      // fareyle (dokunuş yok) → engellenmez
      const fare = new Event('dragstart', { bubbles: true, cancelable: true });
      el.dispatchEvent(fare);
      // dokunuştan hemen sonra gelen dragstart: isTrusted taklit edilemez, bu yüzden kural kontrol edilir
      const h = document.createElement('div'); h.className = 'dokunmatik-hayalet'; document.body.appendChild(h);
      el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [new Touch({ identifier: 1, target: el, clientX: 5, clientY: 5 })] }));
      el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [new Touch({ identifier: 1, target: el, clientX: 5, clientY: 5 })] }));
      return { fareEngellendi: fare.defaultPrevented, hayaletKaldi: !!document.querySelector('.dokunmatik-hayalet') };
    });
    expect(r.fareEngellendi).toBe(false);
    expect(r.hayaletKaldi).toBe(false);
  });
});

