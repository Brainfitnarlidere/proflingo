'use strict';

/**
 * Supabase Auth Integration
 *
 * Şifreler Supabase Auth tarafından (hash'lenmiş olarak) tutulur; profiles
 * tablosunda şifre saklanmaz. profiles satırına sadece sahibi erişebilir (RLS).
 * Veritabanı tarafındaki ayarlar için: supabase/auth_fix.sql
 */

const PENDING_KEY = 'pending_user';
const RESET_KEY = 'pending_reset';

// E-postadaki şifre sıfırlama linkiyle gelindiyse adres çubuğunda type=recovery olur;
// supabase-js ayrıca PASSWORD_RECOVERY olayı yayınlar.
// (Bu dosya supabase.js'ten önce çalışır; dinleyici authRestoreSession içinde bağlanır.)
let recoveryMode = /type=recovery/.test(window.location.hash || '');
let recoveryWatched = false;
function watchRecovery() {
  if (recoveryWatched) return;
  recoveryWatched = true;
  try {
    window.supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') recoveryMode = true;
    });
  } catch (e) {}
}
window.authIsRecovery = function() { return recoveryMode; };

// 6 ayda bir şifre yenileme: giriş yapmış kullanıcı kod girmeden yeni şifre belirler.
const SIFRE_YENILEME_GUN = 182;
let sureModu = false;
window.authSifreSuresiModu = function(acik) { sureModu = !!acik; };

// Şifre en son ne zaman kondu? (supabase/sifre_kurallari.sql → sifre_yasi)
// SQL henüz kurulmadıysa ya da bağlantı yoksa sessizce "yenileme gerekmez" sayılır.
async function sifreYenilemeGerekli() {
  try {
    const { data, error } = await window.supabase.rpc('sifre_yasi');
    if (error || !data) return false;
    return Number(data.gun) >= SIFRE_YENILEME_GUN;
  } catch (e) { return false; }
}

// Yeni şifre son 3 şifreden biri mi? (sadece hash'lerle sunucuda karşılaştırılır)
async function sifreDahaOnceKullanildi(sifre) {
  try {
    const { data, error } = await window.supabase.rpc('sifre_daha_once_kullanildi', { p_sifre: sifre });
    return !error && data === true;
  } catch (e) { return false; }
}

function normEmail(email) {
  return String(email || '').trim().toLowerCase();
}

// Şifre kuralı (2026-12-02): en az 8 karakter; en az bir küçük harf, bir büyük harf, bir rakam
// ve bir standart (ASCII) noktalama işareti ZORUNLU. Türkçe harfler, boşluk ve emoji kabul edilmez
// (başka klavyede giriş yaparken sorun çıkarmasın). Supabase (bcrypt) en fazla 72 karakter alır.
// Bu kurala uyan şifre konunca kullanıcının bilgisine sifre_kurali: 2 yazılır; eski kurallı şifresi
// olanlar girişte şifrelerini değiştirmeye yönlendirilir (bkz. finishLogin, anaEkranaGec).
const SIFRE_ISARETLER = "!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~";
const SIFRE_KURAL_SURUMU = 2;
function sifreKontrol(password) {
  const p = String(password || '');
  if (p.length < 8) return 'Şifre en az 8 karakter olmalı.';
  if (p.length > 72) return 'Şifre en fazla 72 karakter olabilir.';
  if (/\s/.test(p)) return 'Şifrede boşluk kullanılamaz.';
  if (/[çğıöşüÇĞİÖŞÜ]/.test(p)) return 'Şifrede Türkçe harf (ç, ğ, ı, ö, ş, ü) kullanılamaz.';
  for (const ch of p) {
    if (!/[A-Za-z0-9]/.test(ch) && !SIFRE_ISARETLER.includes(ch)) {
      return 'Şifrede "' + ch + '" kullanılamaz. Harf, rakam ve ! @ # $ % gibi işaretler kullanabilirsiniz.';
    }
  }
  const eksik = [];
  if (!/[a-z]/.test(p)) eksik.push('bir küçük harf');
  if (!/[A-Z]/.test(p)) eksik.push('bir büyük harf');
  if (!/[0-9]/.test(p)) eksik.push('bir rakam');
  if (![...p].some(ch => SIFRE_ISARETLER.includes(ch))) eksik.push('bir noktalama işareti (! @ # $ % . - _ gibi)');
  if (eksik.length) return 'Şifrede en az ' + eksik.join(', ') + ' olmalı.';
  return null;
}
window.sifreKontrol = sifreKontrol;

function trError(err) {
  const msg = (err && err.message) || String(err || '');
  if (/invalid login credentials/i.test(msg)) return 'E-posta veya şifre hatalı.';
  if (/email not confirmed/i.test(msg)) return 'E-posta adresiniz henüz onaylanmadı.';
  if (/already registered|already been registered/i.test(msg)) return 'Bu e-posta adresi zaten kayıtlı. Giriş yapmayı deneyin.';
  if (/token has expired|invalid.*token|otp/i.test(msg)) return 'Kod hatalı veya süresi dolmuş. Yeni kod isteyebilirsiniz.';
  if (/rate limit|too many/i.test(msg)) return 'Çok fazla deneme yapıldı. Lütfen biraz sonra tekrar deneyin.';
  if (/password/i.test(msg) && /at least one character of each|weak/i.test(msg)) return 'Şifre yeterince güçlü değil. Büyük harf, küçük harf, rakam ve işaret eklemeyi deneyin.';
  if (/password/i.test(msg) && /characters|short/i.test(msg)) return 'Şifre en az 8 karakter olmalı.';
  return msg || 'Bir hata oluştu. Lütfen tekrar deneyin.';
}

function setPending(email) {
  try { localStorage.setItem(PENDING_KEY, JSON.stringify({ email: normEmail(email) })); } catch (e) {}
}
function getPending() {
  try { return JSON.parse(localStorage.getItem(PENDING_KEY)); } catch (e) { return null; }
}
function clearPending() {
  try { localStorage.removeItem(PENDING_KEY); } catch (e) {}
}

// Oturum açmış kullanıcının profilini getirir; yoksa oluşturur.
async function loadOrCreateProfile(authUser) {
  const meta = authUser.user_metadata || {};

  let { data: profile, error } = await window.supabase
    .from('profiles')
    .select('*')
    .eq('id', authUser.id)
    .maybeSingle();

  if (error) {
    // Ağ/izin hatası: profil yok sanıp sıfır XP ile devam edersek bir sonraki
    // kayıtta gerçek XP'nin üzerine yazarız. Önbellekteki kaydı kullan.
    console.error('Profile fetch error:', error);
    const cached = window.getCurrentUser && window.getCurrentUser();
    if (cached && String(cached.id) === String(authUser.id)) return cached;
    throw new Error('Profil yüklenemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.');
  }

  if (!profile) {
    // Normalde veritabanı tetikleyicisi oluşturur; yoksa burada oluşturuyoruz.
    // Sadece insert: tarayıcının profil satırını güncelleme yetkisi kısıtlıdır.
    const res = await window.supabase
      .from('profiles')
      .insert({
        id: authUser.id,
        email: normEmail(authUser.email),
        name: meta.full_name || null,
        phone: meta.phone || null
      })
      .select()
      .maybeSingle();
    if (res.error) console.error('Profile create error:', res.error);
    profile = res.data;
  }

  return window.profileToUser(profile, authUser);
}

// Veritabanı satırını uygulamanın kullanıcı nesnesine çevirir.
window.profileToUser = function(profile, authUser) {
  const meta = (authUser && authUser.user_metadata) || {};
  return {
    id: profile?.id || authUser?.id,
    email: authUser?.email || profile?.email || '',
    name: profile?.name || meta.full_name || 'Kullanıcı',
    phone: profile?.phone || meta.phone || '',
    xp: profile?.xp || 0,
    streak: profile?.streak || 0,
    rewards: profile?.rewards || [],
    completedChapters: profile?.completed_chapters || [],
    lastPracticeDate: profile?.last_practice_date || null
  };
};

// Şifresi yeni kurala (sifre_kurali: 2) uyuyor mu? Girişte yazılan şifre biliniyorsa ona bakılır;
// kurala uyuyorsa işaret konur ve kullanıcı rahatsız edilmez. Bilinmiyorsa (açılışta oturumla
// gelindi) ve işaret yoksa kullanıcı şifresini değiştirmeye yönlendirilir.
async function sifreKuralaUygunMu(authUser, girilenSifre) {
  const meta = (authUser && authUser.user_metadata) || {};
  if (Number(meta.sifre_kurali) >= SIFRE_KURAL_SURUMU) return true;
  if (girilenSifre && !sifreKontrol(girilenSifre)) {
    try { await window.supabase.auth.updateUser({ data: { sifre_kurali: SIFRE_KURAL_SURUMU } }); } catch (e) {}
    return true;
  }
  return false;
}

async function finishLogin(authUser, tur, girilenSifre) {
  const user = await loadOrCreateProfile(authUser);
  clearPending();
  window.saveCurrentUser(user);
  if (window.Oturum) window.Oturum.baslat(tur || 'giris'); // giriş zamanı ve aktif süre
  user.sifreZorunlu = !(await sifreKuralaUygunMu(authUser, girilenSifre));
  user.sifreYenile = user.sifreZorunlu || await sifreYenilemeGerekli();
  return user;
}

window.authLogin = async function(email, password) {
  email = normEmail(email);
  if (!email || !password) return { error: 'E-posta ve şifre zorunludur.' };

  const { data, error } = await window.supabase.auth.signInWithPassword({ email, password });

  if (error) {
    if (/email not confirmed/i.test(error.message || '')) {
      setPending(email);
      await window.supabase.auth.resend({ type: 'signup', email }).catch(() => {});
      return { pending: true, message: '📧 Hesabınızı onaylamanız gerekiyor. Onay kodu e-postanıza tekrar gönderildi.' };
    }
    return { error: trError(error) };
  }

  try {
    return { user: await finishLogin(data.user, 'giris', password) };
  } catch (e) {
    return { error: e.message };
  }
};

// Kampanya e-postası izni (isteğe bağlı, açık rıza). Metin değişirse sürüm tarihi güncellenir.
const KAMPANYA_METIN_SURUMU = '2026-12-10';

window.authRegister = async function(name, email, phone, password, kvkk, kampanya = false, whatsapp = false) {
  email = normEmail(email);
  if (!name.trim()) return { error: 'Ad Soyad zorunludur.' };
  if (!email.includes('@')) return { error: 'Geçerli bir e-posta girin.' };
  // Telefon isteğe bağlı (yasal metinlerle uyumlu). Yazıldıysa 05XX XXX XX XX biçiminde 11 hane olmalı.
  const telefon = String(phone || '').replace(/\D/g, '');
  if (telefon && telefon !== '05' && telefon.length !== 11) return { error: 'Telefon numarası 05XX XXX XX XX biçiminde olmalı ya da boş bırakılmalı.' };
  const sifreHata = sifreKontrol(password);
  if (sifreHata) return { error: sifreHata };
  if (!kvkk) return { error: 'Lütfen KVKK ve Gizlilik Politikası\'nı onaylayın.' };

  const { data, error } = await window.supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: window.location.origin + window.location.pathname,
      data: {
        full_name: name.trim(),
        phone: (telefon && telefon !== '05') ? telefon : null,
        kvkk_accepted_at: new Date().toISOString(),
        sifre_kurali: SIFRE_KURAL_SURUMU,
        kampanya_eposta: !!kampanya,
        kampanya_onay_tarihi: kampanya ? new Date().toISOString() : null,
        kampanya_onay_kaynagi: 'kayit_formu',
        kampanya_metin_surumu: KAMPANYA_METIN_SURUMU,
        kampanya_whatsapp: !!whatsapp,
        whatsapp_onay_tarihi: whatsapp ? new Date().toISOString() : null,
        whatsapp_onay_kaynagi: 'kayit_formu'
      }
    }
  });

  if (error) return { error: trError(error) };

  // E-posta onayı açıkken kayıtlı bir adres tekrar denenirse Supabase
  // hata vermez, kimliği boş bir kullanıcı döner.
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    return { error: 'Bu e-posta adresi zaten kayıtlı. Giriş yapmayı deneyin.' };
  }

  if (data.session && data.user) {
    // E-posta onayı kapalıysa doğrudan giriş yapılır.
    try {
      return { user: await finishLogin(data.user) };
    } catch (e) {
      return { error: e.message };
    }
  }

  setPending(email);
  return { pending: true, message: '📧 Onay kodu e-posta adresinize gönderildi.' };
};

window.authVerifyCode = async function(inputCode) {
  const pending = getPending();
  if (!pending || !pending.email) return { error: 'Bekleyen kayıt bulunamadı. Lütfen giriş yapmayı deneyin.' };

  const token = String(inputCode || '').replace(/\s/g, '');
  // Supabase kod uzunluğu ayardan 6-10 hane olabilir.
  if (!/^\d{6,10}$/.test(token)) return { error: 'Lütfen e-postadaki kodu eksiksiz girin.' };

  const { data, error } = await window.supabase.auth.verifyOtp({
    email: pending.email,
    token,
    type: 'signup'
  });

  if (error) return { error: trError(error) };
  if (!data.user) return { error: 'Doğrulama tamamlanamadı. Lütfen tekrar deneyin.' };

  try {
    return { user: await finishLogin(data.user) };
  } catch (e) {
    return { error: e.message };
  }
};

window.authResendCode = async function() {
  const pending = getPending();
  if (!pending || !pending.email) return { error: 'Bekleyen kayıt bulunamadı.' };

  const { error } = await window.supabase.auth.resend({ type: 'signup', email: pending.email });
  if (error) return { error: trError(error) };
  return { success: true };
};

// Uygulama açılırken çağrılır: geçerli bir Supabase oturumu varsa kullanıcıyı
// döndürür, yoksa yerel kaydı temizler. (E-postadaki onay linkine tıklanınca
// gelen oturum da burada yakalanır.)
window.authRestoreSession = async function() {
  watchRecovery();
  try {
    const { data } = await window.supabase.auth.getSession();
    if (data && data.session && data.session.user) {
      return await finishLogin(data.session.user, 'acilis');
    }
  } catch (e) {
    console.error('Session restore error:', e);
  }
  window.clearCurrentUser();
  return null;
};

// --- Şifre sıfırlama ---
// Supabase "Reset Password" e-postası gönderir. Şablonda {{ .Token }} varsa kullanıcı
// kodu girer; linke tıklarsa site type=recovery ile açılır ve sadece yeni şifre sorulur.
window.authSendReset = async function(email) {
  email = normEmail(email);
  if (!email.includes('@')) return { error: 'Geçerli bir e-posta girin.' };
  const { error } = await window.supabase.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + window.location.pathname
  });
  if (error) return { error: trError(error) };
  try { localStorage.setItem(RESET_KEY, email); } catch (e) {}
  // Adres kayıtlı olmasa da aynı yanıt verilir (kayıtlı e-postalar dışarıdan öğrenilemesin).
  return { success: true, message: '📧 Kayıtlı bir hesapsa sıfırlama kodu e-postanıza gönderildi.' };
};

window.authResendReset = async function() {
  let email = null;
  try { email = localStorage.getItem(RESET_KEY); } catch (e) {}
  if (!email) return { error: 'Önce e-posta adresinizi girin.' };
  return window.authSendReset(email);
};

window.authConfirmReset = async function(inputCode, newPassword) {
  newPassword = String(newPassword || '');
  const sifreHata = sifreKontrol(newPassword);
  if (sifreHata) return { error: sifreHata };

  if (!recoveryMode && !sureModu) {
    let email = null;
    try { email = localStorage.getItem(RESET_KEY); } catch (e) {}
    if (!email) return { error: 'Sıfırlama isteği bulunamadı. Lütfen tekrar kod isteyin.' };
    const token = String(inputCode || '').replace(/\s/g, '');
    if (!/^\d{6,10}$/.test(token)) return { error: 'Lütfen e-postadaki kodu eksiksiz girin.' };
    const { error } = await window.supabase.auth.verifyOtp({ email, token, type: 'recovery' });
    if (error) return { error: trError(error) };
    recoveryMode = true; // kod kullanıldı; şifre reddedilirse tekrar kod istenmesin
  }

  const ESKI_SIFRE = 'Bu şifreyi son 3 şifrenizden birinde kullandınız. Lütfen farklı bir şifre seçin.';
  if (await sifreDahaOnceKullanildi(newPassword)) return { error: ESKI_SIFRE };

  const { data, error } = await window.supabase.auth.updateUser({ password: newPassword, data: { sifre_kurali: SIFRE_KURAL_SURUMU } });
  if (error) {
    if (/different from the old|same.*password/i.test(error.message || '')) {
      return { error: ESKI_SIFRE };
    }
    return { error: trError(error) };
  }
  recoveryMode = false;
  sureModu = false;
  try { localStorage.removeItem(RESET_KEY); } catch (e) {}
  if (window.location.hash) {
    try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) {}
  }
  try {
    return { user: await finishLogin(data.user, 'giris') };
  } catch (e) {
    return { error: e.message };
  }
};

window.authHasPending = function() {
  const p = getPending();
  return !!(p && p.email);
};

// Profil çekmecesindeki "Kampanya e-postaları" anahtarı: izin verme / geri alma
window.kampanyaIzniAyarla = async function(acik) {
  const simdi = new Date().toISOString();
  const data = acik
    ? { kampanya_eposta: true, kampanya_onay_tarihi: simdi, kampanya_onay_kaynagi: 'profil', kampanya_metin_surumu: KAMPANYA_METIN_SURUMU }
    : { kampanya_eposta: false, kampanya_ret_tarihi: simdi };
  try {
    const { error } = await window.supabase.auth.updateUser({ data });
    return error ? { error: error.message || 'hata' } : { ok: true };
  } catch (e) {
    return { error: e.message || 'hata' };
  }
};

// Profil çekmecesindeki "WhatsApp" anahtarı (hatırlatma ve kampanya mesajları)
window.whatsappIzniAyarla = async function(acik) {
  const simdi = new Date().toISOString();
  const data = acik
    ? { kampanya_whatsapp: true, whatsapp_onay_tarihi: simdi, whatsapp_onay_kaynagi: 'profil', kampanya_metin_surumu: KAMPANYA_METIN_SURUMU }
    : { kampanya_whatsapp: false, whatsapp_ret_tarihi: simdi };
  try {
    const { error } = await window.supabase.auth.updateUser({ data });
    return error ? { error: error.message || 'hata' } : { ok: true };
  } catch (e) {
    return { error: e.message || 'hata' };
  }
};

// Anahtarın durumunu oturumdaki kullanıcı bilgisinden okur
window.kampanyaAnahtariniYenile = async function() {
  const kutu = document.getElementById('drawer-kampanya');
  if (!kutu || !window.supabase) return;
  try {
    const { data } = await window.supabase.auth.getSession();
    const md = (data && data.session && data.session.user && data.session.user.user_metadata) || {};
    kutu.checked = md.kampanya_eposta === true;
  } catch (e) {}
};

// ── Profil menüsü (2026-12-07): kişisel bilgiler, şifre değiştirme, onaylarım ──

// Oturumdaki kullanıcının Supabase bilgisi (user_metadata dahil)
async function oturumKullanicisi() {
  try {
    const { data } = await window.supabase.auth.getSession();
    return (data && data.session && data.session.user) || null;
  } catch (e) { return null; }
}

// Ad soyad ve telefon: profiles satırı (izinli sütunlar: name, phone) + user_metadata
window.profilBilgileriniKaydet = async function(ad, telefonGirdi) {
  ad = String(ad || '').trim().replace(/\s+/g, ' ');
  if (!ad) return { error: 'Ad Soyad zorunludur.' };
  if (ad.length > 80) return { error: 'Ad Soyad en fazla 80 karakter olabilir.' };
  let telefon = String(telefonGirdi || '').replace(/\D/g, '');
  if (telefon === '05') telefon = '';
  if (telefon && telefon.length !== 11) return { error: 'Telefon numarası 05XX XXX XX XX biçiminde olmalı ya da boş bırakılmalı.' };
  const authUser = await oturumKullanicisi();
  if (!authUser) return { error: 'Oturumunuz kapanmış. Lütfen tekrar giriş yapın.' };
  try {
    const { error } = await window.supabase.from('profiles')
      .update({ name: ad, phone: telefon || null }).eq('id', authUser.id);
    if (error) return { error: 'Kaydedilemedi, lütfen tekrar deneyin.' };
    await window.supabase.auth.updateUser({ data: { full_name: ad, phone: telefon || null } });
  } catch (e) {
    return { error: 'Kaydedilemedi, lütfen tekrar deneyin.' };
  }
  const user = window.getCurrentUser && window.getCurrentUser();
  if (user) { user.name = ad; user.phone = telefon; window.saveCurrentUser(user); }
  return { ok: true, user };
};

// Giriş yapmış kullanıcı şifresini değiştirir: önce mevcut şifre doğrulanır,
// yeni şifre kayıttaki kurala (sifreKontrol) ve son-3-şifre kuralına uymalı.
window.profilSifreDegistir = async function(mevcut, yeni, tekrar) {
  mevcut = String(mevcut || ''); yeni = String(yeni || ''); tekrar = String(tekrar || '');
  if (!mevcut) return { error: 'Mevcut şifrenizi girin.' };
  const kuralHata = sifreKontrol(yeni);
  if (kuralHata) return { error: kuralHata };
  if (yeni !== tekrar) return { error: 'Yeni şifreler birbiriyle aynı değil.' };
  const ESKI_SIFRE = 'Bu şifreyi son 3 şifrenizden birinde kullandınız. Lütfen farklı bir şifre seçin.';
  if (yeni === mevcut) return { error: ESKI_SIFRE };
  const authUser = await oturumKullanicisi();
  if (!authUser || !authUser.email) return { error: 'Oturumunuz kapanmış. Lütfen tekrar giriş yapın.' };
  const giris = await window.supabase.auth.signInWithPassword({ email: authUser.email, password: mevcut });
  if (giris.error) return { error: 'Mevcut şifreniz hatalı.' };
  if (await sifreDahaOnceKullanildi(yeni)) return { error: ESKI_SIFRE };
  const { error } = await window.supabase.auth.updateUser({ password: yeni, data: { sifre_kurali: SIFRE_KURAL_SURUMU } });
  if (error) {
    if (/different from the old|same.*password/i.test(error.message || '')) return { error: ESKI_SIFRE };
    return { error: trError(error) };
  }
  return { ok: true };
};

// Onaylarım ekranı için kayıtta/profilde verilen onaylar (sadece okunur)
window.onaylariGetir = async function() {
  const authUser = await oturumKullanicisi();
  const md = (authUser && authUser.user_metadata) || {};
  return {
    kayitTarihi: md.kvkk_accepted_at || (authUser && authUser.created_at) || null,
    kampanya: md.kampanya_eposta === true,
    kampanyaOnayTarihi: md.kampanya_onay_tarihi || null,
    kampanyaRetTarihi: md.kampanya_ret_tarihi || null,
    whatsapp: md.kampanya_whatsapp === true,
    whatsappOnayTarihi: md.whatsapp_onay_tarihi || null,
    whatsappRetTarihi: md.whatsapp_ret_tarihi || null,
    telefon: md.phone || ''
  };
};
