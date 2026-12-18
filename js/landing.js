'use strict';
// Tanıtım sayfası (index.html #landing): oturum açık değilken giriş ekranından önce gösterilir.
// Burada müzik ÇALMAZ (js/speech.js window.muzikSerbest); giriş ekranına geçince müzik başlar.
// Oturum açık olsa da her açılışta gösterilir; düğmeler oturumluyu doğrudan uygulamaya geçirir.
// Tanıtımı atlamak: adres sonuna #giris, ya da localStorage 'lv_landing_atla' = '1' (testler).

// Kullanıcı yorumları: YALNIZCA gerçek kullanıcıların, yazılı izinle alınmış kendi sözleri.
// Biçim: { metin: '...', kisi: 'A.K.', not: 'İngilizce öğreniyor' }. Liste boşken bölüm gizli kalır.
window.LP_YORUMLAR = [];

// Tasarımı görmek için örnek metinler: yalnızca adres #yorum-ornek ile açılınca, "ÖRNEK" etiketiyle görünür.
const LP_ORNEK_YORUMLAR = [
  { metin: 'Okulda yıllarca İngilizce gördüm ama hiç konuşamadım. Resimlerle öğrenince kelimeler aklımda kalıyor; artık kısa cümleler kurabiliyorum.', kisi: 'A.K.', not: 'İngilizce öğreniyor' },
  { metin: 'Bölümler o kadar akıcı ki bir tane bitirince ötekine geçiyorum. Günde on dakika ayırmak hiç zor gelmiyor.', kisi: 'M.Y.', not: 'Almanca öğreniyor' },
  { metin: 'Mikrofona söyleyip doğru olduğunu görmek bana çok güven verdi. Tatilde restoranda siparişimi İtalyanca verdim.', kisi: 'S.D.', not: 'İtalyanca öğreniyor' },
  { metin: 'Yabancı dil öğrenmenin bu kadar kolay olabileceğini bilmiyordum. Ezber yok, sınav stresi yok, oyun gibi.', kisi: 'E.T.', not: 'İngilizce öğreniyor' }
];

(function () {
  const $ = (id) => document.getElementById(id);

  function yorumlariYaz() {
    const ornek = /yorum-ornek/.test(location.hash);
    const liste = (window.LP_YORUMLAR && window.LP_YORUMLAR.length) ? window.LP_YORUMLAR : (ornek ? LP_ORNEK_YORUMLAR : []);
    const bolum = $('lp-yorumlar'), izgara = $('lp-yorum-izgara');
    if (!bolum || !izgara) return;
    if (!liste.length) { bolum.classList.add('hidden'); return; }
    const etiket = (window.LP_YORUMLAR && window.LP_YORUMLAR.length) ? '' : '<span class="lp-ornek-serit">ÖRNEK</span>';
    const t = window.sanitizeHTML || ((s) => String(s));
    izgara.innerHTML = liste.map(y =>
      '<figure class="lp-yorum">' + etiket +
        '<div class="lp-yorum-yildiz" aria-hidden="true">★★★★★</div>' +
        '<blockquote>“' + t(y.metin) + '”</blockquote>' +
        '<figcaption class="lp-yorum-kisi"><span class="lp-yorum-bas" aria-hidden="true">' + t(y.kisi.replace(/\./g, '')) + '</span>' +
          '<span><b>' + t(y.kisi) + '</b><small>' + t(y.not || '') + '</small></span></figcaption>' +
      '</figure>').join('');
    bolum.classList.remove('hidden');
  }

  window.landingAcikMi = function () {
    const lp = $('landing');
    return !!(lp && !lp.classList.contains('hidden'));
  };

  // Tanıtım gösterilsin mi? (oturum yokken, atlama işareti yoksa)
  window.landingGosterilsinMi = function () {
    if (/^#giris/.test(location.hash)) return false;
    try { if (localStorage.getItem('lv_landing_atla') === '1') return false; } catch (e) {}
    return !!$('landing');
  };

  window.landingGoster = function () {
    const lp = $('landing');
    if (!lp) return false;
    yorumlariYaz();
    lp.classList.remove('hidden');
    lp.scrollTop = 0;
    window._landingGoruldu = true;   // geri tuşu girişten tanıtıma dönebilir
    const app = $('app');
    if (app) app.setAttribute('aria-hidden', 'true');
    if (window.SOUNDS && window.SOUNDS.bgm) window.SOUNDS.bgm.pause(); // tanıtımda müzik yok
    return true;
  };

  // Tanıtımı kapatır ve uygulamaya geçer; müzik açıksa (kullanıcı kapatmadıysa) başlar.
  function kapat() {
    const lp = $('landing');
    if (lp) lp.classList.add('hidden');
    const app = $('app');
    if (app) {
      app.removeAttribute('aria-hidden');
      app.classList.remove('hidden');
      app.style.display = 'flex';
    }
    if (window.isBgmPlaying && window.audioUnlocked && window.SOUNDS && window.SOUNDS.bgm) {
      window.SOUNDS.bgm.play().catch(() => {});
    }
  }
  window.landingKapat = kapat;

  function dilHazirla(lang) {
    if (!lang) return;
    window.gameState.targetLanguage = lang;
    localStorage.setItem(window.STORAGE.LANG, lang);
    if (window.dilVerisiniYukle) window.dilVerisiniYukle(lang);
  }

  // Oturumu açık kullanıcı tanıtımdaysa: herhangi bir düğme doğrudan uygulamaya götürür
  function oturumluGec() {
    const u = window._landingKullanici;
    if (!u || !(window.getCurrentUser && window.getCurrentUser())) { window._landingKullanici = null; return false; }
    window._landingKullanici = null;
    kapat();
    window.anaEkranaGec(u);
    return true;
  }

  function basla() {
    if (oturumluGec()) return;                 // yeni kullanıcı: dil seç → (tanıtım slaytları) → kayıt formu
    window._sonAuthFormu = 'register';
    kapat();
    window.openLanguageSelect();
  }
  function dilleBasla(lang) {
    if (window._landingKullanici && window.getCurrentUser && window.getCurrentUser()) { dilHazirla(lang); if (oturumluGec()) return; }
    window._sonAuthFormu = 'register';
    kapat();
    window.selectLanguage(lang);
  }
  function girisYap() {
    if (oturumluGec()) return;
    window._sonAuthFormu = 'login';
    if (!localStorage.getItem(window.STORAGE.LANG)) dilHazirla('en');
    kapat();
    window.showScreen('auth');
    window.showLoginForm();
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-lp]');
    if (!b || !window.landingAcikMi()) {
      // Giriş ekranından tanıtım sayfasına dönüş
      const don = e.target.closest && e.target.closest('.auth-tanitim-don');
      if (don) { e.preventDefault(); window.landingGoster(); }
      return;
    }
    const ne = b.dataset.lp;
    if (ne === 'fiyat') { e.preventDefault(); const f = $('lp-fiyat'); if (f) f.scrollIntoView({ behavior: 'smooth' }); return; }
    if (ne === 'ust') { e.preventDefault(); $('landing').scrollTo({ top: 0 }); return; }
    if (ne === 'basla') basla();
    else if (ne === 'giris') girisYap();
    else if (ne === 'dil') dilleBasla(b.dataset.dil);
  });
})();
