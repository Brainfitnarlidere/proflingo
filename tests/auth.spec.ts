import { test, expect } from '@playwright/test';
import { setupApp, boot, register, serverProfile, APP } from './helpers/app';

test.describe('Giriş ve kayıt', () => {
  test('kayıt → onay kodu → ana ekran, oturum yenilemede korunur', async ({ page }) => {
    const app = await setupApp(page);
    await expect(page.locator('#form-login')).toBeVisible();
    await register(page);
    await expect(page.locator('#form-verify')).toBeVisible();      // eski hata: görünmüyordu
    await expect(page.locator('#form-register')).toBeHidden();

    const profile = await serverProfile(page);
    expect(JSON.stringify(profile)).not.toContain('password');    // şifre profile yazılmaz
    expect(await page.evaluate(() => Object.values((window as any).__FAKE.users)[0].user_metadata.phone))
      .toBe('05551112233');

    await page.fill('#verify-code', '000000');
    await page.click('#btn-verify-confirm');
    await expect(page.locator('#verify-error')).toContainText('hatalı');

    await boot(page);                                                // yenileyince onay ekranı hatırlanır
    await expect(page.locator('#form-verify')).toBeVisible();
    await page.fill('#verify-code', '123456');
    await page.click('#btn-verify-confirm');
    await expect(page.locator('#screen-home')).toBeVisible();

    await boot(page);
    await expect(page.locator('#screen-home')).toBeVisible();
    expect(app.errors).toEqual([]);
  });

  test('yanlış şifre, doğru şifre, aynı e-postayla tekrar kayıt, çıkış', async ({ page }) => {
    const app = await setupApp(page, { confirm: false });
    await register(page);
    await expect(page.locator('#screen-home')).toBeVisible();

    await page.evaluate(() => document.getElementById('btn-logout')!.click());
    await page.waitForTimeout(300);
    await boot(page);
    await expect(page.locator('#form-login')).toBeVisible();

    await page.fill('#login-email', 'test@example.com');
    await page.fill('#login-password', 'yanlis1');
    await page.click('#btn-login');
    await expect(page.locator('#login-error')).toContainText('E-posta veya şifre hatalı');

    await page.fill('#login-password', 'Secret1!');
    await page.click('#btn-login');
    await expect(page.locator('#screen-home')).toBeVisible();

    await page.evaluate(() => document.getElementById('btn-logout')!.click());
    await page.waitForTimeout(300);
    await boot(page);
    await register(page);
    await expect(page.locator('#reg-error')).toContainText('zaten kayıtlı');
    expect(app.errors).toEqual([]);
  });

  test('şifremi unuttum: kod + yeni şifre, sonra yeni şifreyle giriş', async ({ page }) => {
    const app = await setupApp(page, { confirm: false });
    await register(page);
    await page.evaluate(() => document.getElementById('btn-logout')!.click());
    await page.waitForTimeout(300);
    await boot(page);

    await page.fill('#login-email', 'Test@Example.com ');
    await page.click('#go-forgot');
    await expect(page.locator('#form-forgot')).toBeVisible();
    await expect(page.locator('#form-login')).toBeHidden();
    await expect(page.locator('#forgot-email')).toHaveValue('Test@Example.com');
    await page.click('#btn-forgot-send');
    await expect(page.locator('#form-reset')).toBeVisible();
    await expect(page.locator('#reset-code-field')).toBeVisible();
    expect(await page.evaluate(() => (window as any).__FAKE.calls.find((c: any) => c.reset)?.reset)).toBe('test@example.com');

    await page.fill('#reset-code', '000000');
    await page.fill('#reset-password', 'Yeni123!');
    await page.click('#btn-reset-confirm');
    await expect(page.locator('#reset-error')).toContainText('hatalı');

    await page.fill('#reset-code', '123456');
    await page.click('#btn-reset-confirm');
    await expect(page.locator('#screen-home')).toBeVisible();

    await page.evaluate(() => document.getElementById('btn-logout')!.click());
    await page.waitForTimeout(300);
    await boot(page);
    await page.fill('#login-email', 'test@example.com');
    await page.fill('#login-password', 'Secret1!');
    await page.click('#btn-login');
    await expect(page.locator('#login-error')).toContainText('E-posta veya şifre hatalı');
    await page.fill('#login-password', 'Yeni123!');
    await page.click('#btn-login');
    await expect(page.locator('#screen-home')).toBeVisible();
    expect(app.errors).toEqual([]);
  });

  test('e-postadaki sıfırlama linkiyle gelince sadece yeni şifre sorulur', async ({ page }) => {
    const app = await setupApp(page, { confirm: false });
    await register(page);                                   // linkten gelen oturumu taklit eder
    await page.goto('about:blank');
    await page.goto(APP + '#access_token=x&type=recovery');
    await page.waitForTimeout(1800);
    await expect(page.locator('#form-reset')).toBeVisible();
    await expect(page.locator('#reset-code-field')).toBeHidden();
    await expect(page.locator('#screen-home')).toBeHidden();
    await page.fill('#reset-password', 'Linkle99!');
    await page.click('#btn-reset-confirm');
    await expect(page.locator('#screen-home')).toBeVisible();
    expect(await page.evaluate(() => (window as any).__FAKE.users['test@example.com'].password)).toBe('Linkle99!');
    expect(app.errors).toEqual([]);
  });

  test('8 haneli onay kodu da kabul edilir', async ({ page }) => {
    await setupApp(page);
    await page.evaluate(() => { const c = JSON.parse(localStorage.getItem('__fake_cfg')!); c.otp = '12345678'; localStorage.setItem('__fake_cfg', JSON.stringify(c)); });
    await page.evaluate(() => localStorage.removeItem('__fake_db'));
    await boot(page);
    await register(page);
    await expect(page.locator('#form-verify')).toBeVisible();
    await page.fill('#verify-code', '12345678');
    await page.click('#btn-verify-confirm');
    await expect(page.locator('#screen-home')).toBeVisible();
  });

  test('telefon isteğe bağlı: boş bırakılınca kayıt geçer, eksik yazılırsa uyarı verir', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await page.click('#go-register');
    await page.fill('#reg-name', 'Test Kişi'); await page.fill('#reg-email', 'tel@example.com'); await page.fill('#reg-password', 'Secret1!');
    await page.check('#reg-kvkk');
    await page.click('#reg-phone'); await page.keyboard.type('5551');
    await page.click('#btn-register'); await page.waitForTimeout(300);
    await expect(page.locator('#reg-error')).toContainText('11 haneli');
    await page.fill('#reg-phone', '');
    await page.click('#btn-register'); await page.waitForTimeout(500);
    await expect(page.locator('#screen-home')).toBeVisible();
    expect(await page.evaluate(() => Object.values((window as any).__FAKE.users)[0].user_metadata.phone)).toBeNull();
  });

  test('şifre: en az 8 karakter, büyük + küçük harf + rakam + işaret zorunlu; Türkçe harf/boşluk/emoji ret', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await page.click('#go-register');
    await expect(page.locator('#form-register .sifre-ipucu')).toContainText('En az 8 karakter');
    await expect(page.locator('#reg-password')).toHaveAttribute('placeholder', 'En az 8 karakter');
    const ret: [string, string][] = [
      ['Ab1!xyz', '8 karakter'],                 // 7 karakter
      ['abcdef1!', 'bir büyük harf'],
      ['ABCDEF1!', 'bir küçük harf'],
      ['Abcdefg!', 'bir rakam'],
      ['Abcdefg1', 'noktalama'],
      ['secret12', 'bir büyük harf, bir noktalama'],
      ['Şifre123!', 'Türkçe'], ['Abc 1234!', 'boşluk'], ['Abc1234!😀', 'kullanılamaz'], ['Abc€1234!', 'kullanılamaz'],
    ];
    for (const [pw, mesaj] of ret) {
      expect(await page.evaluate(p => (window as any).sifreKontrol(p), pw), pw).toContain(mesaj);
    }
    const kabul = ['Secret1!', 'Abcdef1.', 'xY9_aaaa', "Ab1!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~"];
    for (const pw of kabul) {
      expect(await page.evaluate(p => (window as any).sifreKontrol(p), pw), pw).toBeNull();
    }
    await page.fill('#reg-name', 'Test Kişi'); await page.fill('#reg-email', 'sifre@example.com');
    await page.check('#reg-kvkk');
    await page.fill('#reg-password', 'gizli şifre');
    await page.click('#btn-register'); await page.waitForTimeout(300);
    await expect(page.locator('#reg-error')).toContainText('boşluk');
    await page.fill('#reg-password', 'Prolingo2026');
    await page.click('#btn-register'); await page.waitForTimeout(300);
    await expect(page.locator('#reg-error')).toContainText('noktalama');
    await page.fill('#reg-password', 'Prof.Lingo#2026!');
    await page.click('#btn-register'); await page.waitForTimeout(500);
    await expect(page.locator('#screen-home')).toBeVisible();
    const u = await page.evaluate(() => (window as any).__FAKE.users['sifre@example.com']);
    expect(u.password).toBe('Prof.Lingo#2026!');
    expect(u.user_metadata.sifre_kurali).toBe(2);         // yeni kurallı şifre işaretlendi
  });

  // Eski kurallarla (ör. "secret1") açılmış hesap: sunucuda sifre_kurali işareti yok
  async function eskiHesapKur(page: any, email: string, sifre: string) {
    await page.evaluate(([e, s]: string[]) => {
      const db = JSON.parse(localStorage.getItem('__fake_db') || '{}');
      db.users = db.users || {}; db.profiles = db.profiles || {};
      const id = 'uid-eski';
      db.users[e] = { id, email: e, password: s, sifreKondu: Date.now(), gecmis: [], confirmed: true,
        user_metadata: { full_name: 'Eski Kullanıcı' }, identities: [{}] };
      db.profiles[id] = { id, email: e, name: 'Eski Kullanıcı', xp: 120, streak: 3, completed_chapters: [1, 2], rewards: [] };
      db.session = null;
      localStorage.setItem('__fake_db', JSON.stringify(db));
    }, [email, sifre]);
  }

  test('eski kurallı şifreyle giriş: yeni şifre belirlemeden devam edilemez, "Daha sonra" yok, ilerleme korunur', async ({ page }) => {
    const app = await setupApp(page, { confirm: false });
    await eskiHesapKur(page, 'eski@example.com', 'secret1');
    await boot(page);
    await page.fill('#login-email', 'eski@example.com'); await page.fill('#login-password', 'secret1');
    await page.click('#btn-login');
    await expect(page.locator('#form-reset')).toBeVisible();
    await expect(page.locator('#form-reset .form-heading')).toHaveText('Şifrenizi Güncelleyin');
    await expect(page.locator('#reset-info')).toContainText('Şifre kurallarımız güncellendi');
    await expect(page.locator('#reset-code-field')).toBeHidden();
    await expect(page.locator('#btn-reset-later')).toBeHidden();
    await expect(page.locator('#screen-home')).toBeHidden();

    // "Daha sonra" bir önceki oturumdan kalmış olsa da atlanamaz; yeniden açılışta yine sorar
    await page.evaluate(() => sessionStorage.setItem('lv_sifre_sonra', '1'));
    await boot(page);
    await expect(page.locator('#form-reset')).toBeVisible();
    await expect(page.locator('#form-reset .form-heading')).toHaveText('Şifrenizi Güncelleyin');
    await expect(page.locator('#screen-home')).toBeHidden();

    await page.fill('#reset-password', 'secret12');                       // kurala uymayan yeni şifre
    await page.click('#btn-reset-confirm'); await page.waitForTimeout(300);
    await expect(page.locator('#reset-error')).toContainText('bir büyük harf');
    await page.fill('#reset-password', 'Yeni.Sifre9');
    await page.click('#btn-reset-confirm'); await page.waitForTimeout(500);
    await expect(page.locator('#screen-home')).toBeVisible();
    const u = await page.evaluate(() => (window as any).__FAKE.users['eski@example.com']);
    expect(u.password).toBe('Yeni.Sifre9');
    expect(u.user_metadata.sifre_kurali).toBe(2);
    expect(await page.evaluate(() => (window as any).getCurrentUser().xp)).toBe(120);   // ilerleme kaybolmadı
    await boot(page);                                                       // artık sormaz
    await expect(page.locator('#screen-home')).toBeVisible();
    expect(app.errors).toEqual([]);
  });

  test('eski hesap ama şifresi zaten yeni kurallara uyuyor: sorulmaz, işaretlenir', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await eskiHesapKur(page, 'guclu@example.com', 'Guclu.Sifre1');
    await boot(page);
    await page.fill('#login-email', 'guclu@example.com'); await page.fill('#login-password', 'Guclu.Sifre1');
    await page.click('#btn-login');
    await expect(page.locator('#screen-home')).toBeVisible();
    expect(await page.evaluate(() => (window as any).__FAKE.users['guclu@example.com'].user_metadata.sifre_kurali)).toBe(2);
    await boot(page);
    await expect(page.locator('#screen-home')).toBeVisible();
  });

  test('6 aydan eski şifre: girişte yenileme ekranı, son 3 şifre kabul edilmez, "Daha sonra" ana ekrana geçer', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await register(page, 'yas@example.com', 'IlkSifre1!');
    await expect(page.locator('#screen-home')).toBeVisible();          // yeni hesapta sorulmaz
    // iki kez değiştir: geçmiş = IlkSifre1!, IkinciSifre2!; şimdiki = UcuncuSifre3!
    for (const pw of ['IkinciSifre2!', 'UcuncuSifre3!']) {
      await page.evaluate(p => (window as any).supabase.auth.updateUser({ password: p }), pw);
    }
    await page.evaluate(() => {                                            // şifre 200 gün önce konmuş gibi
      const db = JSON.parse(localStorage.getItem('__fake_db')!);
      db.users['yas@example.com'].sifreKondu = Date.now() - 200 * 86400000;
      db.session = null;
      localStorage.setItem('__fake_db', JSON.stringify(db));
    });
    await boot(page);
    await page.fill('#login-email', 'yas@example.com'); await page.fill('#login-password', 'UcuncuSifre3!');
    await page.click('#btn-login');
    await expect(page.locator('#form-reset')).toBeVisible();
    await expect(page.locator('#form-reset .form-heading')).toHaveText('Şifre Yenileme Zamanı');
    await expect(page.locator('#reset-code-field')).toBeHidden();
    await expect(page.locator('#btn-reset-later')).toBeVisible();

    for (const eski of ['UcuncuSifre3!', 'IkinciSifre2!', 'IlkSifre1!']) {
      await page.fill('#reset-password', eski);
      await page.click('#btn-reset-confirm'); await page.waitForTimeout(300);
      await expect(page.locator('#reset-error')).toContainText('son 3 şifre');
    }

    await page.click('#btn-reset-later');                                  // Daha sonra → ana ekran
    await expect(page.locator('#screen-home')).toBeVisible();
    await page.evaluate(() => sessionStorage.clear());
    await boot(page);                                                       // tekrar açılışta yine sorar
    await expect(page.locator('#form-reset')).toBeVisible();
    await page.fill('#reset-password', 'Dorduncu#4');
    await page.click('#btn-reset-confirm'); await page.waitForTimeout(500);
    await expect(page.locator('#screen-home')).toBeVisible();
    expect(await page.evaluate(() => (window as any).__FAKE.users['yas@example.com'].password)).toBe('Dorduncu#4');
    await boot(page);                                                       // artık sormaz
    await expect(page.locator('#screen-home')).toBeVisible();
  });

  test('şifremi unuttum: son 3 şifreden biri seçilirse reddedilir, kod tekrar istenmez', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await register(page, 'unut@example.com', 'IlkSifre1!');
    await page.evaluate(() => (window as any).supabase.auth.updateUser({ password: 'IkinciSifre2!' }));
    await page.evaluate(() => { const db = JSON.parse(localStorage.getItem('__fake_db')!); db.session = null; localStorage.setItem('__fake_db', JSON.stringify(db)); });
    await boot(page);
    await page.click('#go-forgot');
    await page.fill('#forgot-email', 'unut@example.com');
    await page.click('#btn-forgot-send'); await page.waitForTimeout(300);
    await page.fill('#reset-code', '123456');
    await page.fill('#reset-password', 'IlkSifre1!');
    await page.click('#btn-reset-confirm'); await page.waitForTimeout(300);
    await expect(page.locator('#reset-error')).toContainText('son 3 şifre');
    await page.fill('#reset-code', '');                                     // kod bir kez kullanıldı
    await page.fill('#reset-password', 'Yepyeni#5');
    await page.click('#btn-reset-confirm'); await page.waitForTimeout(500);
    await expect(page.locator('#screen-home')).toBeVisible();
  });

  test('KVKK, gizlilik, çerez ve kullanım koşulları bağlantıları gerçek sayfaları yeni sekmede açar', async ({ page }) => {
    await setupApp(page);
    await page.click('#go-register');
    const linkler = await page.evaluate(() => [...document.querySelectorAll('#form-register .form-note a, label[for=reg-kvkk] a, .footer-link')]
      .map(a => ({ href: a.getAttribute('href'), target: a.getAttribute('target') })));
    expect(linkler.map(l => l.href)).toEqual(['kvkk.html', 'gizlilik.html', 'kullanim-kosullari.html', 'cerez.html', 'kullanim-kosullari.html']);
    expect(linkler.every(l => l.target === '_blank')).toBe(true);
    const [yeni] = await Promise.all([page.context().waitForEvent('page'), page.click('#form-register .form-note a[href="kvkk.html"]')]);
    await yeni.waitForLoadState();
    await expect(yeni.locator('h1')).toHaveText('KVKK Aydınlatma Metni');
    await expect(yeni.locator('body')).toContainText(/veri sorumlusu/i);
    await expect(page.locator('#form-register')).toBeVisible();          // kayıt formu kaybolmaz
    expect(await page.isChecked('#reg-kvkk')).toBe(false);               // bağlantıya tıklamak onay vermez
    for (const s of ['gizlilik.html', 'cerez.html', 'kullanim-kosullari.html']) {
      await yeni.goto('http://app/' + s);
      await expect(yeni.locator('h1')).not.toBeEmpty();
      await expect(yeni.locator('nav.links a')).toHaveCount(5);   // yasal sayfalar arası bağlantılar (açık rıza dahil)
    }
  });

  test('Supabase oturumu olmayan eski yerel kayıt içeri alınmaz', async ({ page }) => {
    await setupApp(page);
    await page.evaluate(() => localStorage.setItem('lv_curr_user', JSON.stringify({ id: 'eski', name: 'Eski', xp: 5 })));
    await boot(page);
    await expect(page.locator('#form-login')).toBeVisible();
    await expect(page.locator('#screen-home')).toBeHidden();
  });

  test('profil yüklenemezse önbellekteki XP korunur', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await register(page);
    await page.evaluate(() => {
      const F = (window as any).__FAKE; const p: any = Object.values(F.profiles)[0]; p.xp = 40;
      localStorage.setItem('__fake_db', JSON.stringify({ ...JSON.parse(localStorage.getItem('__fake_db')!), profiles: F.profiles, failProfile: true }));
      const u = (window as any).getCurrentUser(); u.xp = 40; (window as any).saveCurrentUser(u);
    });
    await boot(page);
    expect(await page.evaluate(() => (window as any).getCurrentUser()?.xp)).toBe(40);
  });

  test('giriş zamanı ve aktif süre kaydı: kayıtta "giris", açılışta "acilis", sinyal ve çıkış', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await register(page);
    await page.waitForTimeout(300);
    const oturumlar = () => page.evaluate(() => (window as any).__FAKE.oturumlar || []);
    expect((await oturumlar()).map((o: any) => o.tur)).toEqual(['giris']);

    await boot(page);                                   // uygulamayı kayıtlı oturumla tekrar aç
    await page.waitForTimeout(300);
    expect((await oturumlar()).map((o: any) => o.tur)).toEqual(['giris', 'acilis']);

    await page.evaluate(() => (window as any).Oturum.nabiz(true));
    await page.waitForTimeout(100);
    expect((await oturumlar())[1].nabiz).toBe(1);       // aktiflik sinyali doğru oturuma gitti

    await page.evaluate(() => { (window as any).Oturum.lastInput = Date.now() - 10 * 60 * 1000; return (window as any).Oturum.nabiz(); });
    expect((await oturumlar())[1].nabiz).toBe(1);       // 10 dk dokunulmadıysa sinyal gitmez

    await page.evaluate(() => document.getElementById('btn-logout')!.click());
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => (window as any).Oturum.id)).toBeNull();   // çıkışta durur
  });
  test('çıkış yapınca giriş ekranından dil değiştirilir', async ({ page }) => {
    const app = await setupApp(page, { confirm: false });
    await register(page);
    await expect(page.locator('#screen-home')).toBeVisible();
    await page.evaluate(() => document.getElementById('btn-logout')!.click());
    await page.waitForTimeout(300);

    await expect(page.locator('#form-login')).toBeVisible();
    await expect(page.locator('#auth-lang-name')).toHaveText('English');
    await page.click('#btn-auth-lang');
    await expect(page.locator('#screen-language-select')).toBeVisible();
    await expect(page.locator('.lang-card[data-lang="en"]')).toHaveClass(/selected/);

    await page.click('#btn-lang-back');                               // vazgeçince dil aynı kalır
    await expect(page.locator('#form-login')).toBeVisible();
    await expect(page.locator('#auth-lang-name')).toHaveText('English');

    await page.click('#btn-auth-lang');
    await page.click('.lang-card[data-lang="it"]');
    await expect(page.locator('#form-login')).toBeVisible();
    await expect(page.locator('#auth-lang-name')).toHaveText('Italiano');
    expect(await page.evaluate(() => localStorage.getItem('lv_target_lang'))).toBe('it');
    expect(await page.evaluate(() => (window as any).CHAPTERS === (window as any).CHAPTERS_IT)).toBe(true);

    await page.fill('#login-email', 'test@example.com');              // Enter ile giriş
    await page.fill('#login-password', 'Secret1!');
    await page.press('#login-password', 'Enter');
    await expect(page.locator('#screen-home')).toBeVisible();
    expect(app.errors).toEqual([]);
  });

  test('kampanya e-postası izni: isteğe bağlı kutu ve profil anahtarı', async ({ page }) => {
    const app = await setupApp(page, { confirm: false });
    const md = () => page.evaluate(() => Object.values((window as any).__FAKE.users)[0].user_metadata);

    // Kutu önceden işaretsiz; işaretlemeden kayıt geçer ve izin false kaydedilir
    await page.click('#go-register');
    expect(await page.isChecked('#reg-kampanya')).toBe(false);
    expect(await page.getAttribute('label[for=reg-kampanya] a', 'href')).toBe('acik-riza.html');
    await page.click('#go-login');
    await register(page);
    await expect(page.locator('#screen-home')).toBeVisible();
    let m = await md();
    expect(m.kampanya_eposta).toBe(false);
    expect(m.kampanya_onay_tarihi).toBeNull();
    expect(m.kampanya_onay_kaynagi).toBe('kayit_formu');
    expect(m.kampanya_metin_surumu).toBe('2026-12-10');
    expect(m.kampanya_whatsapp).toBe(false);

    // Ana sayfada izin isteyen bir şey çıkmaz; anahtar profilde açıkta değil, Onaylarım menüsünde
    await page.evaluate(() => (window as any).openDrawer());
    const anahtar = page.locator('#drawer-kampanya');
    await expect(anahtar).toBeHidden();
    await page.click('#btn-menu-onaylar');
    await expect(anahtar).toBeVisible();
    await expect(anahtar).not.toBeChecked();

    await anahtar.click();                                            // aç: izin + yeni tarih
    await expect(page.locator('#drawer-kampanya-not')).toContainText('izin verdiniz');
    m = await md();
    expect(m.kampanya_eposta).toBe(true);
    expect(Date.parse(m.kampanya_onay_tarihi)).toBeGreaterThan(Date.now() - 60000);
    expect(m.kampanya_onay_kaynagi).toBe('profil');

    await anahtar.click();                                            // kapat: ret tarihi
    await expect(page.locator('#drawer-kampanya-not')).toContainText('kapatıldı');
    m = await md();
    expect(m.kampanya_eposta).toBe(false);
    expect(Date.parse(m.kampanya_ret_tarihi)).toBeGreaterThan(Date.now() - 60000);
    expect(app.errors).toEqual([]);
  });

  test('kampanya kutusu işaretliyse izin ve tarih kaydedilir', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await page.click('#go-register');
    await page.check('#reg-kampanya');
    await page.click('#go-login');
    await register(page);
    const m = await page.evaluate(() => Object.values((window as any).__FAKE.users)[0].user_metadata);
    expect(m.kampanya_eposta).toBe(true);
    expect(Date.parse(m.kampanya_onay_tarihi)).toBeGreaterThan(Date.now() - 60000);
    await page.evaluate(() => (window as any).openDrawer());
    await page.click('#btn-menu-onaylar');
    await expect(page.locator('#drawer-kampanya')).toBeChecked();
    await expect(page.locator('#kampanya-onay-tarih')).toContainText('İzin verildi');
  });

  test('ilk aşamada WhatsApp izni gizli', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await page.click('#go-register');
    await expect(page.locator('#reg-whatsapp')).toBeHidden();
    await page.click('#go-login');
    await register(page);
    await page.evaluate(() => (window as any).openDrawer());
    await page.click('#btn-menu-onaylar');
    await expect(page.locator('#drawer-kampanya')).toBeVisible();
    await expect(page.locator('#drawer-whatsapp')).toBeHidden();
  });

  // WhatsApp açılınca (index.html'de iki "hidden" kaldırılınca) test.skip yerine test yaz
  test.skip('WhatsApp izni: kayıtta isteğe bağlı kutu, profilde açılıp kapatılır', async ({ page }) => {
    const app = await setupApp(page, { confirm: false });
    const md = () => page.evaluate(() => Object.values((window as any).__FAKE.users)[0].user_metadata);
    await page.click('#go-register');
    expect(await page.isChecked('#reg-whatsapp')).toBe(false);
    await page.check('#reg-whatsapp');
    await page.click('#go-login');
    await register(page);
    await expect(page.locator('#screen-home')).toBeVisible();
    let m = await md();
    expect(m.kampanya_whatsapp).toBe(true);
    expect(Date.parse(m.whatsapp_onay_tarihi)).toBeGreaterThan(Date.now() - 60000);
    expect(m.whatsapp_onay_kaynagi).toBe('kayit_formu');

    await page.evaluate(() => (window as any).openDrawer());
    await page.click('#btn-menu-onaylar');
    const anahtar = page.locator('#drawer-whatsapp');
    await expect(anahtar).toBeChecked();
    await expect(page.locator('#whatsapp-onay-tarih')).toContainText('İzin verildi');
    await anahtar.click();
    await expect(page.locator('#drawer-whatsapp-not')).toContainText('kapatıldı');
    m = await md();
    expect(m.kampanya_whatsapp).toBe(false);
    expect(Date.parse(m.whatsapp_ret_tarihi)).toBeGreaterThan(Date.now() - 60000);
    await anahtar.click();
    await expect(page.locator('#drawer-whatsapp-not')).toContainText('izin verdiniz');
    expect((await md()).kampanya_whatsapp).toBe(true);
    expect(app.errors).toEqual([]);
  });

  test('profil menüsü: kişisel bilgiler, şifre değiştirme, onaylarım', async ({ page }) => {
    const app = await setupApp(page, { confirm: false });
    await register(page);
    await expect(page.locator('#screen-home')).toBeVisible();
    await page.evaluate(() => (window as any).openDrawer());
    await expect(page.locator('#drawer-baslik')).toHaveText('Profil');
    await expect(page.locator('.drawer-menu-btn')).toHaveText([/Kişisel Bilgilerim/, /Şifre Değiştir/, /Onaylarım/]);

    // 1) Kişisel bilgiler
    await page.click('#btn-menu-bilgiler');
    await expect(page.locator('#drawer-baslik')).toHaveText('Kişisel Bilgilerim');
    await expect(page.locator('#drawer-ana')).toBeHidden();
    await expect(page.locator('#profil-ad')).toHaveValue('Test Kişi');
    await expect(page.locator('#profil-eposta')).toHaveValue('test@example.com');
    await expect(page.locator('#profil-telefon')).toHaveValue('0555 111 22 33');
    await page.fill('#profil-ad', '');
    await page.click('#btn-profil-kaydet');
    await expect(page.locator('#profil-bilgi-mesaj')).toContainText('zorunlu');
    await page.fill('#profil-ad', 'Yeni Ad');
    await page.fill('#profil-telefon', '');
    await page.click('#btn-profil-kaydet');
    await expect(page.locator('#profil-bilgi-mesaj')).toContainText('kaydedildi');
    const prof = await serverProfile(page);
    expect(prof.name).toBe('Yeni Ad');
    expect(prof.phone).toBeNull();
    await page.click('#btn-drawer-geri');
    await expect(page.locator('#drawer-name')).toHaveText('Yeni Ad');

    // 2) Şifre değiştir
    await page.click('#btn-menu-sifre');
    await page.fill('#profil-sifre-mevcut', 'Yanlis1!');
    await page.fill('#profil-sifre-yeni', 'Yepyeni2?');
    await page.fill('#profil-sifre-tekrar', 'Yepyeni2?');
    await page.click('#btn-profil-sifre');
    await expect(page.locator('#profil-sifre-mesaj')).toContainText('hatalı');
    await page.fill('#profil-sifre-mevcut', 'Secret1!');
    await page.fill('#profil-sifre-yeni', 'zayifsifre');
    await page.fill('#profil-sifre-tekrar', 'zayifsifre');
    await page.click('#btn-profil-sifre');
    await expect(page.locator('#profil-sifre-mesaj')).toBeVisible();
    await expect(page.locator('#profil-sifre-mesaj')).not.toContainText('değiştirildi');
    await page.fill('#profil-sifre-yeni', 'Yepyeni2?');
    await page.fill('#profil-sifre-tekrar', 'Yepyeni3?');
    await page.click('#btn-profil-sifre');
    await expect(page.locator('#profil-sifre-mesaj')).toContainText('aynı değil');
    await page.fill('#profil-sifre-tekrar', 'Yepyeni2?');
    await page.click('#btn-profil-sifre');
    await expect(page.locator('#profil-sifre-mesaj')).toContainText('değiştirildi');
    expect(await page.evaluate(() => Object.values((window as any).__FAKE.users)[0].password)).toBe('Yepyeni2?');
    await page.click('#btn-drawer-geri');

    // 3) Onaylarım: zorunlular işaretli ve kilitli, kampanya açılıp kapanır
    await page.click('#btn-menu-onaylar');
    const zorunlu = page.locator('#onay-listesi input[type=checkbox]');
    await expect(zorunlu).toHaveCount(4);
    await expect(page.locator('#onay-listesi')).toContainText('Kullanım Koşulları');
    await expect(page.locator('#onay-listesi')).toContainText('KVKK Aydınlatma Metni');
    await expect(page.locator('#onay-listesi')).toContainText('Çerez Politikası');
    for (let i = 0; i < 4; i++) {
      await expect(zorunlu.nth(i)).toBeChecked();
      await expect(zorunlu.nth(i)).toBeDisabled();
    }
    await zorunlu.first().click({ force: true });
    await expect(zorunlu.first()).toBeChecked();
    await expect(page.locator('#drawer-kampanya')).not.toBeChecked();
    await page.click('#drawer-kampanya');
    await expect(page.locator('#kampanya-onay-tarih')).toContainText('İzin verildi');
    await page.click('#drawer-kampanya');
    await expect(page.locator('#kampanya-onay-tarih')).toContainText('Kapatıldı');

    // Kapatıp açınca ana profil görünümüne döner
    await page.click('#btn-close-drawer');
    await page.evaluate(() => (window as any).openDrawer());
    await expect(page.locator('#drawer-ana')).toBeVisible();
    await expect(page.locator('#drawer-onaylar')).toBeHidden();
    expect(app.errors).toEqual([]);
  });
});
