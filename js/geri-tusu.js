'use strict';
// Geri tuşu / kenardan kaydırma koruması (bilgisayar, tablet, telefon).
// Tarayıcının geri tuşu, Android geri tuşu ya da iPhone/Android kenardan kaydırma
// hareketi uygulamadan hemen çıkmasın diye geçmişe bir "tuzak" kaydı eklenir.
// Geri gelince: açık menü/çekmece varsa kapanır, bir alıştırmadaysa ana sayfaya dönülür,
// ana ekrandaysa "Çıkmak istediğinize emin misiniz?" diye sorulur.
(function () {
  const TUZAK = { profLingoTuzak: true };
  let cikiliyor = false;
  // Chrome (Android dahil) ve Safari, kullanıcı dokunmadan eklenen geçmiş kayıtlarını
  // geri tuşunda/kaydırmada ATLIYOR. Bu yüzden tuzak kaydı bir dokunuş/tıklama/tuş
  // anında (kullanıcı etkileşimi sayılan olaylarda) eklenmeli. "silahli": şu anki
  // tuzak kaydı böyle bir etkileşim sırasında mı eklendi.
  let silahli = false;

  function tuzakKurulu() {
    return !!(history.state && history.state.profLingoTuzak);
  }
  function tuzakEkle() {
    try { history.pushState(TUZAK, '', location.href); } catch (e) {}
  }
  function tuzakKur() {            // etkileşim dışı (yükleme, geri sonrası)
    if (cikiliyor || tuzakKurulu()) return;
    tuzakEkle();
  }
  function etkilesimdeKur() {      // dokunuş/tıklama/tuş anında
    if (cikiliyor || silahli) return;
    tuzakEkle();
    silahli = true;
  }

  // ── Onay penceresi ──
  let pencere = null;
  function pencereOlustur() {
    if (pencere) return pencere;
    pencere = document.createElement('div');
    pencere.id = 'cikis-onay';
    pencere.className = 'cikis-onay hidden';
    pencere.setAttribute('role', 'dialog');
    pencere.setAttribute('aria-modal', 'true');
    pencere.setAttribute('aria-labelledby', 'cikis-onay-baslik');
    pencere.innerHTML =
      '<div class="cikis-onay-kutu">' +
        '<div class="cikis-onay-ikon">👋</div>' +
        '<h3 id="cikis-onay-baslik">Çıkmak istediğinize emin misiniz?</h3>' +
        '<div class="cikis-onay-butonlar">' +
          '<button type="button" id="cikis-onay-kal" class="cikis-onay-kal">Hayır, kal</button>' +
          '<button type="button" id="cikis-onay-cik" class="cikis-onay-cik">Evet, çık</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(pencere);
    pencere.querySelector('#cikis-onay-kal').addEventListener('click', pencereKapat);
    pencere.querySelector('#cikis-onay-cik').addEventListener('click', cik);
    pencere.addEventListener('click', (e) => { if (e.target === pencere) pencereKapat(); });
    return pencere;
  }
  function pencereAcik() { return !!(pencere && !pencere.classList.contains('hidden')); }
  function pencereAc() {
    pencereOlustur().classList.remove('hidden');
    setTimeout(() => { const b = document.getElementById('cikis-onay-kal'); if (b) b.focus(); }, 0);
  }
  function pencereKapat() {
    if (pencere) pencere.classList.add('hidden');
    tuzakKur();
  }
  function cik() {
    cikiliyor = true;
    if (pencere) pencere.classList.add('hidden');
    // Uygulamanın bütün tuzak kayıtları geçilene kadar geri gidilir (popstate'te devam eder).
    // Önceki sayfa yoksa (uygulama sekmede ilk açılan sayfaysa) sekme kapatılmaya çalışılır.
    history.back();
    setTimeout(() => {
      if (document.visibilityState === 'visible') {
        try { window.close(); } catch (e) {}
        cikiliyor = false;
        silahli = false;
        tuzakKur();
      }
    }, 1500);
  }
  window.cikisOnayiGoster = pencereAc;

  // ── Uygulama içinde bir adım geri ──
  function gorunur(id) {
    const el = document.getElementById(id);
    return !!(el && !el.classList.contains('hidden') && el.offsetParent !== null);
  }
  function aktifEkran() {
    const s = document.querySelector('.screen:not(.hidden)');
    return s ? s.id.replace(/^screen-/, '') : '';
  }
  const KOK_EKRANLAR = ['home', 'auth', 'onboarding', 'language-select', ''];

  function uygulamaIcindeGeri() {
    // 1) Açık menüleri kapat
    const cekmece = document.getElementById('profile-drawer');
    if (cekmece && !cekmece.classList.contains('hidden')) { window.closeDrawer && window.closeDrawer(); return true; }
    const dilMenu = document.getElementById('lang-menu');
    if (dilMenu && !dilMenu.classList.contains('hidden')) { dilMenu.classList.add('hidden'); return true; }

    // 2) Ekranın kendi geri butonu
    const ekran = aktifEkran();
    if (ekran === 'market' && gorunur('btn-market-back')) { document.getElementById('btn-market-back').click(); return true; }
    if (ekran === 'language-select' && gorunur('btn-lang-back')) { document.getElementById('btn-lang-back').click(); return true; }
    if (gorunur('btn-back')) { document.getElementById('btn-back').click(); return true; }

    // 3) Alıştırma / sonuç gibi kök olmayan ekranlardan ana sayfaya
    if (!KOK_EKRANLAR.includes(ekran) && window.renderHome && window.getCurrentUser && window.getCurrentUser()) {
      window.renderHome(window.getCurrentUser(), window.gameState, window.startChapter);
      return true;
    }
    return false;
  }

  window.addEventListener('popstate', () => {
    if (cikiliyor) { history.back(); return; }
    silahli = false;
    if (pencereAcik()) { pencereKapat(); return; }   // pencere açıkken geri = "kal"
    if (uygulamaIcindeGeri()) { tuzakKur(); return; }
    tuzakKur();
    pencereAc();
  });

  // Esc tuşu (bilgisayar) pencereyi kapatır
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && pencereAcik()) pencereKapat();
  });

  // Chrome/Android, kullanıcı dokunmadan eklenen geçmiş kayıtlarını atlayabiliyor;
  // bu yüzden tuzağı ilk dokunuş/tıklama/tuşta da (yeniden) kuruyoruz.
  // Not: touchstart/pointerdown dokunmatikte "kullanıcı etkileşimi" sayılmaz; touchend/click sayılır.
  ['click', 'touchend', 'pointerup', 'mouseup', 'keydown'].forEach((t) =>
    window.addEventListener(t, etkilesimdeKur, { capture: true, passive: true }));

  // Yedek: tuzak bir şekilde atlanırsa (veya sekme kapatılır/yenilenirse) tarayıcının
  // kendi "Sayfadan ayrılınsın mı?" uyarısı çıkar — her ekranda.
  window.addEventListener('beforeunload', (e) => {
    if (cikiliyor) return;
    e.preventDefault();
    e.returnValue = '';
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { pencereOlustur(); tuzakKur(); });
  else { pencereOlustur(); tuzakKur(); }
})();
