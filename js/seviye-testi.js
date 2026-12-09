'use strict';

/* Seviye ölçümü (şimdilik yalnız İngilizce) — Berker, 2026-12-09
 *
 * Kayıt olunca (başlangıç), 35., 70. ve 91. bölüm bitince aynı test tekrar çözülür; her ölçümün puanı
 * öncekilerle yan yana gösterilir (öncesi / sonrası).
 * Test: 1-91. bölümlerin her birinden 1-2 kelime/ifade (toplam 100) + 71-91'in paragraf sorularından 10.
 * Hepsi çoktan seçmeli; her soruda "Bilmiyorum" ve "Emin değilim" de var, ikisi de yanlış sayılır.
 * Sorular kullanıcıya göre sabittir (kullanıcı kimliğinden üretilir): her ölçümde aynı sorular gelir,
 * şıkların sırası karışır. Böylece puanın artışı gerçekten öğrenileni gösterir.
 * Sonuçta yapamadıkları ve bildikleri bölüm bölüm listelenir.
 *
 * Kayıt: ayrıntı bu tarayıcıda (localStorage), özet (puan, tarih, soru başına doğru/yanlış) Supabase
 * user_metadata.seviye_testi içinde (başka cihazda da "hangi ölçüm yapıldı" bilinsin). Kişisel veri yok.
 * Testlerde kapatmak için: localStorage 'lv_seviye_test_kapali' = '1' (tests/helpers/app.ts).
 */
(function () {
  const AYAR = window.SEVIYE_AYAR = {
    KELIME: 100,
    PARAGRAF: 10,
    OLCUMLER: [0, 35, 70, 91],
    SON_BOLUM: 91,
    SURUM: 'v1'
  };
  const OLCUM_AD = { 0: 'Başlangıç', 35: '35. bölüm', 70: '70. bölüm', 91: '91. bölüm' };
  const ETAPLAR = [[1, 14], [15, 28], [29, 42], [43, 56], [57, 70], [71, 91]];
  const $ = id => document.getElementById(id);
  const esc = s => (window.sanitizeHTML ? window.sanitizeHTML(String(s)) : String(s));

  // ---------- Yardımcılar ----------
  function kapaliMi() {
    try { return localStorage.getItem('lv_seviye_test_kapali') === '1'; } catch (e) { return false; }
  }
  function ingilizceMi() { return (window.hedefDil ? window.hedefDil() : 'en') === 'en'; }
  function kullanici() { return window.getCurrentUser ? window.getCurrentUser() : null; }
  function enVeri() {
    if (window.dilVerisi) { try { const v = window.dilVerisi('en'); if (v && v.data) return v; } catch (e) {} }
    return { data: window.__ORIGINAL_EN_DATA || window.CHAPTER_DATA, chapters: window.__ORIGINAL_EN_CHAPTERS || window.CHAPTERS };
  }
  function bolumAdi(n) {
    const c = (enVeri().chapters || []).find(x => x.id === n);
    return c ? c.name : '';
  }
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
  const kelimeSayisi = s => String(s).trim().split(/\s+/).length;
  const uzunluk = s => { const n = kelimeSayisi(s); return n <= 2 ? 0 : n <= 5 ? 1 : 2; };

  // Kullanıcıya göre sabit rastgele sayı üreteci (mulberry32)
  function tohum(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return () => {
      h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
      let t = (h ^= h >>> 16) >>> 0;
      t += 0x6D2B79F5; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function karistir(arr, r) {
    const a = arr.slice(), rnd = r || Math.random;
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function ses(ad) {
    const s = window.SOUNDS && window.SOUNDS[ad];
    if (!s) return;
    try { s.currentTime = 0; const p = s.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
  }
  function oku(metin, gender) {
    if (!metin || !window.playNativeTTS) return;
    try { window.playNativeTTS(metin, gender ? { gender } : {}); } catch (e) {}
  }

  // ---------- Soru havuzu ----------
  let havuzOnbellek = null;
  function havuz() {
    if (havuzOnbellek) return havuzOnbellek;
    const D = enVeri().data, ogeler = [], resimMetinleri = {};
    for (let n = 1; n <= AYAR.SON_BOLUM; n++) {
      const ch = D[n];
      if (!ch || ch.isReview || ch.paragrafMode || ch.karisikTekrar) continue;
      let items = null;
      try { items = ch.items; } catch (e) {}
      if (!items) continue;
      Object.entries(items).forEach(([k, v]) => {
        const metin = String((ch.isQAMode ? v.sentence : v.word) || '').trim();
        if (!metin || !v.image) return;
        ogeler.push({ id: n + '_' + k, ch: n, metin, image: v.image });
        (resimMetinleri[v.image] = resimMetinleri[v.image] || new Set()).add(norm(metin));
      });
    }
    const paragraflar = [], gorulen = new Set();
    for (let n = 71; n <= AYAR.SON_BOLUM; n++) {
      const ch = D[n];
      if (!ch) continue;
      const liste = (ch.paragraflar || []).map(p => ({ p, tur: 'oku' }))
        .concat((ch.sonParagraflar || []).map(p => ({ p, tur: p.tur === 'dinle' ? 'dinle' : 'oku' })));
      liste.forEach(({ p, tur }, pi) => {
        const imza = (p.cumleler || []).join(' ');
        if (!imza || gorulen.has(imza) || !(p.sorular || []).length) return;
        gorulen.add(imza);
        paragraflar.push({ id: n + '_p' + pi + (ch.paragraflar && pi < ch.paragraflar.length ? '' : 's'), ch: n, tur, gorsel: p.gorsel, cumleler: p.cumleler, sorular: p.sorular });
      });
    }
    const byId = {};
    ogeler.forEach(o => { byId[o.id] = o; });
    return (havuzOnbellek = { ogeler, byId, resimMetinleri, paragraflar });
  }

  // Yanlış şıklar: farklı resim, farklı yazı; yakın bölümden ve aynı uzunlukta olanlar önce
  function celdiriciler(dogru, adet, gorselli, r) {
    const H = havuz(), yasak = H.resimMetinleri[dogru.image] || new Set();
    const uygun = o => o.id !== dogru.id && o.image !== dogru.image && norm(o.metin) !== norm(dogru.metin) && !yasak.has(norm(o.metin));
    const adaylar = karistir(H.ogeler.filter(uygun), r);
    const puan = o => { const u = Math.abs(o.ch - dogru.ch); return (uzunluk(o.metin) === uzunluk(dogru.metin) ? 0 : 3) + (u <= 8 ? 0 : u <= 20 ? 1 : 2); };
    adaylar.sort((a, b) => puan(a) - puan(b));
    const secilen = [], yazilar = new Set([norm(dogru.metin)]), resimler = new Set([dogru.image]);
    for (const o of adaylar) {
      if (yazilar.has(norm(o.metin))) continue;
      if (gorselli && resimler.has(o.image)) continue;
      // Seçilen şıklardan birinin resmi bu yazıyı da anlatıyorsa (aynı resim iki yazıda) alma
      if ((H.resimMetinleri[o.image] || new Set()).has(norm(dogru.metin))) continue;
      yazilar.add(norm(o.metin)); resimler.add(o.image); secilen.push(o.id);
      if (secilen.length === adet) break;
    }
    return secilen;
  }

  // 2026-12-09 (Berker): aynı bölümden yanlış şık gelmesin ("No, I don't" ile "He doesn't" görselleri
  // birbirine çok benziyordu). Soru seti değişmesin diye eski seçim rastgele sayıları tüketmeye devam
  // eder (celdiriciler), şıklar ise öğeye özel ayrı bir sayı dizisiyle seçilir.
  function celdiricilerYeni(dogru, adet, gorselli, r) {
    const H = havuz(), yasak = H.resimMetinleri[dogru.image] || new Set();
    const uygun = o => o.id !== dogru.id && o.ch !== dogru.ch && o.image !== dogru.image && norm(o.metin) !== norm(dogru.metin) && !yasak.has(norm(o.metin));
    const adaylar = karistir(H.ogeler.filter(uygun), r);
    const puan = o => { const u = Math.abs(o.ch - dogru.ch); return (uzunluk(o.metin) === uzunluk(dogru.metin) ? 0 : 3) + (u <= 8 ? 0 : u <= 20 ? 1 : 2); };
    adaylar.sort((a, b) => puan(a) - puan(b));
    const secilen = [], yazilar = new Set([norm(dogru.metin)]), resimler = new Set([dogru.image]);
    for (const o of adaylar) {
      if (yazilar.has(norm(o.metin))) continue;
      if (gorselli && resimler.has(o.image)) continue;
      if ((H.resimMetinleri[o.image] || new Set()).has(norm(dogru.metin))) continue;
      yazilar.add(norm(o.metin)); resimler.add(o.image); secilen.push(o.id);
      if (secilen.length === adet) break;
    }
    return secilen;
  }

  const setOnbellek = {};
  window.seviyeSorulari = function (uid) {
    const anahtar = (uid || 'misafir') + ':' + AYAR.SURUM;
    if (setOnbellek[anahtar]) return setOnbellek[anahtar];
    const r = tohum(anahtar), H = havuz();
    // Bölüm bölüm öğeler
    const bolumler = {};
    H.ogeler.forEach(o => { (bolumler[o.ch] = bolumler[o.ch] || []).push(o); });
    const nler = Object.keys(bolumler).map(Number);
    // Her bölümden 1; kalan sayı kadar bölümden 1 tane daha (karışık seçilir)
    const ikiKez = new Set(karistir(nler.filter(n => bolumler[n].length > 1), r).slice(0, Math.max(0, AYAR.KELIME - nler.length)));
    const secilen = [];
    nler.sort((a, b) => a - b).forEach(n => {
      const liste = karistir(bolumler[n], r), al = [];
      for (const o of liste) {
        if (al.length >= (ikiKez.has(n) ? 2 : 1)) break;
        if (al.some(x => x.image === o.image)) continue;
        al.push(o);
      }
      secilen.push(...al);
    });
    const sorular = secilen.slice(0, AYAR.KELIME).map(o => {
      const x = r();
      const tip = x < 0.45 ? 'resim-yazi' : x < 0.75 ? 'dinle-resim' : 'yazi-resim';
      const gorselli = tip !== 'resim-yazi';
      celdiriciler(o, 3, gorselli, r); // soru setini korumak için (bkz. celdiricilerYeni)
      return { tur: 'kelime', tip, id: o.id, ch: o.ch, siklar: [o.id].concat(celdiricilerYeni(o, 3, gorselli, tohum(anahtar + ':' + o.id))) };
    });
    // Paragraflar: yarısı yalnız dinleme, yarısı okuma (yetmezse diğerinden)
    const dinle = karistir(H.paragraflar.filter(p => p.tur === 'dinle'), r);
    const okuma = karistir(H.paragraflar.filter(p => p.tur === 'oku'), r);
    const yari = Math.ceil(AYAR.PARAGRAF / 2);
    let ps = dinle.slice(0, yari).concat(okuma.slice(0, AYAR.PARAGRAF - Math.min(yari, dinle.length)));
    if (ps.length < AYAR.PARAGRAF) ps = ps.concat(dinle.slice(yari).slice(0, AYAR.PARAGRAF - ps.length));
    ps.sort((a, b) => a.ch - b.ch);
    ps.forEach(p => sorular.push({ tur: 'paragraf', id: p.id, ch: p.ch, soruNo: Math.floor(r() * p.sorular.length) }));
    return (setOnbellek[anahtar] = sorular);
  };
  function paragrafBul(id) { return havuz().paragraflar.find(p => p.id === id); }

  // Sorunun doğru cevabının yazısı ve görseli (inceleme ekranı için)
  function soruBilgisi(q) {
    if (q.tur === 'paragraf') {
      const p = paragrafBul(q.id), s = p && p.sorular[q.soruNo];
      return p && s ? { metin: s.siklar[s.dogru], soru: s.soru, image: p.gorsel, paragraf: p } : null;
    }
    const o = havuz().byId[q.id];
    return o ? { metin: o.metin, image: o.image } : null;
  }

  // ---------- Kayıt ----------
  function uidAl() { const u = kullanici(); return (u && u.id) || 'misafir'; }
  function depoOku(ad) {
    try { return JSON.parse(localStorage.getItem('lv_seviye_' + ad + '_' + uidAl()) || 'null'); } catch (e) { return null; }
  }
  function depoYaz(ad, v) {
    try {
      if (v === null) localStorage.removeItem('lv_seviye_' + ad + '_' + uidAl());
      else localStorage.setItem('lv_seviye_' + ad + '_' + uidAl(), JSON.stringify(v));
    } catch (e) {}
  }
  let sunucuOzet = {}, sunucuUid = null;
  async function sunucudanYukle() {
    const uid = uidAl();
    if (sunucuUid === uid || !window.supabase || !window.supabase.auth) return false;
    sunucuUid = uid;
    try {
      const { data } = await window.supabase.auth.getSession();
      const meta = (data && data.session && data.session.user && data.session.user.user_metadata) || {};
      sunucuOzet = (meta.seviye_testi && typeof meta.seviye_testi === 'object') ? meta.seviye_testi : {};
      return Object.keys(sunucuOzet).length > 0;
    } catch (e) { return false; }
  }
  // { "0": { p, dogru, toplam, d, s: '1010...', c?: [...] }, "35": ... }
  window.seviyeSonuclari = function () {
    const yerel = depoOku('sonuc') || {};
    const tum = {};
    Object.entries(sunucuUid === uidAl() ? sunucuOzet : {}).forEach(([k, v]) => { if (v && typeof v.p === 'number') tum[k] = v; });
    Object.entries(yerel).forEach(([k, v]) => { if (v && typeof v.p === 'number') tum[k] = v; });
    return tum;
  };
  async function sonucKaydet(olcum, sonuc) {
    const yerel = depoOku('sonuc') || {};
    yerel[olcum] = sonuc;
    depoYaz('sonuc', yerel);
    const ozet = {};
    Object.entries(window.seviyeSonuclari()).forEach(([k, v]) => { ozet[k] = { p: v.p, dogru: v.dogru, toplam: v.toplam, d: v.d, s: v.s }; });
    sunucuOzet = ozet; sunucuUid = uidAl();
    try { if (window.supabase && window.supabase.auth) await window.supabase.auth.updateUser({ data: { seviye_testi: ozet } }); } catch (e) {}
    // Raporlanabilir kayıt: supabase/seviye_testi.sql (her ölçüm bir satır, Table Editor'da seviye_testi_rapor).
    // Kullanıcı sadece kendi satırını ekleyebilir (RLS); puanı veritabanı hesaplar.
    try {
      const u = kullanici();
      if (u && u.id && window.supabase && window.supabase.from) {
        const { error } = await window.supabase.from('seviye_testi_sonuclari').insert({
          user_id: u.id, dil: 'en', olcum: Number(olcum), dogru: sonuc.dogru, toplam: sonuc.toplam,
          en_uzun_seri: sonuc.enIyi || 0, bolum_ozet: etapOzeti(sonuc.s), sorular: sonuc.s, cevaplar: sonuc.c || []
        });
        if (error) console.warn('seviye_testi_sonuclari:', error.message || error);
      }
    } catch (e) { console.warn('seviye_testi_sonuclari:', e); }
  }
  // Bölüm grubu başına doğru / toplam (sonuç ekranı ve rapor için)
  function etapOzeti(bitler) {
    const sorular = window.seviyeSorulari(uidAl());
    return ETAPLAR.concat([null]).map((_, e) => {
      const idx = sorular.map((q, i) => i).filter(i => etapNo(sorular[i]) === e);
      return { ad: etapAdi(e), d: idx.filter(i => bitler[i] === '1').length, t: idx.length };
    });
  }

  // Sıradaki ölçüm: ulaşılan en yüksek ölçüm noktası henüz yapılmadıysa o (yoksa null)
  window.seviyeSiradaki = function (user) {
    user = user || kullanici();
    if (!user) return null;
    const biten = window.dilinBitenBolumleri ? window.dilinBitenBolumleri(user, 'en') : (user.completedChapters || []);
    const ulasilan = AYAR.OLCUMLER.filter(m => m === 0 || biten.includes(m));
    const en = Math.max.apply(null, ulasilan);
    return window.seviyeSonuclari()[en] ? null : en;
  };

  function seviyeAdi(p) {
    if (p >= 80) return { ikon: '👑', ad: 'Çok iyi' };
    if (p >= 60) return { ikon: '🚀', ad: 'İyi' };
    if (p >= 40) return { ikon: '🌳', ad: 'Gelişiyor' };
    if (p >= 20) return { ikon: '🌿', ad: 'Temel' };
    return { ikon: '🌱', ad: 'Yeni başlıyor' };
  }
  function etapNo(q) {
    if (q.tur === 'paragraf') return ETAPLAR.length;
    return ETAPLAR.findIndex(([a, b]) => q.ch >= a && q.ch <= b);
  }
  function etapAdi(i) {
    return i >= ETAPLAR.length ? 'Paragraflar' : 'Bölüm ' + ETAPLAR[i][0] + '-' + ETAPLAR[i][1];
  }

  // ---------- Ekran ----------
  let A = null;          // aktif test
  let kilit = false;     // cevap verildi, sonraki soru bekleniyor
  let zamanlayici = null;

  function kok() { return $('seviye-kok'); }
  function ekranAc() {
    if (window.stopSpeech) window.stopSpeech();
    if (window.showHeader) window.showHeader();
    if (window.hideProgressUI) window.hideProgressUI();
    window.showScreen('seviye');
    window.show($('btn-back'));
    const s = $('screen-seviye');
    if (s) s.scrollTop = 0;
  }
  function temizle() { clearTimeout(zamanlayici); kilit = false; }

  // 1) Giriş
  window.seviyeGiris = function (olcum) {
    if (olcum === undefined || olcum === null) olcum = window.seviyeSiradaki();
    if (olcum === null || olcum === undefined) return window.seviyeKarne();
    temizle();
    const sonuclar = window.seviyeSonuclari();
    const onceki = AYAR.OLCUMLER.filter(m => m < olcum && sonuclar[m]).pop();
    const devam = depoOku('devam');
    const devamVar = devam && devam.olcum === olcum && devam.i > 0;
    const toplam = window.seviyeSorulari(uidAl()).length;
    // Daha önce hiç ölçüm yapmamış (kayıtlı eski) kullanıcı: ilk ölçüm, hangi bölümde olursa olsun
    const ilk = onceki === undefined;
    const sonrakiler = AYAR.OLCUMLER.filter(m => m > olcum);
    const baslik = ilk ? 'Seviyeni ölçelim! 🎯' : olcum + '. bölümü bitirdin! 🎉';
    const alt = ilk
      ? 'Programda neler öğreneceğini gör, şu an ne kadar bildiğini ölç.' + (sonrakiler.length ? ' ' + sonrakiler.join(', ').replace(/, (\d+)$/, ' ve $1') + '. bölümleri bitirince aynı testi tekrar çözüp ne kadar ilerlediğini göreceksin.' : '')
      : 'Aynı testi tekrar çözme zamanı. Bakalım ' + OLCUM_AD[onceki].toLowerCase() + ' ölçümünden bu yana ne kadar ilerledin!';
    kok().innerHTML = `
      <div class="sv-kart sv-giris">
        <div class="sv-buyuk-ikon">${ilk ? '🧭' : '📈'}</div>
        <h2 class="sv-baslik">${baslik}</h2>
        <p class="sv-alt">${alt}</p>
        ${onceki !== undefined ? `<div class="sv-onceki">Önceki puanın (${OLCUM_AD[onceki]}): <b>${sonuclar[onceki].p}</b> / 100</div>` : ''}
        <ul class="sv-liste">
          <li>🖼️ <b>${AYAR.KELIME} kelime ve ifade</b>: 91 bölümün hepsinden</li>
          <li>📖 <b>${AYAR.PARAGRAF} paragraf</b>: dinle ya da oku, soruyu cevapla</li>
          <li>🤷 Bilmiyorsan tahmin etme, <b>Bilmiyorum</b> ya da <b>Emin değilim</b>'i seç. İkisi de yanlış sayılır ama gerçek seviyeni gösterir.</li>
          <li>💾 Ara verebilirsin, kaldığın yerden devam edersin.</li>
        </ul>
        <button id="sv-basla" class="btn btn-primary btn-full sv-nabiz">${devamVar ? `Devam et ▶️ (${devam.i}/${toplam})` : 'Başla 🚀'}</button>
        ${devamVar ? '<button id="sv-bastan" class="btn btn-secondary btn-full">Baştan başla</button>' : ''}
        <p class="sv-not">🔒 Bölümlere devam etmek için önce bu ölçümü bitir.</p>
      </div>`;
    $('sv-basla').onclick = () => baslat(olcum, devamVar ? devam : null);
    if (devamVar) $('sv-bastan').onclick = () => { depoYaz('devam', null); baslat(olcum, null); };
    ekranAc();
  };

  function anaSayfa() {
    temizle();
    if (window.stopSpeech) window.stopSpeech();
    A = null;
    const u = kullanici();
    if (u && window.renderHome) window.renderHome(u, window.gameState, window.startChapter);
  }

  function baslat(olcum, devam) {
    const sorular = window.seviyeSorulari(uidAl());
    A = devam
      ? { olcum, sorular, i: devam.i, cevaplar: devam.cevaplar || [], kombo: devam.kombo || 0, enIyi: devam.enIyi || 0, etapGosterildi: typeof devam.etapGosterildi === 'number' ? devam.etapGosterildi : -1 }
      : { olcum, sorular, i: 0, cevaplar: [], kombo: 0, enIyi: 0, etapGosterildi: -1 };
    ekranAc();
    sesleriHazirla(A.i);
    sonrakiAdim();
  }
  function devamKaydet() {
    if (!A) return;
    depoYaz('devam', { olcum: A.olcum, i: A.i, cevaplar: A.cevaplar, kombo: A.kombo, enIyi: A.enIyi, etapGosterildi: A.etapGosterildi });
  }

  // Etap geçişi ya da sonraki soru
  function sonrakiAdim() {
    temizle();
    if (!A) return;
    if (A.i >= A.sorular.length) return bitir();
    const e = etapNo(A.sorular[A.i]);
    if (e !== A.etapGosterildi) {
      A.etapGosterildi = e;
      if (A.i > 0 && e > 0) return etapEkrani(e);
    }
    soruGoster();
  }

  function etapEkrani(e) {
    const onceki = A.sorular.map((q, i) => ({ q, c: A.cevaplar[i] })).filter(x => x.c && etapNo(x.q) === e - 1);
    const d = onceki.filter(x => x.c.d).length;
    const yorum = !onceki.length ? '' : d / onceki.length >= 0.8 ? 'Süpersin! 🔥' : d / onceki.length >= 0.5 ? 'Güzel gidiyor! 💪' : 'Devam, her soru yeni bir şey gösteriyor! 🌱';
    kok().innerHTML = `
      <div class="sv-kart sv-etap">
        <div class="sv-buyuk-ikon">${e >= ETAPLAR.length ? '📖' : '🏁'}</div>
        <h2 class="sv-baslik">${etapAdi(e - 1)} bitti!</h2>
        ${onceki.length ? `<div class="sv-etap-skor">${d} / ${onceki.length} doğru</div><p class="sv-alt">${yorum}</p>` : ''}
        <p class="sv-alt">Sıradaki: <b>${etapAdi(e)}</b>${e >= ETAPLAR.length ? '. Paragrafı dinle ya da oku, sonra soruyu cevapla.' : ''}</p>
        <div class="sv-yildizlar">${ETAPLAR.concat([null]).map((_, i) => `<span class="${i < e ? 'dolu' : ''}">${i < e ? '⭐' : '☆'}</span>`).join('')}</div>
        <button id="sv-etap-devam" class="btn btn-primary btn-full">Devam ▶️</button>
      </div>`;
    if (e - 1 >= 0) ses('complete');
    $('sv-etap-devam').onclick = soruGoster;
    devamKaydet();
  }

  function ustBar() {
    const toplam = A.sorular.length, d = A.cevaplar.filter(c => c && c.d).length;
    const yuzde = Math.round((A.i / toplam) * 100);
    return `
      <div class="sv-ust">
        <button id="sv-cik" class="sv-cik" aria-label="Çık">✕</button>
        <div class="sv-ilerleme"><div class="sv-ilerleme-dolu" style="width:${yuzde}%"></div></div>
        <div class="sv-sayac">${A.i + 1}/${toplam}</div>
      </div>
      <div class="sv-ust2">
        <span class="sv-etap-ad">${etapAdi(etapNo(A.sorular[A.i]))}</span>
        <span class="sv-rozet">✅ <b id="sv-dogru">${d}</b></span>
        <span class="sv-rozet sv-kombo ${A.kombo >= 3 ? 'atesli' : ''}">🔥 <b id="sv-kombo">${A.kombo}</b></span>
      </div>`;
  }
  // "Bilmiyorum" / "Emin değilim" diğer şıklarla aynı boyda, aynı listede (Berker 2026-12-09)
  const ozelYazi = `
      <button class="sv-sik sv-bilmiyorum" data-ozel="bilmiyorum">🤷 Bilmiyorum</button>
      <button class="sv-sik sv-bilmiyorum" data-ozel="emin">🤔 Emin değilim</button>`;
  const ozelKare = `
      <button class="sv-sik sv-resim-sik sv-bilmiyorum sv-ozel-kare" data-ozel="bilmiyorum"><span class="sv-ozel-ikon">🤷</span><span>Bilmiyorum</span></button>
      <button class="sv-sik sv-resim-sik sv-bilmiyorum sv-ozel-kare" data-ozel="emin"><span class="sv-ozel-ikon">🤔</span><span>Emin değilim</span></button>`;

  // Sıradaki birkaç sorunun okunacak kayıtlarını önceden indir (ses beklemeden çalsın)
  function sesleriHazirla(bas) {
    if (!A || !window.sesOnYukle || !window.CHAPTER_DATA) return;
    const items = {}, H = havuz();
    A.sorular.slice(bas, bas + 6).forEach((q, j) => {
      if (q.tur === 'paragraf') {
        const p = paragrafBul(q.id);
        if (p) p.cumleler.forEach((c, ci) => { items['p' + j + '_' + ci] = { word: c }; });
      } else if (q.tip !== 'resim-yazi') {
        const o = H.byId[q.id];
        if (o) items['k' + j] = { word: o.metin };
      }
    });
    window.CHAPTER_DATA.__seviyeOnYukleme = { wordPrompts: [], items };
    try { window.sesOnYukle('__seviyeOnYukleme'); } catch (e) {}
  }

  function soruGoster() {
    temizle();
    if (!A) return;
    if (window.stopSpeech) window.stopSpeech();
    const q = A.sorular[A.i];
    if (q.tur === 'paragraf') return paragrafGoster(q);
    const H = havuz(), o = H.byId[q.id];
    const siklar = karistir(q.siklar.map(id => H.byId[id]).filter(Boolean));
    if (!o || siklar.length < 2) { A.cevaplar[A.i] = null; A.i++; return sonrakiAdim(); } // içerik değişmişse atla
    let govde = '';
    if (q.tip === 'resim-yazi') {
      govde = `
        <p class="sv-soru">Resimdeki hangisi?</p>
        <div class="sv-resim-kutu"><img src="${esc(o.image)}" alt=""></div>
        <div class="sv-yazi-siklar">${siklar.map(s => `<button class="sv-sik" data-id="${esc(s.id)}">${esc(s.metin)}</button>`).join('')}${ozelYazi}</div>`;
    } else {
      const ust = q.tip === 'dinle-resim'
        ? `<p class="sv-soru">Dinle ve doğru resmi seç</p><button id="sv-dinle" class="sv-dinle-buyuk">🔊</button>`
        : `<p class="sv-soru">Hangi resim?</p><div class="sv-hedef-yazi">“${esc(o.metin)}” <button id="sv-dinle" class="sv-dinle-kucuk">🔊</button></div>`;
      govde = ust + `<div class="sv-resim-siklar">${siklar.map(s => `<button class="sv-sik sv-resim-sik" data-id="${esc(s.id)}"><img src="${esc(s.image)}" alt=""></button>`).join('')}${ozelKare}</div>`;
    }
    kok().innerHTML = ustBar() + `<div class="sv-soru-alan sv-giris-anim">${govde}</div>`;
    const dinleBtn = $('sv-dinle');
    if (dinleBtn) dinleBtn.onclick = () => oku(o.metin);
    // Hoparlörü olan sorular (dinle-resim, yazi-resim) açılınca okunur; resim-yazi okunmaz (cevabı söyler)
    if (q.tip !== 'resim-yazi') setTimeout(() => { if (A && A.sorular[A.i] === q) oku(o.metin); }, 150);
    sesleriHazirla(A.i + 1);
    baglaCik();
    kok().querySelectorAll('.sv-sik').forEach(b => {
      b.onclick = () => cevapla(b, b.dataset.id || b.dataset.ozel, q, o.id, o.metin);
    });
    devamKaydet();
  }

  function paragrafGoster(q) {
    const p = paragrafBul(q.id);
    const s = p && p.sorular[q.soruNo];
    if (!p || !s) { A.cevaplar[A.i] = null; A.i++; return sonrakiAdim(); }
    const gizli = p.tur === 'dinle';
    const siklar = karistir(s.siklar.map((m, i) => ({ id: String(i), metin: m })));
    kok().innerHTML = ustBar() + `
      <div class="sv-soru-alan sv-giris-anim">
        <div class="sv-paragraf">
          <img class="sv-paragraf-gorsel" src="${esc(p.gorsel)}" alt="">
          <div class="sv-paragraf-metin">${gizli ? '<div class="sv-dinle-notu">🎧 Metin ekranda yok, dikkatle dinle!</div>' : p.cumleler.map(c => `<span class="sv-cumle">${esc(c)} </span>`).join('')}</div>
          <button id="sv-dinle" class="sv-dinle-kucuk sv-paragraf-dinle">🔊 ${gizli ? 'Tekrar dinle' : 'Dinle'}</button>
        </div>
        <p class="sv-soru">${esc(s.soru)}</p>
        <div class="sv-yazi-siklar">${siklar.map(x => `<button class="sv-sik" data-id="${x.id}">${esc(x.metin)}</button>`).join('')}${ozelYazi}</div>
      </div>`;
    const no = ++paragrafOkumaNo;
    const okuHepsi = () => {
      const n = ++paragrafOkumaNo;
      let i = 0;
      const sonraki = () => {
        if (n !== paragrafOkumaNo || !A || i >= p.cumleler.length) return;
        oku(p.cumleler[i++], 'female');
        if (window.okumaBitince) window.okumaBitince(sonraki, 450, 15000); else setTimeout(sonraki, 2500);
      };
      sonraki();
    };
    $('sv-dinle').onclick = okuHepsi;
    sesleriHazirla(A.i + 1);
    if (no === paragrafOkumaNo) setTimeout(okuHepsi, 300);
    baglaCik();
    kok().querySelectorAll('.sv-sik').forEach(b => {
      b.onclick = () => { paragrafOkumaNo++; cevapla(b, b.dataset.id || b.dataset.ozel, q, String(s.dogru), s.siklar[s.dogru]); };
    });
    devamKaydet();
  }
  let paragrafOkumaNo = 0;

  function cevapla(btn, secim, q, dogruId, dogruMetin) {
    if (kilit || !A) return;
    kilit = true;
    const ozel = secim === 'bilmiyorum' || secim === 'emin';
    const dogru = !ozel && secim === dogruId;
    const secilenMetin = ozel ? (secim === 'bilmiyorum' ? 'Bilmiyorum' : 'Emin değilim') : (btn.textContent.trim() || (havuz().byId[secim] || {}).metin || '');
    A.cevaplar[A.i] = { d: dogru, c: q.tur === 'kelime' && !ozel && q.tip !== 'resim-yazi' ? ((havuz().byId[secim] || {}).metin || '') : secilenMetin };
    kok().querySelectorAll('.sv-sik').forEach(b => {
      b.disabled = true;
      if ((b.dataset.id || '') === dogruId) b.classList.add('dogru');
    });
    if (dogru) {
      A.kombo++; A.enIyi = Math.max(A.enIyi, A.kombo);
      ses('correct');
      ucanYazi(btn, A.kombo >= 3 ? '🔥 ' + A.kombo + ' seri!' : '+1');
    } else {
      A.kombo = 0;
      if (ozel) btn.classList.add('secildi'); else { btn.classList.add('yanlis'); ses('wrong'); }
      const not = document.createElement('div');
      not.className = 'sv-dogrusu';
      not.textContent = 'Doğrusu: ' + dogruMetin;
      const alan = kok().querySelector('.sv-soru-alan');
      if (alan) alan.appendChild(not);
    }
    const dEl = $('sv-dogru'), kEl = $('sv-kombo');
    if (dEl) dEl.textContent = A.cevaplar.filter(c => c && c.d).length;
    if (kEl) { kEl.textContent = A.kombo; kEl.parentElement.classList.toggle('atesli', A.kombo >= 3); }
    A.i++;
    devamKaydet();
    const erken = !dogru && erkenBitmeli();
    const gec = () => { kilit = false; if (erken && A) return erkenBitir(); sonrakiAdim(); };
    if (dogru) { zamanlayici = setTimeout(gec, 800); return; }
    // Yanlışta doğru cevap okunur (öğrenme anı), sonra geçilir
    if (q.tur === 'kelime') oku(dogruMetin);
    zamanlayici = setTimeout(() => {
      if (window.okumaBitince) window.okumaBitince(gec, 300, 3000); else gec();
    }, 1400);
  }

  // Erken bitiş (Berker 2026-12-09): art arda 5 yanlış, son 8'de 7 yanlış ya da son 12'de 10 yanlış
  // ("Bilmiyorum" / "Emin değilim" de yanlış) olursa test biter; kalan sorular yanlış sayılır ve öyle kaydedilir.
  const ERKEN = [[5, 5], [8, 7], [12, 10]];
  function erkenBitmeli() {
    const son = A.cevaplar.slice(0, A.i).filter(Boolean);
    return ERKEN.some(([n, y]) => son.length >= n && son.slice(-n).filter(c => !c.d).length >= y);
  }
  function erkenBitir() {
    temizle();
    A.erken = A.i;
    for (let i = A.i; i < A.sorular.length; i++) A.cevaplar[i] = { d: false, c: 'Sorulmadı (test erken bitti)' };
    A.i = A.sorular.length;
    bitir();
  }

  function ucanYazi(el, metin) {
    const r = el.getBoundingClientRect();
    const d = document.createElement('div');
    d.className = 'sv-ucan';
    d.textContent = metin;
    d.style.left = (r.left + r.width / 2) + 'px';
    d.style.top = (r.top) + 'px';
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 1000);
  }

  function baglaCik() {
    const b = $('sv-cik');
    if (b) b.onclick = cikisPenceresi;
  }
  function cikisPenceresi() {
    if (!A) return;
    const kalan = A.sorular.length - A.i;
    const p = document.createElement('div');
    p.className = 'sv-perde';
    p.innerHTML = `
      <div class="sv-pencere">
        <h3>Ara vermek mi istiyorsun?</h3>
        <p>Cevapların kaydedildi, sonra ${A.i + 1}. sorudan devam edersin. Test bitmeden bölümlere geçilemez.</p>
        <button class="btn btn-primary btn-full" data-k="kal">Devam et ▶️</button>
        <button class="btn btn-secondary btn-full" data-k="cik">Ara ver 💾</button>
        <button class="sv-link" data-k="bitir">Kalan ${kalan} soruyu "Bilmiyorum" say ve testi bitir</button>
      </div>`;
    document.body.appendChild(p);
    p.addEventListener('click', e => {
      const k = e.target && e.target.dataset && e.target.dataset.k;
      if (!k && e.target !== p) return;
      p.remove();
      if (k === 'cik') { devamKaydet(); const m = A.olcum; temizle(); A = null; window.seviyeGiris(m); }
      else if (k === 'bitir') {
        temizle();
        for (let i = A.i; i < A.sorular.length; i++) A.cevaplar[i] = { d: false, c: 'Bilmiyorum' };
        A.i = A.sorular.length;
        bitir();
      }
    });
  }

  // ---------- Sonuç ----------
  async function bitir() {
    temizle();
    if (window.stopSpeech) window.stopSpeech();
    const toplam = A.sorular.length;
    const dogru = A.cevaplar.filter(c => c && c.d).length;
    const sonuc = {
      p: Math.round((dogru / toplam) * 100), dogru, toplam, d: new Date().toISOString(),
      s: A.sorular.map((q, i) => (A.cevaplar[i] && A.cevaplar[i].d ? '1' : '0')).join(''),
      c: A.sorular.map((q, i) => (A.cevaplar[i] ? A.cevaplar[i].c : '')),
      enIyi: A.enIyi
    };
    if (typeof A.erken === 'number') sonuc.erken = A.erken;
    const olcum = A.olcum;
    depoYaz('devam', null);
    A = null;
    await sonucKaydet(olcum, sonuc);
    sonucEkrani(olcum);
  }

  function karsilastirmaHTML(sonuclar, vurgu) {
    const olcumler = AYAR.OLCUMLER.filter(m => sonuclar[m]);
    return `<div class="sv-karsilastirma">${olcumler.map(m => `
      <div class="sv-cubuk-satir ${m === vurgu ? 'vurgu' : ''}">
        <span class="sv-cubuk-ad">${OLCUM_AD[m]}</span>
        <div class="sv-cubuk"><div class="sv-cubuk-dolu" style="width:${Math.max(3, sonuclar[m].p)}%"></div></div>
        <b class="sv-cubuk-p">${sonuclar[m].p}</b>
      </div>`).join('')}
      ${AYAR.OLCUMLER.filter(m => !sonuclar[m]).map(m => `
      <div class="sv-cubuk-satir bos"><span class="sv-cubuk-ad">${OLCUM_AD[m]}</span><div class="sv-cubuk"></div><span class="sv-cubuk-p">🔒</span></div>`).join('')}
    </div>`;
  }

  function sonucEkrani(olcum) {
    const sonuclar = window.seviyeSonuclari(), s = sonuclar[olcum];
    if (!s) return window.seviyeKarne();
    const sorular = window.seviyeSorulari(uidAl());
    const onceki = AYAR.OLCUMLER.filter(m => m < olcum && sonuclar[m]).pop();
    const fark = onceki !== undefined ? s.p - sonuclar[onceki].p : null;
    const yeniOgrenilen = onceki !== undefined && sonuclar[onceki].s
      ? sorular.filter((q, i) => s.s[i] === '1' && sonuclar[onceki].s[i] === '0').length : 0;
    const sv = seviyeAdi(s.p);
    const etapSkor = etapOzeti(s.s);
    const yanlis = sorular.filter((q, i) => s.s[i] !== '1').length;
    kok().innerHTML = `
      <div class="sv-kart sv-sonuc">
        <div class="sv-konfeti" aria-hidden="true">${'🎉⭐✨🎊'.repeat(4)}</div>
        <p class="sv-ust-yazi">${OLCUM_AD[olcum]} ölçümü</p>
        <div class="sv-puan-halka"><span id="sv-puan-sayi">0</span><small>/100</small></div>
        <div class="sv-seviye-rozet">${sv.ikon} ${sv.ad}</div>
        <p class="sv-alt">${s.dogru} / ${s.toplam} doğru${s.enIyi ? ` · En uzun seri: 🔥 ${s.enIyi}` : ''}</p>
        ${fark !== null ? `<div class="sv-fark ${fark >= 0 ? 'arti' : 'eksi'}">${fark > 0 ? `🚀 ${OLCUM_AD[onceki]} ölçümünden bu yana <b>+${fark} puan</b>!` : fark === 0 ? 'Puanın aynı kaldı, devam! 💪' : `${fark} puan. Yapamadıklarına bir göz at, tekrar edelim! 💪`}</div>` : ''}
        ${typeof s.erken === 'number' ? `<div class="sv-erken">🎯 Seviyeni belirledik! ${s.erken}. sorudan sonrası henüz senin için erken, kalan ${s.toplam - s.erken} soru yanlış sayıldı. Bölümleri bitirdikçe sonraki ölçümde daha ileri gideceksin.</div>` : ''}
        ${yeniOgrenilen ? `<div class="sv-yeni">✨ Önceki ölçümde bilemeyip bu sefer bildiğin: <b>${yeniOgrenilen}</b> soru</div>` : ''}
        <h4 class="sv-ara-baslik">Öncesi / sonrası</h4>
        ${karsilastirmaHTML(sonuclar, olcum)}
        <h4 class="sv-ara-baslik">Bölüm bölüm</h4>
        <div class="sv-etaplar">${etapSkor.map(e => `
          <div class="sv-cubuk-satir"><span class="sv-cubuk-ad">${e.ad}</span>
            <div class="sv-cubuk"><div class="sv-cubuk-dolu ${e.t && e.d / e.t >= 0.6 ? 'iyi' : ''}" style="width:${e.t ? Math.max(3, Math.round(e.d / e.t * 100)) : 0}%"></div></div>
            <b class="sv-cubuk-p">${e.d}/${e.t}</b></div>`).join('')}</div>
        <button id="sv-yanlislar" class="btn btn-primary btn-full">Yapamadıklarımı gör (${yanlis}) 🔍</button>
        <button id="sv-dogrular" class="btn btn-secondary btn-full">Bildiklerim (${s.dogru}) ✅</button>
        <button id="sv-ana" class="sv-link">Ana sayfaya dön 🏠</button>
      </div>`;
    ekranAc();
    if (s.p >= 50) ses('complete');
    // Puan sayarak artar
    const el = $('sv-puan-sayi');
    let x = 0;
    const adim = Math.max(1, Math.round(s.p / 30));
    const t = setInterval(() => { x = Math.min(s.p, x + adim); if (el) el.textContent = x; if (x >= s.p) clearInterval(t); }, 30);
    $('sv-yanlislar').onclick = () => inceleme(olcum, 'yanlis');
    $('sv-dogrular').onclick = () => inceleme(olcum, 'dogru');
    $('sv-ana').onclick = anaSayfa;
  }

  // ---------- İnceleme: yapamadıklarım / bildiklerim / yeni öğrendiklerim ----------
  function inceleme(olcum, sekme) {
    const sonuclar = window.seviyeSonuclari(), s = sonuclar[olcum];
    if (!s) return window.seviyeKarne();
    const sorular = window.seviyeSorulari(uidAl());
    const onceki = AYAR.OLCUMLER.filter(m => m < olcum && sonuclar[m]).pop();
    const oncekiS = onceki !== undefined ? sonuclar[onceki].s : null;
    const filtre = {
      yanlis: i => s.s[i] !== '1',
      dogru: i => s.s[i] === '1',
      yeni: i => s.s[i] === '1' && oncekiS && oncekiS[i] === '0'
    };
    const liste = sorular.map((q, i) => ({ q, i })).filter(x => filtre[sekme](x.i));
    const user = kullanici();
    const biten = user && window.dilinBitenBolumleri ? window.dilinBitenBolumleri(user, 'en') : [];
    const acikMi = n => n === 1 || biten.includes(n - 1) || biten.includes(n) || (window.adminMi && window.adminMi(user));
    // Bölüme göre grupla
    const gruplar = {};
    liste.forEach(x => { (gruplar[x.q.ch] = gruplar[x.q.ch] || []).push(x); });
    const sekmeBtn = (k, ad, n) => `<button class="sv-sekme ${k === sekme ? 'aktif' : ''}" data-s="${k}">${ad} (${n})</button>`;
    const sayi = k => sorular.filter((q, i) => filtre[k](i)).length;
    kok().innerHTML = `
      <div class="sv-inceleme">
        <div class="sv-sekmeler">
          ${sekmeBtn('yanlis', 'Yapamadıklarım', sayi('yanlis'))}
          ${sekmeBtn('dogru', 'Bildiklerim', sayi('dogru'))}
          ${oncekiS ? sekmeBtn('yeni', 'Yeni öğrendiklerim', sayi('yeni')) : ''}
        </div>
        <p class="sv-alt">${sekme === 'yanlis' ? 'Bunlar ileriki bölümlerde seni bekliyor. Dokun, dinle. Sonraki ölçümde bilince puanın artacak! 💪' : sekme === 'yeni' ? 'Önceki ölçümde bilemediğin, bu sefer bildiklerin ✨' : 'Bunları biliyorsun 👏'}</p>
        ${liste.length ? '' : '<div class="sv-bos">Burada henüz bir şey yok.</div>'}
        ${Object.keys(gruplar).map(Number).sort((a, b) => a - b).map(n => `
          <div class="sv-grup">
            <div class="sv-grup-baslik"><span>📍 Bölüm ${n} · ${esc(bolumAdi(n))}</span>
              ${acikMi(n) && window.startChapter ? `<button class="sv-bolume-git" data-ch="${n}">Bölüme git ▶</button>` : '<span class="sv-kilit">🔒</span>'}</div>
            ${gruplar[n].map(({ q, i }) => {
              const b = soruBilgisi(q);
              if (!b) return '';
              const cevap = s.c && s.c[i];
              return `<div class="sv-satir" data-oku="${esc(b.metin)}">
                <img src="${esc(b.image)}" alt="">
                <div class="sv-satir-yazi">
                  ${b.soru ? `<div class="sv-satir-soru">📖 ${esc(b.soru)}</div>` : ''}
                  <div class="sv-satir-dogru">🔊 ${esc(b.metin)}</div>
                  ${s.s[i] !== '1' && cevap ? `<div class="sv-satir-senin">Senin cevabın: ${esc(cevap)}</div>` : ''}
                </div>
              </div>`;
            }).join('')}
          </div>`).join('')}
        <button id="sv-geri-sonuc" class="btn btn-secondary btn-full">Sonuca dön</button>
        <button id="sv-ana" class="sv-link">Ana sayfaya dön 🏠</button>
      </div>`;
    ekranAc();
    kok().querySelectorAll('.sv-sekme').forEach(b => { b.onclick = () => inceleme(olcum, b.dataset.s); });
    kok().querySelectorAll('.sv-satir').forEach(b => {
      b.onclick = () => {
        const m = b.dataset.oku;
        oku(m, kelimeSayisi(m) > 3 ? 'female' : undefined);
        b.classList.add('caliyor'); setTimeout(() => b.classList.remove('caliyor'), 900);
      };
    });
    kok().querySelectorAll('.sv-bolume-git').forEach(b => {
      b.onclick = (e) => { e.stopPropagation(); A = null; window.startChapter(Number(b.dataset.ch)); };
    });
    $('sv-geri-sonuc').onclick = () => sonucEkrani(olcum);
    $('sv-ana').onclick = anaSayfa;
  }

  // ---------- Karne (ana sayfadaki karttan) ----------
  window.seviyeKarne = function () {
    temizle();
    const sonuclar = window.seviyeSonuclari();
    const yapilan = AYAR.OLCUMLER.filter(m => sonuclar[m]);
    const son = yapilan[yapilan.length - 1];
    const sira = window.seviyeSiradaki();
    if (son === undefined) return window.seviyeGiris(sira === null ? 0 : sira);
    const sonraki = AYAR.OLCUMLER.find(m => m > son);
    kok().innerHTML = `
      <div class="sv-kart">
        <div class="sv-buyuk-ikon">📊</div>
        <h2 class="sv-baslik">Seviye Karnem</h2>
        ${karsilastirmaHTML(sonuclar, son)}
        <p class="sv-alt">${sira !== null ? `${OLCUM_AD[sira]} ölçümün hazır!` : sonraki !== undefined ? `Sonraki ölçüm: <b>${sonraki}. bölümü bitirince</b>` : 'Bütün ölçümleri tamamladın! 👑'}</p>
        ${sira !== null ? '<button id="sv-olc" class="btn btn-primary btn-full sv-nabiz">Ölçüme başla 🚀</button>' : ''}
        <button id="sv-son" class="btn btn-secondary btn-full">Son ölçümün sonucu ve yapamadıkların 🔍</button>
        <button id="sv-ana" class="sv-link">Ana sayfaya dön 🏠</button>
      </div>`;
    ekranAc();
    if ($('sv-olc')) $('sv-olc').onclick = () => window.seviyeGiris(sira);
    $('sv-son').onclick = () => sonucEkrani(son);
    $('sv-ana').onclick = anaSayfa;
  };

  // ---------- Ana sayfa kartı ve otomatik açılış ----------
  function anaKartCiz(user) {
    const k = $('seviye-ana-kart');
    if (!k) return;
    if (kapaliMi() || !ingilizceMi() || !user) { k.classList.add('hidden'); return; }
    const sira = window.seviyeSiradaki(user);
    const sonuclar = window.seviyeSonuclari();
    const yapilan = AYAR.OLCUMLER.filter(m => sonuclar[m]);
    const son = yapilan[yapilan.length - 1];
    const devam = depoOku('devam');
    let html;
    if (sira !== null) {
      const dv = devam && devam.olcum === sira && devam.i > 0;
      html = `<span class="sv-ak-ikon">🎯</span><span class="sv-ak-yazi"><b>${OLCUM_AD[sira]} seviye ölçümü</b><small>${dv ? `${devam.i}/${window.seviyeSorulari(uidAl()).length} soru çözüldü, devam et` : 'Seviyeni ölç, ilerlemeni gör'}</small></span><span class="sv-ak-ok">${dv ? '▶️' : 'Başla'}</span>`;
      k.classList.add('sv-nabiz');
    } else {
      html = `<span class="sv-ak-ikon">📊</span><span class="sv-ak-yazi"><b>Seviye Karnem: ${son !== undefined ? sonuclar[son].p : '-'} / 100</b><small>${son !== undefined ? seviyeAdi(sonuclar[son].p).ikon + ' ' + seviyeAdi(sonuclar[son].p).ad : ''}</small></span><span class="sv-ak-ok">›</span>`;
      k.classList.remove('sv-nabiz');
    }
    k.innerHTML = html;
    k.classList.remove('hidden');
    k.onclick = () => (sira !== null ? window.seviyeGiris(sira) : window.seviyeKarne());
  }

  function otomatikAc(user) {
    if (kapaliMi() || !ingilizceMi() || !user) return;
    const ekran = document.querySelector('.screen:not(.hidden)');
    if (!ekran || ekran.id !== 'screen-home') return;
    const sira = window.seviyeSiradaki(user);
    if (sira === null) return;
    // Zorunlu (Berker 2026-12-09): ölçüm bitmeden ana sayfada/bölümlerde kalınmaz
    window.seviyeGiris(sira);
  }

  // Ölçüm sırası gelmişse bölüm açılmaz, ölçüme gidilir
  window.seviyeBekliyorMu = function (user) {
    user = user || kullanici();
    return !!user && !kapaliMi() && ingilizceMi() && window.seviyeSiradaki(user) !== null;
  };
  const eskiBaslat = window.startChapter;
  if (eskiBaslat) {
    window.startChapter = function () {
      if (window.seviyeBekliyorMu()) {
        if (window.showToast) window.showToast('toast-heart', '🎯 Önce seviye ölçümünü bitir!');
        return window.seviyeGiris();
      }
      return eskiBaslat.apply(this, arguments);
    };
  }

  const eskiRender = window.renderHome;
  window.renderHome = function (user) {
    const r = eskiRender.apply(this, arguments);
    A = null; temizle();
    try {
      anaKartCiz(user);
      // Önce sunucudaki özet okunur (başka cihazda yapılmış ölçüm tekrar sorulmasın), sonra gerekirse test açılır
      if (user && !kapaliMi() && ingilizceMi()) {
        sunucudanYukle().then(() => {
          const ekran = document.querySelector('.screen:not(.hidden)');
          if (!ekran || ekran.id !== 'screen-home') return;
          anaKartCiz(user);
          otomatikAc(user);
        });
      }
    } catch (e) { console.warn('seviye testi:', e); }
    return r;
  };
})();
