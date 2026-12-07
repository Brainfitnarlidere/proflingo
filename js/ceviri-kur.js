/* ============================================================
   Prof Lingo — çeviri dilleri (İtalyanca, Almanca) için bölüm kurucu
   İngilizce bölümleri (js/content.js) kopyalar: aynı bölüm numaraları, anahtarlar, görseller
   ve oyun ayarları; sadece okunan/yazılan metinler o dilin çeviri tablosundan gelir.
   Tekrar bölümleri (7, 14, 21, 28, 35, 42, 49-56) İngilizcedeki gibi kaynak bölümlerden
   toplanır, metinleri o dilin kaynak bölümlerinden alınır.
   content.js'ten SONRA, content_it.js / content_de.js'ten ÖNCE yüklenir (index.html'de defer).
   ============================================================ */
(function () {
  'use strict';

  // Desteklenen öğretilen diller: kod → tarayıcı/konuşma tanıma dili ve görünen ad
  window.HEDEF_DILLER = window.HEDEF_DILLER || {
    en: { kod: 'en-US', bayrak: '🇬🇧', ad: 'English', tr: 'İngilizce' },
    it: { kod: 'it-IT', bayrak: '🇮🇹', ad: 'Italiano', tr: 'İtalyanca' },
    de: { kod: 'de-DE', bayrak: '🇩🇪', ad: 'Deutsch', tr: 'Almanca' }
  };

  const EN = window.CHAPTER_DATA;          // bu dosya yüklenirken hâlâ İngilizce veri
  const EN_LISTE = window.CHAPTERS;

  // dil: 'it' | 'de'. t: { METIN, YAZI, LISTE, TALIMAT, bulOnek }
  //   METIN[bölüm][anahtar] = 'kelime' | ['kelime', 'cümle'] | ['kelime', 'cümle', [seçenekler]]
  //     (cümle verilmezse ve İngilizcede cümle kelimeyle aynıysa cümle = kelime)
  //   YAZI: talimat ve geçiş yazıları (İngilizce → çeviri; listede olmayan Türkçe yazılar aynı kalır)
  //   LISTE[bölüm] = [ad, kelime örnekleri] (null → İngilizcedeki)
  //   bulOnek: görsel seçme sorusunun başı ("Trova: ")
  window.ceviriDiliKur = function (dil, t) {
    const B = dil.toUpperCase();
    const eksik = [];
    const yazi = s => (typeof s === 'string' && Object.prototype.hasOwnProperty.call(t.YAZI, s)) ? t.YAZI[s] : s;

    function ogeCevir(id, key, en) {
      const c = (t.METIN[id] || {})[key];
      if (c === undefined) { eksik.push(id + '.' + key); return { ...en }; }
      const [word, sentence, options] = Array.isArray(c) ? c : [c];
      const d = { ...en, word };
      if (en.sentence !== undefined) {
        if (sentence !== undefined) d.sentence = sentence;
        else if (en.sentence === en.word) d.sentence = word;
        else eksik.push(id + '.' + key + '.sentence');
      }
      if (en.options !== undefined) {
        if (options) d.options = options; else eksik.push(id + '.' + key + '.options');
      }
      return d;
    }

    // İngilizce tekrar bölümünün öğelerini İngilizce veriyle hesaplar (getter'lar window.CHAPTER_DATA'yı okur).
    function ingilizceTekrarOgeleri(id) {
      const once = window.CHAPTER_DATA;
      window.CHAPTER_DATA = EN;
      try { return EN[id].allReviewItems; } finally { window.CHAPTER_DATA = once; }
    }

    const VERI = {};
    const onbellek = {};
    function tekrarOgeleri(id) {
      if (onbellek[id]) return onbellek[id];
      const karisik = !!EN[id].karisikTekrar;
      const out = {};
      for (const [k, en] of Object.entries(ingilizceTekrarOgeleri(id))) {
        const kaynak = VERI[en.sourceChapter];
        const src = kaynak && kaynak.items && kaynak.items[en.originalKey || k];
        if (!src) { out[k] = { ...en }; eksik.push(id + '.' + k); continue; }
        const d = { ...en, word: src.word };
        if (en.tur === 'cumle') {
          // 7'nin katı tekrar (63, 70, 84, 91...): cümle öğesi = kaynak cümle (js/content.js sonAltiTekrarOgeleri)
          d.word = d.sentence = src.sentence !== undefined ? src.sentence : src.word;
        } else if (karisik) {
          // Karışık tekrar: soru-cevap bölümlerinde cevap cümlesi, diğerlerinde kelime (content.js ile aynı kural)
          d.word = d.sentence = kaynak.isQAMode ? src.sentence : src.word;
        } else {
          if (en.sentence !== undefined) d.sentence = src.sentence !== undefined ? src.sentence : src.word;
          if (en.options !== undefined && src.options) d.options = src.options;
        }
        out[k] = d;
      }
      return (onbellek[id] = out);
    }

    // 61 ve sonrası: çevirisi (METIN ya da PARAGRAF) eklenmeyen yeni bölüm bu dilde hiç gösterilmez.
    const PARAGRAF = t.PARAGRAF || {};
    const cevrili = id => id <= 60 || !!t.METIN[id] || !!PARAGRAF[id];

    // Paragraflar (okuma bölümleri 71-77 ve bölüm sonu paragrafları 78+): görsel, tür ve doğru şık İngilizceden;
    // çeviri: PARAGRAF[bölüm] = [{ c: [cümleler], q: [[soru, şık1, şık2, şık3], ...] }] (şık sırası İngilizceyle aynı)
    function paragraflariCevir(id, enListe) {
      const tr = PARAGRAF[id] || [];
      return enListe.map((p, pi) => {
        const c = tr[pi];
        if (!c || c.c.length !== p.cumleler.length || c.q.length !== p.sorular.length) { eksik.push(id + '.paragraf' + (pi + 1)); return p; }
        return { ...p, cumleler: c.c, sorular: p.sorular.map((s, si) => ({ ...s, soru: c.q[si][0], siklar: c.q[si].slice(1) })) };
      });
    }

    for (const [idStr, enCh] of Object.entries(EN)) {
      const id = Number(idStr);
      if (!cevrili(id)) continue;
      const ch = {};
      for (const [ad, d] of Object.entries(Object.getOwnPropertyDescriptors(enCh))) {
        if (d.get) continue;                // tekrar bölümlerinin getter'ları aşağıda
        ch[ad] = d.value;
      }
      if (enCh.sonParagraflar) ch.sonParagraflar = paragraflariCevir(id, enCh.sonParagraflar);
      if (enCh.paragrafMode) {
        ch.paragraflar = paragraflariCevir(id, enCh.paragraflar);
        Object.defineProperty(ch, 'items', { get() { return window.paragrafOgeleri(this); }, enumerable: true, configurable: true });
      } else if (enCh.isReview) {
        Object.defineProperty(ch, 'allReviewItems', { get: () => tekrarOgeleri(id), enumerable: true, configurable: true });
        Object.defineProperty(ch, 'items', { get: () => tekrarOgeleri(id), enumerable: true, configurable: true });
      } else {
        ch.items = {};
        for (const [k, en] of Object.entries(enCh.items || {})) ch.items[k] = ogeCevir(id, k, en);
      }
      if (enCh.wordPrompts) ch.wordPrompts = enCh.wordPrompts.map(yazi);
      if (enCh.speakPrompts) ch.speakPrompts = enCh.speakPrompts.map(yazi);
      if (enCh.transitions) ch.transitions = enCh.transitions.map(g => ({ ...g, next: yazi(g.next) }));
      if (enCh.imgPrompts) {
        ch.imgPrompts = enCh.imgPrompts.map(f => {
          if (typeof f !== 'function') return f;
          const cumleli = /\.sentence/.test(String(f));
          return (k, S) => {
            const d = window.CHAPTER_DATA[S.chapterId].items[k];
            return `${t.bulOnek}"${cumleli ? (d.sentence || d.word) : d.word}"`;
          };
        });
      }
      VERI[id] = ch;
    }

    window['CHAPTER_DATA_' + B] = VERI;
    window['CHAPTERS_' + B] = EN_LISTE.filter(c => cevrili(c.id)).map(c => {
      const [ad, kelimeler] = t.LISTE[c.id] || [];
      return { ...c, name: ad || c.name, words: kelimeler || c.words };
    });
    window['TALIMAT_' + B] = t.TALIMAT;
    window[B + '_EKSIK_CEVIRI'] = eksik;
    window.HEDEF_DILLER[dil].bulOnek = t.bulOnek;
  };

  // Seçili dilin bölüm verisi (İngilizce için orijinal veri)
  window.dilVerisi = function (dil) {
    if (dil && dil !== 'en' && window['CHAPTER_DATA_' + dil.toUpperCase()]) {
      return { data: window['CHAPTER_DATA_' + dil.toUpperCase()], chapters: window['CHAPTERS_' + dil.toUpperCase()] };
    }
    return { data: window.__ORIGINAL_EN_DATA || EN, chapters: window.__ORIGINAL_EN_CHAPTERS || EN_LISTE };
  };
})();
