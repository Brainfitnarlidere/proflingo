'use strict';

/* Okuma (paragraf) bölümleri (71-77): paragraf + görsel + 3 şıklı sorular.
 * Bölüm verisi (js/content.js): paragrafMode: true, okuyan: 'program' | 'kullanici',
 *   paragraflar: [{ gorsel, cumleler: ['...', '...'], sorular: [{ soru, siklar: [a, b, c], dogru: 0 }] }]
 * Soru tipleri:
 *   paragraf-oku   : program paragrafı cümle cümle okur (okunan cümle vurgulanır), "Devam" ile sorulara geçilir
 *   (75-77'de önce program okur (paragraf-oku), sonra kullanıcı okur (paragraf-sesli).)
 *   paragraf-sesli : kullanıcı cümle cümle okur; hoşgörülü: kısa dolgu kelimeler (I, a, the, is...) sayılmaz,
 *                    asıl kelimelerin %70'i doğruysa cümle kabul edilir; mikrofon ara sonuçlarıyla kelimeler canlı yeşillenir.
 *                    Cümle bitince yanlış/eksik kelime kırmızı olur, doğrusu okunur ve o kelime tekrar
 *                    söyletilir; doğru söyleyince sonraki kelimeye/cümleye geçilir.
 *                    Mikrofona bir kez basılır; paragraf bitene kadar dinleme kendiliğinden sürer
 *                    (Berker). Ses duyulmazsa ya da mikrofon hata verirse durur, tekrar basılır.
 *   paragraf-soru  : paragraf ve görsel ekranda kalır, soru + 3 şık. Doğruysa doğru cevap okunur ve
 *                    geçilir; yanlışsa doğru şık gösterilir, okunur ve yine sonraki soruya geçilir.
 */

window.PARAGRAF_AYAR = { CUMLE_ARASI_MS: 450, SESSIZLIK_MS: 1300, KONUSMA_YOK_MS: 6000, EMNIYET_MS: 15000, GEC_HATA: 2,
  KABUL_ORANI: 0.7,      // asıl kelimelerin bu kadarı doğru okunduysa cümle doğru sayılır
  EN_FAZLA_DUZELTME: 2 }; // bundan fazla asıl kelime yanlışsa kelime kelime değil, cümle baştan okunur

// Okurken atlansa/yanlış anlaşılsa da sorun sayılmayan kısa dolgu kelimeler
window.PARAGRAF_DOLGU = new Set(['i', 'a', 'an', 'the', 'is', 'am', 'are', 'to', 'at', 'in', 'on', 'and', 'my', 'of', 'by',
  'it', 'its', 'we', 'he', 'she', 'they', 'his', 'her', 'their', 'very', 'then', 'says', 'there', 'this', 'that', 'with', 'for']);
// İtalyanca ve Almanca bölümler için aynı türden dolgu kelimeler (yazılışları js/speech.js normalizePhrase ile)
window.PARAGRAF_DOLGU_DIL = {
  it: new Set(['io', 'il', 'lo', 'la', 'i', 'gli', 'le', 'un', 'uno', 'una', 'e', 'a', 'al', 'alla', 'di', 'del', 'della', 'in', 'nel',
    'nella', 'con', 'per', 'mi', 'ti', 'si', 'ci', 'lui', 'lei', 'noi', 'loro', 'mio', 'mia', 'suo', 'sua', 'molto', 'poi', 'dice', 'che']),
  de: new Set(['ich', 'du', 'er', 'sie', 'es', 'wir', 'der', 'die', 'das', 'den', 'dem', 'ein', 'eine', 'einen', 'einem', 'und', 'zu', 'zur',
    'zum', 'im', 'in', 'am', 'an', 'auf', 'mit', 'mein', 'meine', 'sein', 'seine', 'ihr', 'ihre', 'ist', 'sehr', 'dann', 'sagt', 'mir'])
};
function dolguKelimeler() {
  const dil = window.hedefDil ? window.hedefDil() : 'en';
  return window.PARAGRAF_DOLGU_DIL[dil] || window.PARAGRAF_DOLGU;
}

// Talimatlar seçili dilde (İtalyanca/Almanca: content_it.js / content_de.js TALIMAT)
const T = m => (window.talimat ? window.talimat(m) : m);

// Bölümün sorularını üretir (js/game/questions.js çağırır)
window.paragrafSorulari = function(ch) {
  const qs = [];
  const tur = ch.okuyan === 'kullanici' ? 'paragraf-sesli' : 'paragraf-oku';
  ch.paragraflar.forEach((p, pi) => {
    // Kullanıcı okuyacaksa önce program okur (Berker: önce program, sonra kullanıcı)
    if (tur === 'paragraf-sesli') qs.push({ type: 'paragraf-oku', p: pi, sonra: 'sesli', prompt: T('Listen first') });
    qs.push({ type: tur, p: pi, prompt: T(tur === 'paragraf-sesli' ? 'Read the text aloud' : 'Listen and read') });
    p.sorular.forEach((s, si) => qs.push({ type: 'paragraf-soru', p: pi, s: si, prompt: s.soru }));
  });
  return qs;
};

// Bölüm sonu paragrafları (78+ ve tekrar bölümleri): ch.sonParagraflar = [{ tur: 'dinle' | 'oku', gorsel, cumleler, sorular }]
//   'dinle': metin gösterilmez, program okur, sonra sorular (yalnız dinleme)
//   'oku'  : program okur (metin ekranda), sonra kullanıcı mikrofonla okur, sonra sorular
// Normal bölümde son grubun sonuna eklenir; tekrar bölümünde hafıza oyununun yerine en başta gelir (Berker).
window.sonParagrafSorulari = function(ch) {
  const qs = [];
  (ch.sonParagraflar || []).forEach(pd => {
    const gizli = pd.tur === 'dinle';
    if (gizli) qs.push({ type: 'paragraf-oku', pd, gizli: true, prompt: T('Listen') });
    else {
      qs.push({ type: 'paragraf-oku', pd, sonra: 'sesli', prompt: T('Listen first') });
      qs.push({ type: 'paragraf-sesli', pd, prompt: T('Read the text aloud') });
    }
    pd.sorular.forEach((s, si) => qs.push({ type: 'paragraf-soru', pd, s: si, gizli, prompt: s.soru }));
  });
  return qs;
};
(function () {
  const uret = window.generateQuestions;
  window.generateQuestions = function (keys) {
    const qs = uret(keys);
    const ch = window.CHAPTER_DATA[window.gameState.chapterId];
    if (ch && ch.sonParagraflar && !ch.isReview && !ch.paragrafMode && ch.batches &&
        window.gameState.currentBatch === ch.batches.length - 1) qs.push(...window.sonParagrafSorulari(ch));
    return qs;
  };
})();

const kelimeleriAyir = c => c.split(/\s+/).filter(Boolean);
const normal = w => (window.normalizePhrase(w)[0] || '');

function bolum() { return window.CHAPTER_DATA[window.gameState.chapterId]; }
const paragrafiAl = q => q.pd || bolum().paragraflar[q.p];

function sonrakiSoru() {
  const el = document.getElementById('screen-quiz');
  if (el && el.classList.contains('hidden')) return; // alıştırmadan çıkıldı
  window.gameState.qIndex++;
  window.clearStyles();
  window.renderQuestion();
}

// Paragrafı (cümle/kelime span'leriyle) ve görseli çizer
function paragrafiCiz(p, kelimeBazli, gizli) {
  window.show(window.$('quiz-paragraf'));
  const g = window.$('paragraf-gorsel');
  if (g) window.applyVisual(g, { image: p.gorsel });
  const kutu = window.$('paragraf-metin');
  kutu.innerHTML = '';
  kutu.classList.toggle('paragraf-gizli', !!gizli);
  if (gizli) {
    // Yalnız dinleme: metin gösterilmez
    const d = document.createElement('div');
    d.className = 'paragraf-dinle-notu';
    d.textContent = '🎧 Dinle! Metin ekranda yok, dikkatle dinle.';
    kutu.appendChild(d);
  } else p.cumleler.forEach((c, ci) => {
    const s = document.createElement('span');
    s.className = 'paragraf-cumle';
    s.dataset.c = ci;
    if (kelimeBazli) {
      kelimeleriAyir(c).forEach((w, wi) => {
        const k = document.createElement('span');
        k.className = 'paragraf-kelime';
        k.dataset.w = wi;
        k.textContent = w;
        s.appendChild(k);
        s.appendChild(document.createTextNode(' '));
      });
    } else {
      s.textContent = c + ' ';
      s.onclick = () => window.playNativeTTS(c, { gender: 'female' }); // cümleye dokununca tekrar okunur
    }
    kutu.appendChild(s);
  });
  ['paragraf-soru', 'paragraf-siklar', 'paragraf-mikrofon', 'btn-paragraf-devam', 'btn-paragraf-gec', 'paragraf-durum']
    .forEach(id => window.hide(window.$(id)));
  return kutu;
}

const cumleEl = ci => document.querySelector(`#paragraf-metin .paragraf-cumle[data-c="${ci}"]`);

// ---------- 1) Program okur ----------
window.renderParagrafOku = function(q) {
  const p = paragrafiAl(q);
  paragrafiCiz(p, false, q.gizli);
  const devam = window.$('btn-paragraf-devam');
  const no = window.gameState.qIndex;
  let i = 0;
  const oku = () => {
    if (window.gameState.qIndex !== no) return;
    document.querySelectorAll('#paragraf-metin .paragraf-cumle').forEach(e => e.classList.remove('okunuyor'));
    if (i >= p.cumleler.length) { window.show(devam); return; }
    const el = cumleEl(i);
    if (el) el.classList.add('okunuyor');
    window.playNativeTTS(p.cumleler[i], { gender: 'female' });
    i++;
    setTimeout(() => window.okumaBitince(oku, window.PARAGRAF_AYAR.CUMLE_ARASI_MS, 12000), 300);
  };
  devam.textContent = q.sonra === 'sesli' ? 'Şimdi sen oku 🎤 →' : 'Sorulara geç →';
  devam.onclick = () => { if (window.stopSpeech) window.stopSpeech(); sonrakiSoru(); };
  // Tekrar dinle: baştan okur
  window.gameState.paragrafBastanOku = () => { if (window.stopSpeech) window.stopSpeech(); i = 0; window.hide(devam); oku(); };
  setTimeout(oku, 30);
  // Ses hiç çalmasa da (sessiz telefon) en geç birkaç saniyede "Devam" görünür
  setTimeout(() => { if (window.gameState.qIndex === no) window.show(devam); }, 4000 + p.cumleler.length * 2500);
};

// ---------- 2) Sorular ----------
window.renderParagrafSoru = function(q) {
  const p = paragrafiAl(q), s = p.sorular[q.s];
  paragrafiCiz(p, false, q.gizli);
  // Dinleme paragrafında "Tekrar dinle" paragrafı baştan okur
  if (q.gizli) window.gameState.paragrafBastanOku = () => {
    if (window.stopSpeech) window.stopSpeech();
    let i = 0;
    const oku = () => { if (i >= p.cumleler.length) return; window.playNativeTTS(p.cumleler[i++], { gender: 'female' }); setTimeout(() => window.okumaBitince(oku, window.PARAGRAF_AYAR.CUMLE_ARASI_MS, 12000), 300); };
    oku();
  };
  const soruEl = window.$('paragraf-soru');
  soruEl.textContent = s.soru;
  window.show(soruEl);
  window.playNativeTTS(s.soru, { gender: 'male' });
  const kutu = window.$('paragraf-siklar');
  kutu.innerHTML = '';
  window.show(kutu);
  const sira = window.shuffle([0, 1, 2].slice(0, s.siklar.length));
  const dogruMetin = s.siklar[s.dogru];
  sira.forEach(si => {
    const b = document.createElement('button');
    b.className = 'quiz-option-word paragraf-sik';
    b.textContent = s.siklar[si];
    b.dataset.dogru = si === s.dogru ? '1' : '0';
    b.onclick = () => {
      if (!window.gameState.answering) return;
      if (si === s.dogru) {
        window.playNativeTTS(dogruMetin, { gender: 'female' });
        window.correctAns(b, 'word'); // puan, ses, okuma bitince sonraki soru
        return;
      }
      // Yanlış: doğru şık gösterilir ve okunur, sonra sonraki soruya geçilir
      window.gameState.answering = false;
      window.gameState.quizWrong++;
      window.gameState.wrongTotal++;
      window.gameState.consecutiveCorrects = 0;
      window.gameState.firstTry = false;
      window.SOUNDS.wrong.currentTime = 0;
      window.SOUNDS.wrong.play().catch(() => {});
      b.classList.add('option-wrong');
      const dogruBtn = kutu.querySelector('[data-dogru="1"]');
      if (dogruBtn) dogruBtn.classList.add('option-correct');
      const hint = window.$('correct-hint');
      if (hint) { hint.textContent = `✅ Doğru: "${dogruMetin}"`; hint.classList.remove('hidden'); }
      window.loseHeart();
      const no = window.gameState.qIndex;
      let gecildi = false;
      const gec = () => { if (gecildi || window.gameState.qIndex !== no) return; gecildi = true; sonrakiSoru(); };
      setTimeout(() => {
        window.playNativeTTS(dogruMetin, { gender: 'female' });
        setTimeout(() => window.okumaBitince(gec, 900, 5000), 300);
      }, 700);
      setTimeout(gec, 9000); // emniyet
    };
    kutu.appendChild(b);
  });
};

// ---------- 3) Kullanıcı okur (mikrofonla takip) ----------
// Hedef kelimeler ile duyulan kelimeleri sırayla eşler: her hedef kelime için duyulanlarda,
// bir önceki eşleşmenin ilerisinde yakın bir kelime aranır (atlanan/yanlış kelime eşleşmez).
window.paragrafEsle = function(hedefKelimeler, duyulan) {
  // Saatli söyleyişin farklı yazılışları da denenir ("um 7:30" → "um halb acht"); en çok eşleşen alınır
  const varyantlar = window.konusmaVaryantlari ? window.konusmaVaryantlari(duyulan || '') : [duyulan || ''];
  let enIyi = null;
  for (const v of varyantlar) {
    const e = tekEsle(hedefKelimeler, v);
    if (!enIyi || e.filter(Boolean).length > enIyi.filter(Boolean).length) enIyi = e;
  }
  return enIyi;
};
function tekEsle(hedefKelimeler, duyulan) {
  const soylenen = window.normalizePhrase(duyulan || '');
  const sonuc = [];
  let j = 0;
  hedefKelimeler.forEach(h => {
    const n = normal(h);
    if (!n) { sonuc.push(true); return; }
    let bulundu = -1;
    for (let k = j; k < Math.min(soylenen.length, j + 4); k++) {
      if (window.yakinKelime(n, soylenen[k])) { bulundu = k; break; }
    }
    if (bulundu >= 0) { sonuc.push(true); j = bulundu + 1; } else sonuc.push(false);
  });
  return sonuc;
}

// Tek seferlik dinleme. araSonuc(metin) konuşurken, bitti(tahminler) en sonda çağrılır.
// Uygulamanın tek tanıyıcısı (window._taniyici) kullanılır; Safari'de her seferinde yenisi.
function dinle({ araSonuc, bitti, hata }) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { hata('destek-yok'); return () => {}; }
  const A = window.PARAGRAF_AYAR;
  const safari = window.safariMi && window.safariMi();
  if (!window._taniyici || window._taniyiciSinifi !== SR || (safari && window._taniyiciKullanildi)) {
    if (window._taniyici) { ['onaudiostart', 'onspeechstart', 'onresult', 'onerror', 'onend'].forEach(o => { window._taniyici[o] = null; }); try { window._taniyici.abort(); } catch (e) {} }
    window._taniyici = new SR(); window._taniyiciSinifi = SR; window._taniyiciAcik = false;
  }
  const r = window._taniyici;
  window._taniyiciKullanildi = true;
  let bitmis = false, sonTahminler = [], sessizlik = null, konusmaYok = null, emniyet = null, kapaniyor = true;
  const sayaclar = () => { clearTimeout(sessizlik); clearTimeout(konusmaYok); clearTimeout(emniyet); };
  const sonuclandir = (t) => {
    if (bitmis) return; bitmis = true; sayaclar();
    try { r.abort(); } catch (e) {}
    if (window._sesUyandir) setTimeout(window._sesUyandir, 300);
    bitti(t || sonTahminler);
  };
  r.lang = window.dilKodu ? window.dilKodu() : 'en-US';
  r.maxAlternatives = 3;
  r.interimResults = true;
  r.continuous = false;
  r.onaudiostart = () => { konusmaYok = setTimeout(() => sonuclandir([]), A.KONUSMA_YOK_MS); };
  r.onspeechstart = () => clearTimeout(konusmaYok);
  r.onresult = (ev) => {
    if (bitmis) return;
    clearTimeout(konusmaYok);
    let metin = '', sonMu = true;
    const tahminler = [];
    for (const sonuc of ev.results) {
      if (sonuc.isFinal === false) sonMu = false;
      if (sonuc[0]) metin += ' ' + sonuc[0].transcript;
    }
    metin = metin.trim().toLowerCase();
    tahminler.push(metin);
    const son = ev.results[ev.results.length - 1];
    if (son) for (let a = 1; a < son.length; a++) if (son[a] && son[a].transcript) tahminler.push(son[a].transcript.toLowerCase().trim());
    sonTahminler = tahminler;
    araSonuc(metin);
    clearTimeout(sessizlik);
    if (sonMu) { sonuclandir(tahminler); return; }
    sessizlik = setTimeout(() => sonuclandir(), A.SESSIZLIK_MS);
  };
  r.onerror = (ev) => {
    const e = ev && ev.error;
    if (kapaniyor || e === 'aborted' || bitmis) return;
    if (e === 'no-speech') { sonuclandir([]); return; }
    bitmis = true; sayaclar(); hata(e || 'hata');
  };
  r.onend = () => { window._taniyiciAcik = false; if (!kapaniyor && !bitmis) sonuclandir(); };
  // Önceki dinleme kapanana kadar bekle (en fazla 1 sn), sonra başlat
  const baslat = () => {
    try { r.start(); window._taniyiciAcik = true; kapaniyor = false; }
    catch (e) {
      try { r.abort(); } catch (e2) {}
      setTimeout(() => {
        try { r.start(); window._taniyiciAcik = true; kapaniyor = false; } catch (e3) { bitmis = true; hata('mesgul'); }
      }, 400);
    }
  };
  if (window._taniyiciAcik) {
    try { r.abort(); } catch (e) {}
    const t0 = Date.now();
    const k = setInterval(() => { if (!window._taniyiciAcik || Date.now() - t0 > 1000) { clearInterval(k); window._taniyiciAcik = false; baslat(); } }, 50);
  } else baslat();
  emniyet = setTimeout(() => sonuclandir(), A.EMNIYET_MS);
  return () => { bitmis = true; sayaclar(); try { r.abort(); } catch (e) {} };
}
window._paragrafDinle = dinle; // testler sahte tanıyıcıyla çağırır

window.renderParagrafSesli = function(q) {
  const p = paragrafiAl(q);
  paragrafiCiz(p, true);
  const A = window.PARAGRAF_AYAR;
  const mik = window.$('paragraf-mikrofon'), durum = window.$('paragraf-durum'), gecBtn = window.$('btn-paragraf-gec');
  const devam = window.$('btn-paragraf-devam');
  window.show(mik); window.show(durum);
  const no = window.gameState.qIndex;
  let ci = 0;                 // okunan cümle
  let duzeltilecek = [];      // bu cümlede tekrar söylenecek kelime sıraları
  let hataSayisi = 0, durdur = null, dinliyor = false;
  let otomatik = false;       // bir kez basıldıktan sonra paragraf boyunca kendiliğinden dinler
  // Okuma (program sesi) bitince yeniden dinlemeye başla; mikrofon program sesini duymasın
  const sonraDinle = () => {
    if (!otomatik) return;
    setTimeout(() => window.okumaBitince(() => { if (otomatik && window.gameState.qIndex === no) dinlemeyiBaslat(); }, 350, 6000), 300);
  };
  const kelimeEl = (c, w) => document.querySelector(`#paragraf-metin .paragraf-cumle[data-c="${c}"] .paragraf-kelime[data-w="${w}"]`);
  const yaz = (m, renk) => { durum.textContent = m; durum.style.color = renk || 'var(--text2)'; };

  const cumleyiIsaretle = () => {
    document.querySelectorAll('#paragraf-metin .paragraf-cumle').forEach(e => e.classList.toggle('okunuyor', Number(e.dataset.c) === ci));
  };
  const cumleBitti = () => {
    const el = cumleEl(ci);
    if (el) { el.classList.remove('okunuyor'); el.classList.add('okundu'); }
    ci++; duzeltilecek = []; hataSayisi = 0; window.hide(gecBtn);
    if (ci >= p.cumleler.length) {
      otomatik = false;
      window.hide(mik);
      yaz('Harika okudun! 👏', 'var(--success)');
      window.puanEkle(25);
      window.SOUNDS.correct.currentTime = 0;
      window.SOUNDS.correct.play().catch(() => {});
      devam.textContent = 'Sorulara geç →';
      devam.onclick = () => sonrakiSoru();
      window.show(devam);
      return;
    }
    cumleyiIsaretle();
    yaz(otomatik ? 'Sıradaki cümleyi oku, dinliyorum 🎤' : 'Sıradaki cümleyi oku 🎤');
    sonraDinle();
  };
  const kelimeIste = () => {
    const w = duzeltilecek[0];
    const kel = kelimeleriAyir(p.cumleler[ci])[w];
    const el = kelimeEl(ci, w);
    if (el) { el.classList.remove('dogru'); el.classList.add('yanlis'); }
    yaz(`"${kel.replace(/[.,!?'"]+$/g, '').replace(/^['"]+/, '')}" kelimesini dinle ve tekrar söyle 🎤`, 'var(--wrong)');
    window.playNativeTTS(kel.replace(/[.,!?"]/g, ''), { gender: 'male' });
    sonraDinle();
  };
  const gecGoster = () => {
    window.show(gecBtn);
    gecBtn.onclick = () => {
      if (durdur) durdur(); dinliyor = false; mik.classList.remove('listening');
      otomatik = true; // program okuduktan sonra sıradaki cümle kendiliğinden dinlenir
      // Atlanan cümle program tarafından okunur
      window.playNativeTTS(p.cumleler[ci], { gender: 'female' });
      cumleBitti();
    };
  };

  const dinlemeyiBaslat = () => {
    if (dinliyor || window.gameState.qIndex !== no) return;
    if (window.stopSpeech) window.stopSpeech();
    dinliyor = true; mik.classList.add('listening');
    const kelimeler = kelimeleriAyir(p.cumleler[ci]);
    const kelimeModu = duzeltilecek.length > 0;
    yaz(kelimeModu ? 'Dinliyorum… kelimeyi söyle' : 'Dinliyorum… cümleyi oku', 'var(--success)');
    durdur = dinle({
      araSonuc: (metin) => {
        if (kelimeModu) return;
        // Canlı takip: söylenen kelimeler hemen yeşillenir
        window.paragrafEsle(kelimeler, metin).forEach((ok, w) => { const el = kelimeEl(ci, w); if (el && ok) el.classList.add('dogru'); });
      },
      bitti: (tahminler) => {
        dinliyor = false; mik.classList.remove('listening');
        if (window.gameState.qIndex !== no) return;
        if (!tahminler.length || !tahminler[0]) {
          otomatik = false; // ses yoksa dinleme durur, kullanıcı tekrar basar
          yaz('Seni duyamadım. Mikrofona basıp tekrar dene.', 'var(--warning, #d97706)');
          if (++hataSayisi >= A.GEC_HATA) gecGoster();
          return;
        }
        if (kelimeModu) {
          const w = duzeltilecek[0];
          const hedef = kelimeleriAyir(p.cumleler[ci])[w];
          if (tahminler.some(t => window.isLenientMatch(hedef, t))) {
            const el = kelimeEl(ci, w);
            if (el) { el.classList.remove('yanlis'); el.classList.add('dogru'); }
            duzeltilecek.shift(); hataSayisi = 0; window.hide(gecBtn);
            if (duzeltilecek.length) { setTimeout(kelimeIste, 500); return; }
            yaz('Doğru! ✅', 'var(--success)');
            setTimeout(cumleBitti, 700);
          } else {
            if (++hataSayisi >= A.GEC_HATA) { otomatik = false; gecGoster(); }
            kelimeIste();
          }
          return;
        }
        // Cümle: en iyi tahmine göre hangi kelimeler eşleşti
        let enIyi = null;
        tahminler.forEach(t => { const e = window.paragrafEsle(kelimeler, t); if (!enIyi || e.filter(Boolean).length > enIyi.filter(Boolean).length) enIyi = e; });
        enIyi.forEach((ok, w) => { const el = kelimeEl(ci, w); if (el) el.classList.toggle('dogru', ok); });
        // Hoşgörülü değerlendirme: dolgu kelimeler sayılmaz; asıl kelimelerin çoğu doğruysa kabul
        const dolgu = dolguKelimeler();
        const asil = kelimeler.map((k, w) => w).filter(w => !dolgu.has(normal(kelimeler[w])));
        const sayilan = asil.length ? asil : kelimeler.map((k, w) => w);
        const eksik = sayilan.filter(w => !enIyi[w]);
        const oran = 1 - eksik.length / sayilan.length;
        if (!eksik.length || oran >= A.KABUL_ORANI) { yaz('Doğru! ✅', 'var(--success)'); setTimeout(cumleBitti, 600); return; }
        // Çok kelime yanlışsa kelime kelime değil, cümleyi baştan iste
        if (eksik.length > A.EN_FAZLA_DUZELTME) {
          yaz('Tekrar dene: cümleyi yavaşça baştan oku 🎤', 'var(--warning, #d97706)');
          window.playNativeTTS(p.cumleler[ci], { gender: 'female' });
          if (++hataSayisi >= A.GEC_HATA) { otomatik = false; gecGoster(); return; }
          sonraDinle();
          return;
        }
        duzeltilecek = eksik; hataSayisi = 0;
        kelimeIste();
      },
      hata: (e) => {
        dinliyor = false; mik.classList.remove('listening'); otomatik = false;
        yaz(e === 'not-allowed' ? 'Mikrofon izni yok. "Geç" ile devam edebilirsin.'
          : e === 'destek-yok' ? 'Bu tarayıcı sesli okumayı takip edemiyor. "Geç" ile devam et.'
          : 'Mikrofon şu an çalışmadı. Tekrar dene.', 'var(--warning, #d97706)');
        if (e === 'not-allowed' || e === 'destek-yok' || ++hataSayisi >= A.GEC_HATA) gecGoster();
      }
    });
  };
  mik.onclick = () => { otomatik = true; dinlemeyiBaslat(); };
  window.gameState.paragrafBastanOku = () => window.playNativeTTS(p.cumleler[ci] || p.cumleler[0], { gender: 'female' });
  cumleyiIsaretle();
  yaz('Mikrofona bir kez bas ve paragrafı sesli oku 🎤');
  if (!(window.SpeechRecognition || window.webkitSpeechRecognition)) { yaz('Bu tarayıcı sesli okumayı takip edemiyor. Cümleyi sesli oku, sonra "Geç"e bas.'); gecGoster(); }
};
