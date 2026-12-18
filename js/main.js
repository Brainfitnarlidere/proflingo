'use strict';

window.initEvents = function() {
  const on = (id, evt, fn) => {
    const el = window.$(id);
    if (el) el.addEventListener(evt, fn);
  };

  on('btn-toggle-bgm', 'click', () => window.toggleBGM());
  on('btn-auth-muzik', 'click', () => window.toggleBGM());

  on('btn-slide-next', 'click', () => window.nextSlide(() => {
    localStorage.setItem(window.STORAGE.ONBOARD, '1');
    window.authFormunaDon();
  }));
  
  on('btn-skip', 'click', () => {
    localStorage.setItem(window.STORAGE.ONBOARD, '1');
    window.authFormunaDon();
  });

  on('go-register', 'click', window.showRegisterForm);
  on('go-login', 'click', window.showLoginForm);
  on('verify-back-login', 'click', window.showLoginForm);
  on('go-forgot', 'click', () => {
    window.showForgotForm();
    const girilen = window.$('login-email').value.trim();
    if (girilen) window.$('forgot-email').value = girilen;
  });
  on('forgot-back-login', 'click', window.showLoginForm);
  on('reset-back-login', 'click', window.showLoginForm);
  // 6 ay hatırlatması: "Daha sonra" → bu açılışta tekrar sorulmaz, sonraki girişte/açılışta yine sorulur
  on('btn-reset-later', 'click', () => {
    try { sessionStorage.setItem('lv_sifre_sonra', '1'); } catch (e) {}
    if (window.authSifreSuresiModu) window.authSifreSuresiModu(false);
    const user = window.getCurrentUser ? window.getCurrentUser() : null;
    window.anaEkranaGec(user);
  });

  on('btn-forgot-send', 'click', async () => {
    window.clearErrors();
    const btn = window.$('btn-forgot-send');
    btn.textContent = 'Gönderiliyor...';
    btn.disabled = true;
    try {
      const res = await window.authSendReset(window.$('forgot-email').value);
      if (res.error) return window.showError('forgot-error', res.error);
      window.showResetForm(true);
      window.showToast('toast-heart', res.message);
    } catch (e) {
      window.showError('forgot-error', 'Bir bağlantı hatası oluştu. Lütfen tekrar deneyin.');
    } finally {
      btn.textContent = 'Sıfırlama Kodu Gönder';
      btn.disabled = false;
    }
  });

  on('btn-reset-resend', 'click', async () => {
    window.clearErrors();
    const res = await window.authResendReset();
    if (res.error) return window.showError('reset-error', res.error);
    window.showToast('toast-heart', '📧 Kod tekrar gönderildi.');
  });

  on('btn-reset-confirm', 'click', async () => {
    window.clearErrors();
    const btn = window.$('btn-reset-confirm');
    const btnYazi = btn.textContent;
    btn.textContent = 'Kaydediliyor...';
    btn.disabled = true;
    try {
      const res = await window.authConfirmReset(window.$('reset-code').value, window.$('reset-password').value);
      if (res.error) return window.showError('reset-error', res.error);
      window.showToast('toast-heart', '✅ Şifreniz yenilendi.');
      window.updateUserUI(res.user);
      window.showHeader();
      window.renderHome(res.user, window.gameState, window.startChapter);
    } catch (e) {
      window.showError('reset-error', 'Bir bağlantı hatası oluştu. Lütfen tekrar deneyin.');
    } finally {
      btn.textContent = btnYazi;
      btn.disabled = false;
    }
  });
  // Giriş ekranından (çıkış yaptıktan sonra da) öğrenilen dili değiştirme
  on('btn-auth-lang', 'click', window.openLanguageSelect);
  on('btn-lang-back', 'click', () => {
    window.showScreen('auth');
    window.showLoginForm();
  });

  // Enter tuşuyla giriş
  ['login-email', 'login-password'].forEach(id => on(id, 'keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); window.$('btn-login').click(); }
  }));

  on('btn-login', 'click', async () => {
    window.clearErrors();
    const email = window.$('login-email').value.trim();
    const pass = window.$('login-password').value;
    if (!email) { window.$('login-email').classList.add('invalid'); return window.showError('login-error', 'E-posta boş olamaz.'); }
    if (!pass) { window.$('login-password').classList.add('invalid'); return window.showError('login-error', 'Şifre boş olamaz.'); }
    
    window.$('btn-login').textContent = 'Giriş yapılıyor...';
    window.$('btn-login').disabled = true;

    const res = await window.authLogin(email, pass);
    
    window.$('btn-login').textContent = 'Hemen Giriş Yap';
    window.$('btn-login').disabled = false;

    if (res.error) { window.showError('login-error', res.error); return; }
    if (res.pending) {
      window.showVerifyForm();
      window.showToast('toast-heart', res.message || '📧 Lütfen hesabınızı onaylayın.');
      return;
    }
    window.anaEkranaGec(res.user);
  });

  on('btn-register', 'click', async () => {
    window.clearErrors();
    const name = window.$('reg-name').value;
    const email = window.$('reg-email').value;
    const phone = window.$('reg-phone').value;
    const pass = window.$('reg-password').value;
    const kvkk = window.$('reg-kvkk').checked;
    const kampanya = !!(window.$('reg-kampanya') && window.$('reg-kampanya').checked); // isteğe bağlı
    const whatsapp = !!(window.$('reg-whatsapp') && window.$('reg-whatsapp').checked); // isteğe bağlı
    
    const cleanPhone = phone.replace(/\s/g, '');
    if (!name || !email || !pass) {
        window.showError('reg-error', 'Lütfen tüm alanları doldurun.');
        return;
    }
    // Telefon isteğe bağlı: boş (ya da sadece "05") geçer; yazıldıysa 11 hane olmalı
    if (cleanPhone && cleanPhone !== '05' && cleanPhone.length !== 11) {
        window.showError('reg-error', 'Telefon numarası 11 haneli olmalıdır.');
        return;
    }

    window.$('btn-register').textContent = 'Kayıt olunuyor...';
    window.$('btn-register').disabled = true;

    try {
      const res = await window.authRegister(name, email, phone, pass, kvkk, kampanya, whatsapp);
      if (res.error) {
        window.showError('reg-error', res.error);
      } else if (res.pending) {
        window.showVerifyForm();
        window.showToast('toast-heart', res.message || '📧 Onay kodu mail adresinize gönderildi.');
      } else if (res.user) {
         window.showToast('toast-heart', '✅ Kayıt başarılı!');
         window.updateUserUI(res.user);
         window.renderHome(res.user, window.gameState, window.startChapter);
      }
    } catch (e) {
      console.error('Registration error:', e);
      window.showError('reg-error', 'Bir bağlantı hatası oluştu. Lütfen tekrar deneyin.');
    } finally {
      window.$('btn-register').textContent = 'Hemen Hesap Oluştur';
      window.$('btn-register').disabled = false;
    }
  });

  on('btn-verify-confirm', 'click', async () => {
    window.clearErrors();
    const code = window.$('verify-code').value.trim();
    if (!code) return window.showError('verify-error', 'Lütfen onay kodunu giriniz.');
    
    window.$('btn-verify-confirm').textContent = 'Onaylanıyor...';
    window.$('btn-verify-confirm').disabled = true;

    try {
      const res = await window.authVerifyCode(code);
      if (res.error) {
        window.showError('verify-error', res.error);
      } else {
        window.showToast('toast-heart', '✅ Hesabınız onaylandı! Hoş geldiniz.');
        window.updateUserUI(res.user);
        window.renderHome(res.user, window.gameState, window.startChapter);
      }
    } catch (e) {
      window.showError('verify-error', 'Doğrulama sırasında bir hata oluştu.');
    } finally {
      window.$('btn-verify-confirm').textContent = 'Hesabı Onayla';
      window.$('btn-verify-confirm').disabled = false;
    }
  });

  // --- Phone Mask Logic ---
  const phoneInput = window.$('reg-phone');
  if (phoneInput) {
    phoneInput.addEventListener('focus', () => {
      if (!phoneInput.value) phoneInput.value = '05';
    });

    phoneInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, ''); // Only digits
      
      // Force start with 05
      if (!value.startsWith('05')) {
          value = '05' + value;
      }
      
      // Limit to 11 digits
      value = value.substring(0, 11);
      
      // Format: 05XX XXX XX XX
      let formatted = '';
      for (let i = 0; i < value.length; i++) {
        if (i === 4 || i === 7 || i === 9) formatted += ' ';
        formatted += value[i];
      }
      
      e.target.value = formatted.trim();
    });

    phoneInput.addEventListener('blur', () => {
        if (phoneInput.value === '05') phoneInput.value = '';
    });
  }

  on('btn-resend-code', 'click', async () => {
    const res = await window.authResendCode();
    if (res.error) {
      window.showToast('toast-heart', '❌ ' + res.error);
    } else {
      window.showToast('toast-heart', '📧 Onay maili tekrar gönderildi.');
    }
  });

  document.querySelectorAll('.toggle-pw').forEach(btn => {
    btn.addEventListener('click', () => {
      const inp = window.$(btn.dataset.target);
      if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
    });
  });

  on('btn-back', 'click', () => window.renderHome(window.getCurrentUser(), window.gameState, window.startChapter));
  on('btn-avatar', 'click', window.openDrawer);
  on('drawer-kampanya', 'change', async (e) => {
    const kutu = e.target;
    const istenen = kutu.checked;
    kutu.disabled = true;
    const res = await window.kampanyaIzniAyarla(istenen);
    kutu.disabled = false;
    const not = window.$('drawer-kampanya-not');
    if (res.error) {
      kutu.checked = !istenen;
      if (not) { not.textContent = 'Kaydedilemedi, lütfen tekrar deneyin.'; window.show(not); }
    } else if (not) {
      not.textContent = istenen ? 'Kampanya e-postalarına izin verdiniz.' : 'Kampanya e-postaları kapatıldı.';
      window.show(not);
    }
    if (!res.error && window.kampanyaTarihiYaz) window.kampanyaTarihiYaz(istenen, new Date().toISOString());
  });

  on('drawer-whatsapp', 'change', async (e) => {
    const kutu = e.target;
    const istenen = kutu.checked;
    kutu.disabled = true;
    const res = await window.whatsappIzniAyarla(istenen);
    kutu.disabled = false;
    const not = window.$('drawer-whatsapp-not');
    if (res.error) {
      kutu.checked = !istenen;
      if (not) { not.textContent = 'Kaydedilemedi, lütfen tekrar deneyin.'; window.show(not); }
    } else if (not) {
      const u = window.getCurrentUser && window.getCurrentUser();
      const telYok = istenen && !(u && u.phone);
      not.textContent = !istenen ? 'WhatsApp mesajları kapatıldı.'
        : telYok ? 'İzin verdiniz. Mesaj alabilmek için Kişisel Bilgilerim bölümüne telefon numaranızı yazın.'
        : 'WhatsApp mesajlarına izin verdiniz.';
      window.show(not);
    }
    if (!res.error && window.whatsappTarihiYaz) window.whatsappTarihiYaz(istenen, new Date().toISOString());
  });

  // Profil menüsü
  on('btn-menu-bilgiler', 'click', () => window.drawerPaneliAc('bilgiler'));
  on('btn-menu-sifre', 'click', () => window.drawerPaneliAc('sifre'));
  on('btn-menu-onaylar', 'click', () => window.drawerPaneliAc('onaylar'));
  on('btn-drawer-geri', 'click', () => window.drawerPaneliAc('ana'));

  const profilMesaj = (id, metin, basarili) => {
    const el = window.$(id);
    if (!el) return;
    el.textContent = metin;
    el.classList.toggle('basarili', !!basarili);
    window.show(el);
  };

  const profilTel = window.$('profil-telefon');
  if (profilTel) {
    profilTel.addEventListener('focus', () => { if (!profilTel.value) profilTel.value = '05'; });
    profilTel.addEventListener('input', () => {
      let v = profilTel.value.replace(/\D/g, '');
      if (v && !v.startsWith('05')) v = '05' + v;
      profilTel.value = window.telefonBicimle(v);
    });
    profilTel.addEventListener('blur', () => { if (profilTel.value === '05') profilTel.value = ''; });
  }

  on('btn-profil-kaydet', 'click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    const res = await window.profilBilgileriniKaydet(window.$('profil-ad').value, window.$('profil-telefon').value);
    btn.disabled = false;
    if (res.error) return profilMesaj('profil-bilgi-mesaj', res.error);
    if (res.user && window.updateUserUI) window.updateUserUI(res.user);
    profilMesaj('profil-bilgi-mesaj', 'Bilgileriniz kaydedildi. ✅', true);
  });

  on('btn-profil-sifre', 'click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    const res = await window.profilSifreDegistir(
      window.$('profil-sifre-mevcut').value, window.$('profil-sifre-yeni').value, window.$('profil-sifre-tekrar').value);
    btn.disabled = false;
    if (res.error) return profilMesaj('profil-sifre-mesaj', res.error);
    ['profil-sifre-mevcut', 'profil-sifre-yeni', 'profil-sifre-tekrar'].forEach(id => { window.$(id).value = ''; });
    profilMesaj('profil-sifre-mesaj', 'Şifreniz değiştirildi. ✅', true);
  });
  on('btn-close-drawer', 'click', window.closeDrawer);
  on('drawer-overlay', 'click', window.closeDrawer);
  
  on('btn-logout', 'click', async () => {
    if (window.Oturum) { await window.Oturum.nabiz(true); window.Oturum.durdur(); }
    try {
      if (window.supabase && window.supabase.auth) {
        await window.supabase.auth.signOut();
      }
    } catch(e) {}
    window.clearCurrentUser();
    window.hide(window.$('app-header'));
    window.closeDrawer();
    window.showScreen('auth');
    window.showLoginForm();
  });

  // Üst menüden dil değiştirme
  on('btn-lang-switch', 'click', e => { e.stopPropagation(); window.dilMenusunuAc(); });
  document.querySelectorAll('.lang-menu-item').forEach(b => b.addEventListener('click', () => window.dilDegistir(b.dataset.lang)));
  document.addEventListener('click', e => {
    const m = window.$('lang-menu');
    if (m && !m.classList.contains('hidden') && !m.contains(e.target)) window.dilMenusunuAc(false);
  });

  on('btn-go-home', 'click', () => window.renderHome(window.getCurrentUser(), window.gameState, window.startChapter));
  on('btn-continue-transition', 'click', () => {
    window.gameState.currentBatch++;
    window.startLearnPhase();
  });
  on('btn-retry', 'click', () => window.startChapter(window.gameState.chapterId));

  on('btn-quiz-replay', 'click', () => window.replayQuestion());
  on('btn-next-card', 'click', window.nextCard);
  on('btn-prev-card', 'click', window.prevCard);
  // btn-speak-word: ui.js her kartta kendi okumasını bağlar (soru-cevapta soru ve cevabı ayrı okur).

  document.addEventListener('click', window.unlockAudio, { once: false });
  document.addEventListener('touchstart', window.unlockAudio, { once: false });
};


// Öğretilebilen diller (js/ceviri-kur.js de aynı listeyi kullanır)
window.HEDEF_DILLER = window.HEDEF_DILLER || {
  en: { kod: 'en-US', bayrak: '🇬🇧', ad: 'English', tr: 'İngilizce' },
  it: { kod: 'it-IT', bayrak: '🇮🇹', ad: 'Italiano', tr: 'İtalyanca' },
  de: { kod: 'de-DE', bayrak: '🇩🇪', ad: 'Deutsch', tr: 'Almanca' }
};
const DILLER = window.HEDEF_DILLER;

// Giriş ekranındaki dil düğmesini seçili dile göre yazar.
window.updateAuthLang = function() {
  const dil = DILLER[localStorage.getItem(window.STORAGE.LANG)] || DILLER.en;
  const bayrak = window.$('auth-lang-flag');
  const ad = window.$('auth-lang-name');
  if (bayrak) bayrak.textContent = dil.bayrak;
  if (ad) ad.textContent = dil.ad;
};

// Dil seçim ekranı: daha önce dil seçildiyse onu işaretler ve "Geri" düğmesini gösterir.
// Dil kartlarındaki bölüm sayısını verilerden yazar (yeni bölüm eklenince kendiliğinden güncellenir).
window.bolumSayilariniYaz = function() {
  document.querySelectorAll('.lang-card').forEach(k => {
    const yer = k.querySelector('.lang-bolum-sayisi');
    const v = window.dilVerisi ? window.dilVerisi(k.dataset.lang) : null;
    if (yer && v && v.chapters && v.chapters.length) yer.textContent = v.chapters.length;
  });
  // Tanıtım sayfası (landing): dil kartları ve tam paketteki bölüm sayısı
  document.querySelectorAll('.lp-dil').forEach(k => {
    const yer = k.querySelector('.lp-bolum-sayisi');
    const v = window.dilVerisi ? window.dilVerisi(k.dataset.dil) : null;
    if (yer && v && v.chapters && v.chapters.length) yer.textContent = v.chapters.length;
  });
  const en = window.dilVerisi ? window.dilVerisi('en') : null;
  if (en && en.chapters && en.chapters.length) document.querySelectorAll('.lp-toplam-bolum').forEach(y => { y.textContent = en.chapters.length; });
};
document.addEventListener('DOMContentLoaded', () => window.bolumSayilariniYaz());

window.openLanguageSelect = function() {
  window.bolumSayilariniYaz();
  const secili = localStorage.getItem(window.STORAGE.LANG);
  document.querySelectorAll('.lang-card').forEach(k => k.classList.toggle('selected', k.dataset.lang === secili));
  const geri = window.$('btn-lang-back');
  if (geri) geri.classList.toggle('hidden', !secili);
  window.showScreen('language-select');
};

// Seçili dilin bölümlerini etkinleştirir (İngilizce, İtalyanca, Almanca)
window.dilVerisiniYukle = function(lang) {
  const v = window.dilVerisi ? window.dilVerisi(lang)
    : { data: window.__ORIGINAL_EN_DATA || window.CHAPTER_DATA, chapters: window.__ORIGINAL_EN_CHAPTERS || window.CHAPTERS };
  window.CHAPTER_DATA = v.data;
  window.CHAPTERS = v.chapters;
  if (window.dilDuzmesiniYaz) window.dilDuzmesiniYaz();
};

// Üst menüdeki dil düğmesi: oturumu kapatmadan öğrenilen dili değiştirir.
window.dilDuzmesiniYaz = function() {
  const d = DILLER[window.hedefDil ? window.hedefDil() : 'en'] || DILLER.en;
  const b = window.$('btn-lang-switch');
  if (b) { b.textContent = d.bayrak; b.title = 'Dil: ' + d.ad; }
  document.querySelectorAll('.lang-menu-item').forEach(k => k.classList.toggle('selected', k.dataset.lang === (window.hedefDil ? window.hedefDil() : 'en')));
};
window.dilMenusunuAc = function(acik) {
  const m = window.$('lang-menu');
  if (!m) return;
  const ac = acik === undefined ? m.classList.contains('hidden') : acik;
  m.classList.toggle('hidden', !ac);
  if (ac) window.dilDuzmesiniYaz();
};
window.dilDegistir = function(lang) {
  window.dilMenusunuAc(false);
  if (!DILLER[lang] || lang === window.hedefDil()) return;
  if (window.stopSpeech) window.stopSpeech();
  if (window.stopTimer) window.stopTimer();
  window.gameState.targetLanguage = lang;
  localStorage.setItem(window.STORAGE.LANG, lang);
  window._sabitSesler = {};
  window.gameState.homePage = null;   // haritayı bu dilin kaldığı sayfadan aç
  window.dilVerisiniYukle(lang);
  window.dilDuzmesiniYaz();
  if (window.updateAuthLang) window.updateAuthLang();
  const user = window.getCurrentUser && window.getCurrentUser();
  if (user) window.renderHome(user, window.gameState, window.startChapter);
  window.showToast('toast-heart', DILLER[lang].bayrak + ' ' + DILLER[lang].tr + ' seçildi');
};

window.selectLanguage = function(lang) {
  window.gameState.targetLanguage = lang;
  localStorage.setItem(window.STORAGE.LANG, lang);
  
  window.dilVerisiniYukle(lang);
  
  // Proceed to next step
  const seen = localStorage.getItem(window.STORAGE.ONBOARD);
  if (seen) {
    window.authFormunaDon();
  } else {
    window.showOnboarding();
  }
};

// Giriş ekranını en son açık olan forma göre açar (tanıtımdan "Ücretsiz başla" ile gelen kayıt formunu görür)
window.authFormunaDon = function() {
  window.showScreen('auth');
  if (window._sonAuthFormu === 'register') window.showRegisterForm();
  else window.showLoginForm();
};

window.init = function() {
  window.initEvents();
  const splash = window.$('splash-screen');
  const appEl = window.$('app');

  // Save original English data as default
  window.__ORIGINAL_EN_DATA = window.CHAPTER_DATA;
  window.__ORIGINAL_EN_CHAPTERS = window.CHAPTERS;

  setTimeout(async () => {
    if (appEl) {
      appEl.classList.remove('hidden');
      appEl.style.display = 'flex';
    }
    if (splash) {
      splash.classList.add('fade-out');
      setTimeout(() => splash.style.display = 'none', 600);
    }

    const lang = localStorage.getItem(window.STORAGE.LANG);
    if (!lang) {
      // Yeni ziyaretçi: önce tanıtım sayfası (orada müzik yok)
      if (window.landingGosterilsinMi && window.landingGosterilsinMi()) { window.landingGoster(); return; }
      window.openLanguageSelect();
      return;
    }

    // Restore language-specific data
    window.gameState.targetLanguage = lang;
    window.dilVerisiniYukle(lang);

    const user = window.authRestoreSession
      ? await window.authRestoreSession()
      : null;
    if (user && window.authIsRecovery && window.authIsRecovery()) {
      // Şifre sıfırlama linkiyle gelindi: önce yeni şifre iste.
      window.showScreen('auth');
      window.showResetForm(false);
    } else if (user) {
      // proflingo.com her açılışta tanıtımla açılır (Berker 2026-12-10); "Zaten hesabım var" uygulamaya geçirir
      if (window.landingGosterilsinMi && window.landingGosterilsinMi()) {
        window._landingKullanici = user;
        window.landingGoster();
      } else {
        window.anaEkranaGec(user);
      }
    } else {
      const seen = localStorage.getItem(window.STORAGE.ONBOARD);
      const bekleyen = window.authHasPending && window.authHasPending();
      if (!bekleyen && window.landingGosterilsinMi && window.landingGosterilsinMi()) {
        window.showScreen('auth');           // tanıtımın arkasında giriş ekranı hazır dursun
        window.showLoginForm();
        window.landingGoster();
      } else if (seen) {
        window.showScreen('auth');
        if (window.authHasPending && window.authHasPending()) window.showVerifyForm();
        else window.showLoginForm();
      } else {
        window.showOnboarding();
      }
    }
  }, 1200);

  window.__lvLoaded = true;
};

// Giriş/açılış sonrası: şifre 6 aydan eskiyse önce yenileme ekranı, değilse ana ekran
window.anaEkranaGec = function(user) {
  let sonra = false;
  try { sonra = sessionStorage.getItem('lv_sifre_sonra') === '1'; } catch (e) {}
  // Eski kurallı şifre: değiştirmeden devam edilemez ("Daha sonra" yok)
  if (user && user.sifreZorunlu) {
    window.showScreen('auth');
    window.showResetForm(false, true, true);
    return;
  }
  if (user && user.sifreYenile && !sonra) {
    window.showScreen('auth');
    window.showResetForm(false, true);
    return;
  }
  if (!user) { window.showScreen('auth'); window.showLoginForm(); return; }
  window.updateUserUI(user);
  window.showHeader();
  window.renderHome(user, window.gameState, window.startChapter);
};

// Only init once
let initialized = false;
function safeInit() {
  if (initialized) return;
  initialized = true;
  window.init();
}

document.addEventListener('DOMContentLoaded', safeInit);
if (document.readyState !== 'loading') safeInit();
