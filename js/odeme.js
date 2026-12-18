'use strict';
// Ücretli paketler (Berker 2026-12-10): bundan sonra kayıt olanlar (profiles.sinirli = true) ilk 3 bölümü
// ücretsiz oynar; sonrası için paket ya da kod gerekir. paket_45 → 1-45, paket_90 → hepsi.
// Eski üyeler (sinirli = false), admin ve SQL kurulmadan önce herkes sınırsızdır.
// Veritabanı: supabase/odeme_paketleri.sql. Ödeme sağlayıcısı yok: kişi telefonla ulaşır, Berker paketi elle açar.
(function () {
  const O = window.ODEME = {
    ucretsizBolum: 3,
    telefon: '0531 820 1470',
    telLink: 'tel:+905318201470',
    normal45: 2200,
    indirimli45: 950,
    normal90: 4400,
    fiyat90: 1250,
    // Teklif turları (Berker 2026-12-10). Tur = ödeme ekranını gördüğü uygulama girişi (aynı hesap, bu cihaz).
    // 1. giriş: 950 TL, 15 dk. 2. giriş: 800 TL, 10 dk, "son şans". 3. ve sonraki girişler: 950 TL, sayaç yok.
    // Sayaç bitince o girişte indirim kalkar, normal fiyat (2.200 TL) görünür.
    turlar: [
      { fiyat: 950, dk: 15 },
      { fiyat: 800, dk: 10, sonSans: true },
      { fiyat: 950, dk: 0 }
    ]
  };
  const yuzde = f => Math.round((O.normal45 - f) / O.normal45 * 100); // 950 → %57, 800 → %64

  const bugun = () => new Date().toISOString().slice(0, 10);

  // Profil satırındaki paket bilgilerini kullanıcı nesnesine ekle
  const eskiProfil = window.profileToUser;
  if (eskiProfil) {
    window.profileToUser = function (profile) {
      const u = eskiProfil.apply(this, arguments);
      if (profile && u) {
        u.sinirli = profile.sinirli === true;
        u.paket45 = profile.paket_45 === true;
        u.paket90 = profile.paket_90 === true;
        u.paketBitis = profile.paket_bitis || null;
      }
      return u;
    };
  }

  // Kullanıcının oynayabileceği son bölüm numarası (Infinity: sınır yok)
  window.bolumSiniri = function (user) {
    if (!user) return Infinity;
    if (window.adminMi && window.adminMi(user)) return Infinity;
    if (!user.sinirli) return Infinity;
    const aktif = !user.paketBitis || String(user.paketBitis).slice(0, 10) >= bugun();
    if (aktif && user.paket90) return Infinity;
    if (aktif && user.paket45) return 45;
    return O.ucretsizBolum;
  };

  // Bölüm açılmadan önce sınır kontrolü
  const eskiBaslat = window.startChapter;
  if (eskiBaslat) {
    window.startChapter = function (id) {
      const user = window.getCurrentUser && window.getCurrentUser();
      if (Number(id) > window.bolumSiniri(user)) { window.odemeEkraniAc(Number(id)); return; }
      return eskiBaslat.apply(this, arguments);
    };
  }

  // Ana sayfada sınır dışındaki bölümler kilitli; dokununca ödeme ekranı açılır
  const eskiRender = window.renderHome;
  if (eskiRender) {
    window.renderHome = function (user, state) {
      const r = eskiRender.apply(this, arguments);
      try {
        const sinir = window.bolumSiniri(user);
        if (sinir !== Infinity) {
          const sayfa = (state && state.homePage) || 1;
          const pinler = document.querySelectorAll('#journey .map-pin');
          pinler.forEach((pin, i) => {
            const ch = window.CHAPTERS[(sayfa - 1) * 7 + i];
            if (!ch || ch.id <= sinir) return;
            const yeni = pin.cloneNode(false); // eski tıklama dinleyicisi gitsin
            yeni.classList.remove('is-active', 'is-unlocked');
            yeni.classList.add('is-paketli');
            yeni.textContent = '🔒';
            yeni.addEventListener('click', () => window.odemeEkraniAc(ch.id));
            pin.replaceWith(yeni);
            const etiket = yeni.nextElementSibling;
            if (etiket && etiket.classList.contains('pin-label')) etiket.classList.add('pin-label-locked');
          });
          // 3. bölüm bitince ana sayfaya dönüşte ekran bir kez kendiliğinden açılır
          const biten = window.dilinBitenBolumleri ? window.dilinBitenBolumleri(user) : [];
          let gosterildi = false;
          try { gosterildi = sessionStorage.getItem('lv_odeme_gosterildi') === '1'; } catch (e) {}
          if (sinir === O.ucretsizBolum && biten.includes(O.ucretsizBolum) && !gosterildi) {
            setTimeout(() => {
              const ekran = document.querySelector('.screen:not(.hidden)');
              if (ekran && ekran.id === 'screen-home' && !document.querySelector('.sv-perde, #odeme-ekrani')) {
                window.odemeEkraniAc(O.ucretsizBolum + 1);
              }
            }, 700);
          }
        }
      } catch (e) { console.warn('ödeme kilidi:', e); }
      return r;
    };
  }

  const tl = n => n.toLocaleString('tr-TR') + ' TL';
  let sayacZamanlayici = null;

  function teklifAnahtari(user) { return 'lv_teklif_' + ((user && user.id) || 'misafir'); }
  // Bu sekme/uygulama açılışının kimliği: yeni giriş = yeni oturum
  function oturumKimligi() {
    try {
      let k = sessionStorage.getItem('lv_teklif_oturum');
      if (!k) { k = String(Date.now()) + Math.random().toString(36).slice(2, 7); sessionStorage.setItem('lv_teklif_oturum', k); }
      return k;
    } catch (e) { return 'yok'; }
  }
  // Bu girişteki teklif: { tur (0'dan), fiyat, dk, sonSans, bas }
  function teklifAl(user) {
    const anahtar = teklifAnahtari(user);
    let t = null;
    try { t = JSON.parse(localStorage.getItem(anahtar)); } catch (e) {}
    const oturum = oturumKimligi();
    if (!t || typeof t.tur !== 'number') t = { tur: 0, bas: Date.now(), oturum };
    else if (t.oturum !== oturum) t = { tur: t.tur + 1, bas: Date.now(), oturum };
    try { localStorage.setItem(anahtar, JSON.stringify(t)); } catch (e) {}
    const ayar = O.turlar[Math.min(t.tur, O.turlar.length - 1)];
    return Object.assign({}, ayar, { tur: t.tur, bas: t.bas });
  }
  function kalanSaniye(t) {
    if (!t.dk) return Infinity;
    return Math.max(0, Math.ceil((t.bas + t.dk * 60000 - Date.now()) / 1000));
  }
  window.odemeTeklifi = teklifAl;

  window.odemeEkraniKapat = function () {
    clearInterval(sayacZamanlayici); sayacZamanlayici = null;
    const el = document.getElementById('odeme-ekrani');
    if (el) el.remove();
  };

  window.odemeEkraniAc = function (bolumId) {
    window.odemeEkraniKapat();
    try { sessionStorage.setItem('lv_odeme_gosterildi', '1'); } catch (e) {}
    const user = window.getCurrentUser && window.getCurrentUser();
    const sinir = window.bolumSiniri(user);
    const ilk45Var = sinir >= 45;
    const t = teklifAl(user);
    const ust = document.createElement('div');
    ust.id = 'odeme-ekrani';
    ust.className = 'odeme-ust';
    ust.setAttribute('role', 'dialog');
    ust.setAttribute('aria-modal', 'true');
    ust.innerHTML = `
      <div class="odeme-kart">
        <button type="button" class="odeme-kapat" aria-label="Kapat">✕</button>
        <div class="odeme-baslik">🔓 Öğrenmeye devam et</div>
        <p class="odeme-alt">${ilk45Var
          ? `İlk 45 bölümü açtın. ${bolumId ? bolumId + '. bölüm' : '46. bölüm'} ve sonrası için bütün bölümleri aç.`
          : `İlk ${O.ucretsizBolum} bölüm ücretsizdi. ${bolumId || O.ucretsizBolum + 1}. bölümden devam etmek için bir paket seç.`}</p>
        ${ilk45Var ? '' : `
        <div class="odeme-paket odeme-paket-one" data-paket="45" data-tur="${t.tur + 1}">
          <div class="odeme-rozet">%${yuzde(t.fiyat)} indirim</div>
          ${t.sonSans ? '<div class="odeme-son-sans">🔥 Bu son şans!</div>' : ''}
          <div class="odeme-paket-ad">İlk 45 bölüm</div>
          <div class="odeme-paket-sure">1 yıllık erişim</div>
          <div class="odeme-fiyat"><s class="odeme-eski">${tl(O.normal45)}</s> <strong class="odeme-yeni">${tl(t.fiyat)}</strong></div>
          ${t.dk ? `<div class="odeme-sayac" aria-live="polite">⏰ <span class="odeme-sayac-yazi">${t.dk} dakika içinde alırsanız</span> <b class="odeme-sayac-sure">${t.dk}:00</b></div>` : ''}
        </div>`}
        <div class="odeme-paket" data-paket="90">
          <div class="odeme-rozet">%${Math.round((O.normal90 - O.fiyat90) / O.normal90 * 100)} indirim</div>
          <div class="odeme-paket-ad">${((window.dilVerisi && window.dilVerisi('en').chapters) || window.CHAPTERS || []).length || 91} bölümün tamamı</div>
          <div class="odeme-paket-sure">1 yıllık erişim · bütün bölümler bir arada</div>
          <div class="odeme-fiyat"><s class="odeme-eski">${tl(O.normal90)}</s> <strong class="odeme-yeni">${tl(O.fiyat90)}</strong></div>
        </div>
        <div class="odeme-iletisim">
          Satın almak ve bilgi almak için <b>${O.telefon}</b> numaralı telefondan bizlere ulaşabilirsiniz.
          <a class="btn btn-primary odeme-ara" href="${O.telLink}">📞 Bizi arayın</a>
        </div>
        <form class="odeme-kod" autocomplete="off">
          <label for="odeme-kod-giris">Kodun var mı?</label>
          <div class="odeme-kod-satir">
            <input id="odeme-kod-giris" type="text" inputmode="text" autocapitalize="characters" maxlength="40" placeholder="Kodu yaz">
            <button type="submit" class="btn btn-secondary">Kodu kullan</button>
          </div>
          <div class="odeme-kod-mesaj" role="status"></div>
        </form>
        <button type="button" class="odeme-simdilik">Şimdilik kapat</button>
      </div>`;
    document.body.appendChild(ust);

    ust.querySelector('.odeme-kapat').onclick = window.odemeEkraniKapat;
    ust.querySelector('.odeme-simdilik').onclick = window.odemeEkraniKapat;
    ust.addEventListener('click', e => { if (e.target === ust) window.odemeEkraniKapat(); });

    // Geri sayım
    const sureEl = ust.querySelector('.odeme-sayac-sure');
    if (sureEl) {
      const kart = ust.querySelector('.odeme-paket-one');
      const guncelle = () => {
        const k = kalanSaniye(t);
        sureEl.textContent = String(Math.floor(k / 60)).padStart(2, '0') + ':' + String(k % 60).padStart(2, '0');
        if (k <= 0) {
          clearInterval(sayacZamanlayici); sayacZamanlayici = null;
          kart.classList.add('odeme-suresi-doldu');
          kart.querySelector('.odeme-sayac').textContent = '⏰ İndirim süresi doldu';
          const son = kart.querySelector('.odeme-son-sans'); if (son) son.remove();
          kart.querySelector('.odeme-fiyat').innerHTML = `<strong class="odeme-yeni">${tl(O.normal45)}</strong>`;
          const rozet = kart.querySelector('.odeme-rozet'); if (rozet) rozet.remove();
        }
      };
      guncelle();
      if (kalanSaniye(t) > 0) sayacZamanlayici = setInterval(guncelle, 1000);
    }

    // Kod girişi
    const form = ust.querySelector('.odeme-kod');
    const mesaj = ust.querySelector('.odeme-kod-mesaj');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const giris = form.querySelector('input');
      const btn = form.querySelector('button');
      const kod = giris.value.trim();
      if (!kod) { mesaj.textContent = 'Lütfen kodu yaz.'; return; }
      btn.disabled = true; mesaj.className = 'odeme-kod-mesaj'; mesaj.textContent = 'Kontrol ediliyor…';
      try {
        const { data, error } = await window.supabase.rpc('kod_kullan', { p_kod: kod });
        if (error || !data) throw error || new Error('yanıt yok');
        if (!data.ok) { mesaj.classList.add('hata'); mesaj.textContent = data.mesaj || 'Kod geçersiz.'; return; }
        const eski = window.getCurrentUser();
        const yeni = window.profileToUser(data.profil, { email: eski && eski.email, user_metadata: {} });
        window.saveCurrentUser(yeni);
        window.odemeEkraniKapat();
        if (window.metaOlay) window.metaOlay('Purchase', { currency: 'TRY', value: data.paket === 90 ? O.fiyat90 : O.indirimli45, content_name: 'paket_' + data.paket });
        if (window.showToast) window.showToast('toast-heart', data.paket === 90 ? '🎉 Bütün bölümler açıldı!' : '🎉 İlk 45 bölüm açıldı!');
        if (window.renderHome) window.renderHome(yeni, window.gameState, window.startChapter);
      } catch (err) {
        console.error('kod_kullan error:', err);
        mesaj.classList.add('hata'); mesaj.textContent = 'Bağlantı hatası, lütfen tekrar dene.';
      } finally { btn.disabled = false; }
    });
  };

  document.addEventListener('keydown', e => { if (e.key === 'Escape') window.odemeEkraniKapat(); });
})();
