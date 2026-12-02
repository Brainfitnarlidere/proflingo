import { test, expect } from '@playwright/test';
import { setupApp, register } from './helpers/app';

// Chrome'un gerçek tanıyıcısı gibi davranan sahte: abort() sonrası önce "aborted" hatası,
// biraz sonra onend gelir; onend gelmeden start() çağrılırsa InvalidStateError atar.
// Mikrofona dinlerken tekrar basınca yeni dinleme doğru cevabı kabul etmeli.
for (const cihaz of ['masaüstü', 'telefon']) {
  test(`mikrofona dinlerken tekrar basınca (${cihaz}) yeni dinleme cevabı kabul eder`, async ({ page }) => {
    await setupApp(page, { confirm: false });
    await register(page);
    const r = await page.evaluate(async (mobil) => {
      const w = window as any; const bekle = (ms: number) => new Promise(r => setTimeout(r, ms));
      let durum = 'bos', baslama = 0, hata = 0;
      w.SpeechRecognition = function (this: any) {
        const self = this;
        this.start = () => {
          if (durum !== 'bos') { hata++; const e = new Error('recognition has already started'); e.name = 'InvalidStateError'; throw e; }
          durum = 'dinliyor'; baslama++;
          setTimeout(() => self.onaudiostart && self.onaudiostart(), 20);
        };
        this.abort = () => {
          if (durum !== 'dinliyor') return;
          durum = 'kapaniyor';
          setTimeout(() => self.onerror && self.onerror({ error: 'aborted' }), 10);
          setTimeout(() => { durum = 'bos'; self.onend && self.onend(); }, 80);
        };
        this.sonuc = (t: string) => { self.onresult({ results: [Object.assign([{ transcript: t }], { isFinal: true })] }); };
      };
      w.webkitSpeechRecognition = w.SpeechRecognition;
      w._taniyici = null;
      w.mobilCihazMi = () => mobil;
      w._yakinSesKapisiKapali = mobil;
      w.mikrofonOlcerBaslat = async () => ({ yakinMi: () => true, durdur: () => {} });
      if (navigator.mediaDevices) (navigator.mediaDevices as any).getUserMedia = async () => ({ getTracks: () => [] });
      w.playTTS = () => {}; w.playNativeTTS = () => {}; w.renderQuestion = () => {}; w.startWinnerMode = () => {};
      w.startChapter(1); w.startQuizPhase();
      const qs = w.gameState.questions; let i = qs.findIndex((q: any) => q.type === 'speak');
      if (i < 0) { qs.push({ key: qs[0].key || Object.keys(w.CHAPTER_DATA[1].items)[0], type: 'speak', prompt: 'Say it' }); i = qs.length - 1; }
      w.gameState.qIndex = i; w.gameState.answering = true; w.gameState.hearts = 5;
      w.renderSpeakWord(qs[i]);
      const hedef = w.CHAPTER_DATA[1].items[qs[i].key].word.toLowerCase();
      const mic = document.getElementById('btn-speak-mic')! as any;
      let dogru = 0; w.correctAns = () => { dogru++; };

      await mic.onclick();                 // 1. dokunuş: dinliyor
      await bekle(100);
      await mic.onclick();                 // dinlerken 2. dokunuş: yeniden başlar
      await bekle(500);                    // eski oturumun geç gelen olayları bitsin
      const dinliyor = mic.classList.contains('listening');
      const yazi = document.getElementById('speak-result-text')!.textContent;
      w._taniyici.sonuc(hedef);            // doğru kelime söylendi
      return { dinliyor, yazi, dogru, baslama, hata, can: w.gameState.hearts };
    }, cihaz === 'telefon');
    expect(r.dinliyor).toBe(true);
    expect(r.yazi).toContain('Listening');
    expect(r.dogru).toBe(1);
    expect(r.can).toBe(5);
  });
}
