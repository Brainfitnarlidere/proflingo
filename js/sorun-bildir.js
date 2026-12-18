'use strict';
// "Sorun bildir" (2026-12-14, Berker): kullanıcı bir yerde takılırsa alttaki düğmeye basar;
// uygulamanın son ~10 saniyesi (ekran kaydı gibi oynatılabilen DOM kaydı: rrweb) + oyun
// durumu + son olaylar Supabase'de `sorun_raporlari` tablosuna yazılır.
// Berker raporları proflingo.com/sorun-izle.html sayfasında (admin girişiyle) izler.
// Kurulum: supabase/sorun_raporlari.sql bir kez çalıştırılmalı.
// Kişisel veri: form alanları maskelenir, profil çekmecesi ve giriş ekranı kayda girmez.
(function () {
  const SURE_MS = 10000;            // kaydedilen son süre
  const OLAY_SINIRI = 300;
  const olaylar = [];               // { t, tur, detay }
  let rrBolumler = [];              // rrweb: her "checkout" yeni bölüm başlatır, son 2 bölüm tutulur
  let rrDurdur = null;
  let rrYukleniyor = null;
  let sonOtomatik = 0;

  // ---------- Olay günlüğü ----------
  window.sorunKaydi = function (tur, detay) {
    try {
      olaylar.push({ t: Date.now(), tur: String(tur).slice(0, 40), detay: detay == null ? '' : String(detay).slice(0, 300) });
      if (olaylar.length > OLAY_SINIRI) olaylar.splice(0, olaylar.length - OLAY_SINIRI);
    } catch (e) { /* günlük asla oyunu bozmasın */ }
  };

  function tarif(el) {
    if (!el || !el.tagName) return '';
    let s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    if (el.classList && el.classList.length) s += '.' + Array.from(el.classList).slice(0, 3).join('.');
    if (el.dataset && el.dataset.key) s += '[' + el.dataset.key + ']';
    const yazi = (el.closest && el.closest('input,textarea')) ? '' : (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30);
    return yazi ? s + ' "' + yazi + '"' : s;
  }

  window.addEventListener('error', e => window.sorunKaydi('hata', (e.message || '') + ' @' + (e.filename || '').split('/').pop() + ':' + (e.lineno || '')));
  window.addEventListener('unhandledrejection', e => window.sorunKaydi('hata-promise', e.reason && (e.reason.message || String(e.reason))));
  const asilConsoleError = console.error;
  console.error = function () {
    try { window.sorunKaydi('console.error', Array.from(arguments).map(a => (a && a.message) || (typeof a === 'string' ? a : JSON.stringify(a))).join(' ')); } catch (e) { /* yok say */ }
    return asilConsoleError.apply(console, arguments);
  };
  document.addEventListener('click', e => window.sorunKaydi('tik', tarif(e.target)), true);
  document.addEventListener('drop', e => window.sorunKaydi('birak', tarif(e.target)), true);
  document.addEventListener('dragstart', e => window.sorunKaydi('surukle', tarif(e.target)), true);
  document.addEventListener('visibilitychange', () => window.sorunKaydi('gorunurluk', document.visibilityState));

  function sar(ad, kaydet) {
    const asil = window[ad];
    if (typeof asil !== 'function' || asil.__sorunSarili) return;
    const yeni = function () {
      try { kaydet.apply(this, arguments); } catch (e) { /* yok say */ }
      return asil.apply(this, arguments);
    };
    yeni.__sorunSarili = true;
    window[ad] = yeni;
  }

  function soruOzet() {
    const gs = window.gameState || {};
    const q = gs.questions && gs.questions[gs.qIndex];
    return q ? { tur: q.type, key: q.key || null, alt: q.altBolum || null } : null;
  }

  function aktifEkran() {
    const el = document.querySelector('.screen:not(.hidden)');
    return el ? el.id.replace('screen-', '') : '';
  }

  // ---------- rrweb (son 10 saniyenin oynatılabilir kaydı) ----------
  function rrYukle() {
    if (window.rrwebRecord) return Promise.resolve(true);
    if (rrYukleniyor) return rrYukleniyor;
    rrYukleniyor = new Promise(res => {
      const s = document.createElement('script');
      s.src = 'js/vendor/rrweb-record.min.js';
      s.async = true;
      s.onload = () => res(!!window.rrwebRecord);
      s.onerror = () => { rrYukleniyor = null; res(false); };
      document.head.appendChild(s);
    });
    return rrYukleniyor;
  }

  function kayitBaslat() {
    if (rrDurdur || window.SORUN_KAYDI_KAPALI) return;
    rrYukle().then(ok => {
      if (!ok || rrDurdur || !window.rrwebRecord) return;
      try {
        rrBolumler = [[]];
        rrDurdur = window.rrwebRecord.record({
          emit(ev, checkout) {
            if (checkout) { rrBolumler.push([]); if (rrBolumler.length > 2) rrBolumler.shift(); }
            rrBolumler[rrBolumler.length - 1].push(ev);
          },
          checkoutEveryNms: SURE_MS,      // her 10 sn yeni tam görüntü: son 2 bölüm = en az 10 sn
          maskAllInputs: true,
          blockSelector: '#profile-drawer, #screen-auth, .rr-block',
          sampling: { mousemove: 100, scroll: 150, input: 'last', media: 800 },
          recordCanvas: false,
          collectFonts: false,
          inlineImages: false
        }) || null;
      } catch (e) { rrDurdur = null; window.sorunKaydi('rrweb-hata', e.message); }
    });
  }

  function kayitDurdur() {
    if (rrDurdur) { try { rrDurdur(); } catch (e) { /* yok say */ } }
    rrDurdur = null;
    rrBolumler = [];
  }

  function rrSonKayit() {
    // Son 2 bölüm: son 10-20 sn, ilk olay tam görüntü olduğu için baştan oynatılabilir
    return [].concat.apply([], rrBolumler);
  }

  // ---------- Paketleme ----------
  async function sikistir(metin) {
    if (typeof CompressionStream === 'undefined') return { bicim: 'json', veri: metin };
    try {
      const akis = new Blob([metin]).stream().pipeThrough(new CompressionStream('gzip'));
      const buf = new Uint8Array(await new Response(akis).arrayBuffer());
      let ikili = '';
      for (let i = 0; i < buf.length; i += 0x8000) ikili += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
      return { bicim: 'gzip-b64', veri: btoa(ikili) };
    } catch (e) { return { bicim: 'json', veri: metin }; }
  }

  function durumOzeti() {
    const gs = window.gameState || {};
    const q = gs.questions && gs.questions[gs.qIndex];
    let soru = null;
    if (q) {
      soru = { tur: q.type, key: q.key || null, altBolum: q.altBolum || null, prompt: typeof q.prompt === 'string' ? q.prompt.slice(0, 120) : null };
      if (window.kalanParcaSayisi) soru.kalanParca = window.kalanParcaSayisi(q);
    }
    const aktifBolum = document.querySelector('.quiz-section:not(.hidden)');
    return {
      ekran: aktifEkran(),
      dil: window.hedefDil ? window.hedefDil() : null,
      bolum: gs.chapterId, batch: gs.currentBatch, qIndex: gs.qIndex, soruSayisi: (gs.questions || []).length,
      can: gs.hearts, answering: gs.answering, firstTry: gs.firstTry, dogru: gs.quizCorrect, yanlis: gs.quizWrong,
      soru,
      aktifBolumHtml: aktifBolum ? aktifBolum.outerHTML.slice(0, 15000) : null,
      ekranBoyu: [window.innerWidth, window.innerHeight, window.devicePixelRatio || 1],
      tarayici: navigator.userAgent,
      surum: (document.querySelector('script[src*="js/game/quiz.js"]') || {}).src || '',
      zaman: new Date().toISOString()
    };
  }

  async function raporHazirla(aciklama, otomatik) {
    const simdi = Date.now();
    const sonOlaylar = olaylar.filter(o => simdi - o.t <= 30000).map(o => ({ ...o, once_ms: simdi - o.t }));
    const rr = rrSonKayit();
    const paket = await sikistir(JSON.stringify(rr));
    return {
      dil: (window.hedefDil && window.hedefDil()) || 'en',
      bolum: (window.gameState && window.gameState.chapterId) || null,
      ekran: aktifEkran(),
      soru_turu: (soruOzet() || {}).tur || null,
      aciklama: (aciklama || '').slice(0, 500),
      otomatik: !!otomatik,
      durum: durumOzeti(),
      olaylar: sonOlaylar,
      kayit_bicim: paket.bicim,
      kayit: paket.veri.length > 4500000 ? '' : paket.veri,
      kayit_olay_sayisi: rr.length
    };
  }

  const BEKLEYEN = 'lv_sorun_bekleyen';
  async function gonder(satir) {
    if (!window.supabase || !window.supabase.from) throw new Error('Supabase yok');
    const { error } = await window.supabase.from('sorun_raporlari').insert(satir);
    if (error) throw new Error(error.message || 'kaydedilemedi');
  }

  // Gönderilemeyen rapor (internet yok / tablo kurulmamış) tarayıcıda bekler, sonra tekrar denenir
  async function bekleyenleriGonder() {
    let liste = [];
    try { liste = JSON.parse(localStorage.getItem(BEKLEYEN) || '[]'); } catch (e) { liste = []; }
    if (!liste.length || !window.getCurrentUser || !window.getCurrentUser()) return;
    const kalan = [];
    for (const s of liste) { try { await gonder(s); } catch (e) { kalan.push(s); } }
    try { kalan.length ? localStorage.setItem(BEKLEYEN, JSON.stringify(kalan)) : localStorage.removeItem(BEKLEYEN); } catch (e) { /* dolu */ }
  }

  window.sorunRaporuGonder = async function (aciklama, otomatik) {
    const satir = await raporHazirla(aciklama, otomatik);
    try { await gonder(satir); return { ok: true }; }
    catch (e) {
      try {
        const kisa = { ...satir, kayit: '', kayit_bicim: 'yok' }; // tarayıcı deposu küçük: kayıtsız sakla
        const liste = JSON.parse(localStorage.getItem(BEKLEYEN) || '[]').slice(-4);
        liste.push(kisa);
        localStorage.setItem(BEKLEYEN, JSON.stringify(liste));
      } catch (e2) { /* yok say */ }
      return { ok: false, hata: e.message };
    }
  };

  // Bekçi bir takılmayı kendisi yakalarsa kullanıcı basmadan da rapor gider (en fazla 2 dk'da bir)
  window.sorunOtomatikGonder = function (neden) {
    if (Date.now() - sonOtomatik < 120000 || !window.getCurrentUser || !window.getCurrentUser()) return;
    sonOtomatik = Date.now();
    window.sorunRaporuGonder('[otomatik] ' + neden, true).catch(() => {});
  };

  // ---------- Düğme ve pencere ----------
  const OYUN_EKRANLARI = ['learn', 'quiz', 'transition', 'winner-mode', 'results', 'seviye'];

  function stilEkle() {
    if (document.getElementById('sorun-bildir-stil')) return;
    const s = document.createElement('style');
    s.id = 'sorun-bildir-stil';
    s.textContent = `
    #btn-sorun-bildir{position:fixed;right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:10040;display:flex;align-items:center;justify-content:center;width:44px;height:44px;padding:0;border:2px solid #fff;border-radius:999px;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;box-shadow:0 6px 18px rgba(79,70,229,.35);cursor:pointer;font-family:inherit;opacity:.88;transition:opacity .2s,transform .2s,box-shadow .2s;-webkit-tap-highlight-color:transparent}
    #btn-sorun-bildir svg{width:22px;height:22px;display:block}
    #btn-sorun-bildir .sorun-etiket{position:absolute;right:calc(100% + 8px);top:50%;transform:translate(6px,-50%);white-space:nowrap;background:#1e1b4b;color:#fff;font-size:.8rem;font-weight:700;padding:6px 10px;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,.18);opacity:0;pointer-events:none;transition:opacity .18s,transform .18s}
    #btn-sorun-bildir .sorun-etiket::after{content:'';position:absolute;left:100%;top:50%;transform:translateY(-50%);border:5px solid transparent;border-left-color:#1e1b4b}
    #btn-sorun-bildir:hover,#btn-sorun-bildir:focus-visible,#btn-sorun-bildir.etiketli{opacity:1;transform:scale(1.06);box-shadow:0 8px 22px rgba(79,70,229,.45)}
    #btn-sorun-bildir:hover .sorun-etiket,#btn-sorun-bildir:focus-visible .sorun-etiket,#btn-sorun-bildir.etiketli .sorun-etiket{opacity:1;transform:translate(0,-50%)}
    .sorun-perde{position:fixed;inset:0;z-index:10050;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;padding:16px}
    .sorun-kutu{background:#fff;border-radius:18px;max-width:380px;width:100%;padding:18px 18px 14px;box-shadow:0 20px 50px rgba(0,0,0,.25);font-family:inherit}
    .sorun-kutu h3{margin:0 0 6px;font-size:1.1rem}
    .sorun-kutu p{margin:0 0 10px;font-size:.9rem;color:#475569;line-height:1.4}
    .sorun-kutu textarea{width:100%;box-sizing:border-box;min-height:70px;border:1px solid #cbd5e1;border-radius:10px;padding:8px;font:inherit;font-size:.9rem;resize:vertical}
    .sorun-dugmeler{display:flex;gap:8px;justify-content:flex-end;margin-top:12px;flex-wrap:wrap}
    .sorun-dugmeler button{border:0;border-radius:10px;padding:9px 14px;font-weight:700;font-size:.9rem;cursor:pointer;font-family:inherit}
    .sorun-gonder{background:#4f46e5;color:#fff}.sorun-vazgec{background:#f1f5f9;color:#334155}.sorun-gec{background:#10b981;color:#fff}
    .sorun-gonder[disabled]{opacity:.6}`;
    document.head.appendChild(s);
  }

  function dugmeGuncelle() {
    const b = document.getElementById('btn-sorun-bildir');
    if (!b) return;
    const girisli = window.getCurrentUser && window.getCurrentUser();
    const goster = !!girisli && OYUN_EKRANLARI.includes(aktifEkran()) && !document.querySelector('.sorun-perde');
    b.style.display = goster ? '' : 'none';
    // Düğme sağ alt köşede yuvarlak bir amblem (Berker 2026-12-18); üzerine gelince/basınca "Sorun bildir" yazar
    const ekran = aktifEkran();
    // Kayıt sadece alıştırma ekranlarında çalışır (telefonda boşuna iş yapmasın)
    if (girisli && OYUN_EKRANLARI.slice(0, 4).includes(ekran)) kayitBaslat();
    else if (!OYUN_EKRANLARI.includes(ekran)) kayitDurdur();
  }

  function soruyuGec() {
    const gs = window.gameState;
    const ekran = document.getElementById('screen-quiz');
    if (!gs || !ekran || ekran.classList.contains('hidden')) return;
    window.sorunKaydi('soru-gecildi', (soruOzet() || {}).tur);
    gs.qIndex++;
    if (window.clearStyles) window.clearStyles();
    window.renderQuestion();
  }

  function pencereAc() {
    if (document.querySelector('.sorun-perde')) return;
    window.sorunKaydi('sorun-penceresi', aktifEkran());
    const anlik = raporHazirla('', false); // basıldığı anın kaydı (pencere açıkken geçen süre girmesin)
    const perde = document.createElement('div');
    perde.className = 'sorun-perde rr-block';
    perde.innerHTML = `<div class="sorun-kutu" role="dialog" aria-modal="true">
      <h3>Bir sorun mu var?</h3>
      <p>Takıldıysan ya da bir şey çalışmadıysa gönder. Son 10 saniyede ekranda olanlar bize iletilir, inceleyip düzelteceğiz.</p>
      <textarea maxlength="500" placeholder="İstersen kısaca yaz (zorunlu değil)"></textarea>
      <div class="sorun-dugmeler">
        <button type="button" class="sorun-vazgec">Vazgeç</button>
        <button type="button" class="sorun-gonder">Gönder</button>
      </div></div>`;
    document.body.appendChild(perde);
    dugmeGuncelle();
    const kapat = () => { perde.remove(); dugmeGuncelle(); };
    perde.querySelector('.sorun-vazgec').onclick = kapat;
    perde.addEventListener('click', e => { if (e.target === perde) kapat(); });
    const gonderBtn = perde.querySelector('.sorun-gonder');
    gonderBtn.onclick = async () => {
      gonderBtn.disabled = true; gonderBtn.textContent = 'Gönderiliyor…';
      const satir = await anlik;
      satir.aciklama = perde.querySelector('textarea').value.slice(0, 500);
      let ok = true;
      try { await gonder(satir); } catch (e) {
        ok = false;
        try {
          const liste = JSON.parse(localStorage.getItem(BEKLEYEN) || '[]').slice(-4);
          liste.push({ ...satir, kayit: '', kayit_bicim: 'yok' });
          localStorage.setItem(BEKLEYEN, JSON.stringify(liste));
        } catch (e2) { /* yok say */ }
      }
      const quizAcik = aktifEkran() === 'quiz';
      perde.querySelector('.sorun-kutu').innerHTML = `
        <h3>${ok ? 'Teşekkürler!' : 'Kaydedildi'}</h3>
        <p>${ok ? 'Bildirimin bize ulaştı.' : 'Şu an gönderilemedi; internet gelince otomatik gönderilecek.'}
        ${quizAcik ? ' Bu soruda takıldıysan geçebilirsin.' : ''}</p>
        <div class="sorun-dugmeler">
          ${quizAcik ? '<button type="button" class="sorun-gec">Bu soruyu geç</button>' : ''}
          <button type="button" class="sorun-vazgec">Kapat</button>
        </div>`;
      perde.querySelector('.sorun-vazgec').onclick = kapat;
      const gec = perde.querySelector('.sorun-gec');
      if (gec) gec.onclick = () => { kapat(); soruyuGec(); };
    };
  }

  function kur() {
    stilEkle();
    if (!document.getElementById('btn-sorun-bildir')) {
      const b = document.createElement('button');
      b.id = 'btn-sorun-bildir';
      b.type = 'button';
      b.setAttribute('aria-label', 'Sorun bildir');
      b.title = 'Sorun bildir';
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3.5 21l1.6-4.6A8.5 8.5 0 1 1 21 12z"/><path d="M12 7.5v5"/><path d="M12 16.3v.2"/></svg><span class="sorun-etiket">Sorun bildir</span>';
      b.style.display = 'none';
      // Dokunmatikte: basınca yazı görünür, kısa süre sonra pencere açılır
      let etiketZamani = null;
      b.addEventListener('click', () => {
        b.classList.add('etiketli');
        clearTimeout(etiketZamani);
        etiketZamani = setTimeout(() => b.classList.remove('etiketli'), 1200);
        pencereAc();
      });
      document.body.appendChild(b);
    }
    sar('showScreen', function (ad) { window.sorunKaydi('ekran', ad); setTimeout(dugmeGuncelle, 0); });
    sar('renderQuestion', function () {
      const gs = window.gameState || {};
      const q = gs.questions && gs.questions[gs.qIndex];
      window.sorunKaydi('soru', q ? `${gs.qIndex + 1}/${gs.questions.length} ${q.type} ${q.key || ''}` : 'bitti');
    });
    sar('startChapter', function (id) { window.sorunKaydi('bolum', id + ' ' + ((window.hedefDil && window.hedefDil()) || '')); });
    sar('correctAns', function (b, m) { window.sorunKaydi('dogru', m || ''); });
    sar('wrongAns', function () { window.sorunKaydi('yanlis', (soruOzet() || {}).key || ''); });
    sar('loseHeart', function () { window.sorunKaydi('can-gitti', ''); });
    setInterval(dugmeGuncelle, 1500);
    dugmeGuncelle();
    setTimeout(bekleyenleriGonder, 4000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur);
  else kur();
})();
