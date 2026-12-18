'use strict';
// 7'nin katı tekrar bölümleri: hata yapana ek alt bölümler (2026-12-14, Berker).
// Son 6 bölümün HER BİRİNİ en fazla 1 hatayla bitiren kullanıcı tekrar bölümünü eskisi gibi
// oynar. Daha fazla hata yapmış biri için tekrar bölümünün başına, önceki 6 bölümün her biri
// için ayrı bir alt bölüm eklenir (bölümler birbirine karışmaz): o bölümün bütün
// kelimelerinden 30 karışık soru. En sonda bölümün normal tekrar akışı gelir.
// Her alt bölümde üst üste 8 doğru yapınca "Geç" düğmesi açılır ve sonraki alt bölüme atlar.
// Hata sayıları: tarayıcıda (lv_bolum_hata_<kullanıcı>) + Supabase bolum_sonuclari
// (supabase/sorun_raporlari.sql). Kayıt yoksa o bölüm "hatasız" sayılır.
(function () {
  const A = window.TEKRAR_ALT_AYAR = { SORU: 30, HATA_SINIRI: 1, GEC_SERI: 8 };

  // ---------- Bölüm sonuçları (yanlış sayısı) ----------
  function anahtar() {
    const u = window.getCurrentUser && window.getCurrentUser();
    return 'lv_bolum_hata_' + ((u && u.id) || 'misafir');
  }
  function dil() { return (window.hedefDil && window.hedefDil()) || 'en'; }

  window.bolumHatalari = function () {
    try { return JSON.parse(localStorage.getItem(anahtar()) || '{}'); } catch (e) { return {}; }
  };
  function hataYaz(d, bolum, hata, dogru) {
    const v = window.bolumHatalari();
    v[d] = v[d] || {};
    v[d][bolum] = { hata, dogru, t: Date.now() };
    try { localStorage.setItem(anahtar(), JSON.stringify(v)); } catch (e) { /* dolu */ }
  }

  window.bolumSonucuKaydet = function (bolum, hata, dogru) {
    const d = dil();
    hataYaz(d, bolum, hata, dogru);
    const u = window.getCurrentUser && window.getCurrentUser();
    if (!u || !u.id || !window.supabase || !window.supabase.from) return;
    try {
      const p = window.supabase.from('bolum_sonuclari')
        .upsert({ user_id: u.id, dil: d, bolum, hata, dogru, guncellendi: new Date().toISOString() }, { onConflict: 'user_id,dil,bolum' });
      if (p && p.then) p.then(r => { if (r && r.error) console.warn('[bolum_sonuclari]', r.error.message); }, () => {});
    } catch (e) { /* tablo kurulmamış olabilir: tarayıcıdaki kayıt yeter */ }
  };

  // Başka cihazda oynanan bölümler için sunucudaki kayıtlar tarayıcıya alınır
  window.bolumSonuclariniCek = async function () {
    const u = window.getCurrentUser && window.getCurrentUser();
    if (!u || !u.id || !window.supabase || !window.supabase.from) return;
    try {
      const { data, error } = await window.supabase.from('bolum_sonuclari').select('dil,bolum,hata,dogru,guncellendi');
      if (error || !Array.isArray(data)) return;
      const v = window.bolumHatalari();
      data.forEach(r => {
        v[r.dil] = v[r.dil] || {};
        const t = Date.parse(r.guncellendi) || 0;
        const yerel = v[r.dil][r.bolum];
        if (!yerel || (yerel.t || 0) < t) v[r.dil][r.bolum] = { hata: r.hata, dogru: r.dogru, t };
      });
      localStorage.setItem(anahtar(), JSON.stringify(v));
    } catch (e) { /* yok say */ }
  };

  // ---------- Hangi tekrar bölümü, hangi kaynak bölümler ----------
  window.altBolumluTekrarMi = function (id) {
    const ch = window.CHAPTER_DATA && window.CHAPTER_DATA[id];
    return !!ch && id % 7 === 0 && ch.isReview && !ch.karisikTekrar && !ch.paragrafMode;
  };

  window.tekrarKaynakBolumleri = function (id) {
    const ch = window.CHAPTER_DATA[id];
    const items = (ch && ch.allReviewItems) || {};
    const say = {};
    Object.values(items).forEach(v => { if (v && v.sourceChapter) say[v.sourceChapter] = (say[v.sourceChapter] || 0) + 1; });
    return Object.keys(say).map(Number)
      .filter(n => n >= id - 6 && n < id && say[n] >= 4)
      .sort((a, b) => a - b);
  };

  window.tekrarIcinZayifMi = function (id) {
    try { if (localStorage.getItem('lv_tekrar_alt_zorla') === '1') return true; } catch (e) { /* yok */ }
    const kay = (window.bolumHatalari()[dil()]) || {};
    return window.tekrarKaynakBolumleri(id).some(n => kay[n] && kay[n].hata > A.HATA_SINIRI);
  };

  function bolumAdi(n) {
    const c = (window.CHAPTERS || []).find(x => x.id === n);
    return c && c.name ? c.name : '';
  }

  window.altBolumSorulari = function (id) {
    const ch = window.CHAPTER_DATA[id];
    const items = ch.allReviewItems || {};
    const kaynaklar = window.tekrarKaynakBolumleri(id);
    const tipler = ['image-choice', 'word-choice', 'listen-choice'];
    const qs = [];
    kaynaklar.forEach((n, i) => {
      const anahtarlar = Object.keys(items).filter(k => items[k].sourceChapter === n);
      const alt = { no: i + 1, toplam: kaynaklar.length + 1, kaynak: n, ad: bolumAdi(n), ek: true };
      let sira = [];
      let tur = 0;
      while (sira.length < A.SORU) {
        window.shuffle([...anahtarlar]).forEach(k => {
          if (sira.length >= A.SORU) return;
          sira.push(window.makeQuestion(k, tipler[(tur + sira.length) % tipler.length], anahtarlar));
        });
        tur++;
      }
      // Arka arkaya aynı kelime gelmesin
      for (let j = 1; j < sira.length; j++) {
        if (sira[j].key === sira[j - 1].key) {
          const k = sira.findIndex((s, m) => m > j && s.key !== sira[j].key && (m + 1 >= sira.length || sira[m + 1].key !== sira[j].key));
          if (k > 0) { const t = sira[j]; sira[j] = sira[k]; sira[k] = t; }
        }
      }
      sira.forEach(q => { q.altBolum = alt; q.kaynakBolum = n; qs.push(q); });
    });
    return qs;
  };

  // ---------- Soru listesine ekleme ----------
  const uret = window.generateQuestions;
  window.generateQuestions = function (keys) {
    const qs = uret.apply(this, arguments);
    const gs = window.gameState;
    if (!gs || !gs.tekrarAltBolumlu) return qs;
    const ek = window.altBolumSorulari(gs.chapterId).map(q => (q && typeof q.prompt === 'string') ? Object.assign(q, { prompt: window.talimat(q.prompt) }) : q);
    if (!ek.length) return qs;
    const son = { no: ek[ek.length - 1].altBolum.toplam, toplam: ek[ek.length - 1].altBolum.toplam, ad: 'Genel tekrar', ek: false };
    qs.forEach(q => { if (q) q.altBolum = son; });
    return ek.concat(qs);
  };

  const basla = window.startChapter;
  window.startChapter = function (id) {
    const gs0 = window.gameState;
    if (gs0) gs0.tekrarAltBolumlu = false;
    if (window.altBolumluTekrarMi(id) && window.tekrarIcinZayifMi(id)) {
      // resetGameState gameState'i kopyalayarak yeniler; bayrak başlangıçtan önce kurulur
      window.gameState.tekrarAltBolumlu = true;
    }
    altSeri = 0;
    return basla.apply(this, arguments);
  };

  // Bölüm bitince yanlış sayısı kaydedilir (tekrar ve okuma bölümleri dahil)
  const sonuc = window.showFinalResults;
  window.showFinalResults = function (state) {
    try {
      const s = state || window.gameState;
      if (s && s.chapterId) window.bolumSonucuKaydet(s.chapterId, s.allWrong || 0, s.allCorrect || 0);
    } catch (e) { console.warn(e); }
    return sonuc.apply(this, arguments);
  };

  // ---------- Alt bölüm çubuğu ve "Geç" düğmesi ----------
  let altSeri = 0;      // aktif alt bölümde üst üste ilk denemede doğru
  let seriAlt = null;

  function aktifSoru() {
    const gs = window.gameState;
    return gs && gs.questions ? gs.questions[gs.qIndex] : null;
  }

  function stil() {
    if (document.getElementById('alt-bolum-stil')) return;
    const s = document.createElement('style');
    s.id = 'alt-bolum-stil';
    s.textContent = `
    #alt-bolum-cubuk{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:6px 12px 0;padding:8px 12px;border-radius:12px;background:#eef2ff;color:#3730a3;font-size:.85rem;font-weight:700}
    #alt-bolum-cubuk small{display:block;font-weight:600;opacity:.8}
    #btn-alt-gec{display:block;margin:18px auto 0;min-width:180px;box-shadow:0 4px 14px rgba(0,0,0,.12);border:0;border-radius:10px;padding:8px 12px;font-weight:800;font-size:.85rem;cursor:pointer;background:#10b981;color:#fff;font-family:inherit}
    #btn-alt-gec[disabled]{background:#cbd5e1;color:#475569;cursor:default}`;
    document.head.appendChild(s);
  }

  function cubukGuncelle() {
    const ekran = document.getElementById('screen-quiz');
    let cubuk = document.getElementById('alt-bolum-cubuk');
    const q = aktifSoru();
    const alt = q && q.altBolum;
    let btn = document.getElementById('btn-alt-gec');
    const quizAcik = ekran && !ekran.classList.contains('hidden');
    if (!alt || !ekran) { if (cubuk) cubuk.style.display = 'none'; if (btn) btn.style.display = 'none'; return; }
    stil();
    if (!cubuk) {
      cubuk = document.createElement('div');
      cubuk.id = 'alt-bolum-cubuk';
      cubuk.innerHTML = '<div><span class="ab-baslik"></span><small class="ab-alt"></small></div>';
      ekran.insertBefore(cubuk, ekran.firstChild);
    }
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'btn-alt-gec';
      btn.addEventListener('click', window.altBolumuGec);
    }
    // "Geç" ekranın altında, içerik akışında ("Sorun bildir"in hemen üstünde)
    const sorunBtn = document.getElementById('btn-sorun-bildir');
    if (sorunBtn && sorunBtn.parentElement === ekran) { if (btn.nextElementSibling !== sorunBtn) ekran.insertBefore(btn, sorunBtn); }
    else if (btn.parentElement !== ekran || ekran.lastElementChild !== btn) ekran.appendChild(btn);
    cubuk.style.display = '';
    cubuk.querySelector('.ab-baslik').textContent = `Alt bölüm ${alt.no}/${alt.toplam}`;
    cubuk.querySelector('.ab-alt').textContent = alt.ek ? `${alt.kaynak}. bölümün kelimeleri${alt.ad ? ' · ' + alt.ad : ''}` : 'Genel tekrar';
    btn.style.display = alt.ek && quizAcik ? '' : 'none';
    if (seriAlt !== alt) { seriAlt = alt; altSeri = 0; }
    const acik = altSeri >= A.GEC_SERI;
    btn.disabled = !acik;
    btn.textContent = acik ? 'Geç ⏭' : `Geç (${Math.min(altSeri, A.GEC_SERI)}/${A.GEC_SERI} doğru)`;
  }
  window.altBolumCubukGuncelle = cubukGuncelle;

  window.altBolumuGec = function () {
    const gs = window.gameState;
    const q = aktifSoru();
    if (!q || !q.altBolum || !q.altBolum.ek || altSeri < A.GEC_SERI) return;
    let i = gs.qIndex;
    while (i < gs.questions.length && gs.questions[i].altBolum === q.altBolum) i++;
    if (window.sorunKaydi) window.sorunKaydi('alt-bolum-gec', q.altBolum.no + ' -> ' + i);
    if (window.stopSpeech) window.stopSpeech();
    gs.qIndex = i;
    altSeri = 0;
    if (window.clearStyles) window.clearStyles();
    window.renderQuestion();
  };

  const ciz = window.renderQuestion;
  window.renderQuestion = function () {
    const r = ciz.apply(this, arguments);
    try {
      const gs = window.gameState;
      const q = aktifSoru();
      if (q && q.altBolum && gs.questions) {
        // İlerleme çubuğu alt bölümün içindeki sırayı gösterir
        let bas = gs.qIndex, son = gs.qIndex;
        while (bas > 0 && gs.questions[bas - 1].altBolum === q.altBolum) bas--;
        while (son < gs.questions.length - 1 && gs.questions[son + 1].altBolum === q.altBolum) son++;
        window.setProgress(gs.qIndex - bas + 1, son - bas + 1);
      }
      cubukGuncelle();
    } catch (e) { console.warn(e); }
    return r;
  };

  const dogruAsil = window.correctAns;
  window.correctAns = function () {
    const q = aktifSoru();
    if (q && q.altBolum) { if (seriAlt !== q.altBolum) { seriAlt = q.altBolum; altSeri = 0; } altSeri = window.gameState.firstTry ? altSeri + 1 : 0; }
    const r = dogruAsil.apply(this, arguments);
    try { cubukGuncelle(); } catch (e) { /* yok */ }
    return r;
  };
  const yanlisAsil = window.wrongAns;
  window.wrongAns = function () {
    const q = aktifSoru();
    if (q && q.altBolum) altSeri = 0;
    const r = yanlisAsil.apply(this, arguments);
    try { cubukGuncelle(); } catch (e) { /* yok */ }
    return r;
  };

  setInterval(() => { try { cubukGuncelle(); } catch (e) { /* yok */ } }, 1500);

  // Ana sayfa açılınca sunucudaki bölüm sonuçları alınır
  setTimeout(() => { window.bolumSonuclariniCek(); }, 3000);
})();
