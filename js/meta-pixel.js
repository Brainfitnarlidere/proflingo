'use strict';
// Meta (Facebook) Pixel (Berker 2026-12-18). Pixel ID: 2332336447324853.
// Yalnızca canlı sitede (proflingo.com) çalışır; yerelde ve testlerde hiçbir şey yüklenmez.
// ONAY_GEREKLI true iken Pixel, kişi alttaki çerez çubuğunda "Kabul et" dedikten sonra yüklenir
// (KVKK: pazarlama çerezleri açık rıza ister). Seçim localStorage lv_cerez_pazarlama ('evet'/'hayir').
// Olaylar: PageView (açılış), CompleteRegistration (kayıt), InitiateCheckout (paket ekranı),
// Contact (telefon bağlantısı), Purchase (paket kodu kullanıldı).
(function () {
  const PIXEL_ID = '2332336447324853';
  const ONAY_GEREKLI = true;
  const ANAHTAR = 'lv_cerez_pazarlama';
  const canli = /(^|\.)proflingo\.com$/.test(location.hostname);

  let yuklendi = false;
  const bekleyen = [];

  function yukle() {
    if (yuklendi) return;
    yuklendi = true;
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
    bekleyen.splice(0).forEach(a => window.fbq('track', a[0], a[1] || {}));
  }

  // Uygulamanın her yerinden güvenle çağrılabilir: window.metaOlay('Lead', {...})
  window.metaOlay = function (ad, veri) {
    if (!canli) return;
    try {
      if (yuklendi && window.fbq) window.fbq('track', ad, veri || {});
      else if (bekleyen.length < 20) bekleyen.push([ad, veri]);
    } catch (e) {}
  };

  function secim() { try { return localStorage.getItem(ANAHTAR); } catch (e) { return null; } }
  function kaydet(d) { try { localStorage.setItem(ANAHTAR, d); } catch (e) {} }

  function cubukGoster() {
    if (document.getElementById('cerez-cubuk')) return;
    const c = document.createElement('div');
    c.id = 'cerez-cubuk';
    c.setAttribute('role', 'dialog');
    c.setAttribute('aria-label', 'Çerez tercihi');
    c.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;max-width:560px;margin:0 auto;' +
      'background:#fff;color:#1A1A2E;border:1px solid #E4DFFF;border-radius:16px;box-shadow:0 8px 30px rgba(0,0,0,.15);' +
      'padding:14px 16px;font:14px/1.5 Inter,system-ui,sans-serif;display:flex;flex-wrap:wrap;gap:10px;align-items:center';
    c.innerHTML =
      '<div style="flex:1 1 260px">Reklamlarımızı ölçmek için Meta Pixel çerezini kullanmak istiyoruz. ' +
      '<a href="cerez.html" target="_blank" rel="noopener" style="color:#5A52D5">Çerez Politikası</a></div>' +
      '<div style="display:flex;gap:8px">' +
      '<button type="button" data-c="hayir" style="border:1px solid #E4DFFF;background:#fff;color:#1A1A2E;border-radius:12px;padding:9px 14px;font:inherit;font-weight:600;cursor:pointer">Reddet</button>' +
      '<button type="button" data-c="evet" style="border:0;background:#6C63FF;color:#fff;border-radius:12px;padding:9px 14px;font:inherit;font-weight:700;cursor:pointer">Kabul et</button>' +
      '</div>';
    c.addEventListener('click', e => {
      const d = e.target && e.target.getAttribute && e.target.getAttribute('data-c');
      if (!d) return;
      kaydet(d);
      c.remove();
      if (d === 'evet') yukle();
    });
    document.body.appendChild(c);
  }

  function baslat() {
    if (!canli) return;
    if (!ONAY_GEREKLI || secim() === 'evet') { yukle(); return; }
    if (secim() !== 'hayir') cubukGoster();
  }

  // Uygulama fonksiyonlarını sararak olayları bağla (bu dosya main.js'ten sonra yüklenir).
  function bagla() {
    const kayit = window.authRegister;
    if (typeof kayit === 'function' && !kayit._meta) {
      window.authRegister = async function () {
        const sonuc = await kayit.apply(this, arguments);
        if (sonuc && !sonuc.error) window.metaOlay('CompleteRegistration', { status: true });
        return sonuc;
      };
      window.authRegister._meta = true;
    }
    const odeme = window.odemeEkraniAc;
    if (typeof odeme === 'function' && !odeme._meta) {
      window.odemeEkraniAc = function (bolumId) {
        const r = odeme.apply(this, arguments);
        const O = window.ODEME || {};
        window.metaOlay('InitiateCheckout', { currency: 'TRY', value: O.indirimli45 || 950, content_category: 'paket', bolum: bolumId || null });
        return r;
      };
      window.odemeEkraniAc._meta = true;
    }
  }

  document.addEventListener('click', e => {
    const a = e.target && e.target.closest && e.target.closest('a[href^="tel:"]');
    if (a) window.metaOlay('Contact', { yer: a.closest('#odeme-ekrani') ? 'odeme' : 'site' });
  }, true);

  bagla();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat);
  else baslat();
})();
