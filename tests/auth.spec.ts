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

    await page.fill('#login-password', 'secret1');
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
    await page.fill('#reset-password', 'yeni123');
    await page.click('#btn-reset-confirm');
    await expect(page.locator('#reset-error')).toContainText('hatalı');

    await page.fill('#reset-code', '123456');
    await page.click('#btn-reset-confirm');
    await expect(page.locator('#screen-home')).toBeVisible();

    await page.evaluate(() => document.getElementById('btn-logout')!.click());
    await page.waitForTimeout(300);
    await boot(page);
    await page.fill('#login-email', 'test@example.com');
    await page.fill('#login-password', 'secret1');
    await page.click('#btn-login');
    await expect(page.locator('#login-error')).toContainText('E-posta veya şifre hatalı');
    await page.fill('#login-password', 'yeni123');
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
    await page.fill('#reset-password', 'linkle99');
    await page.click('#btn-reset-confirm');
    await expect(page.locator('#screen-home')).toBeVisible();
    expect(await page.evaluate(() => (window as any).__FAKE.users['test@example.com'].password)).toBe('linkle99');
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
    await page.fill('#reg-name', 'Test Kişi'); await page.fill('#reg-email', 'tel@example.com'); await page.fill('#reg-password', 'secret1');
    await page.check('#reg-kvkk');
    await page.click('#reg-phone'); await page.keyboard.type('5551');
    await page.click('#btn-register'); await page.waitForTimeout(300);
    await expect(page.locator('#reg-error')).toContainText('11 haneli');
    await page.fill('#reg-phone', '');
    await page.click('#btn-register'); await page.waitForTimeout(500);
    await expect(page.locator('#screen-home')).toBeVisible();
    expect(await page.evaluate(() => Object.values((window as any).__FAKE.users)[0].user_metadata.phone)).toBeNull();
  });

  test('şifre: büyük/küçük harf, rakam ve standart işaretler kabul, Türkçe harf/boşluk/emoji ret', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await page.click('#go-register');
    await expect(page.locator('#form-register .sifre-ipucu')).toContainText('rakam');
    const ret = ['abc12', 'şifre123', 'abc 1234', 'abc123😀', 'abc€123'];
    for (const pw of ret) {
      expect(await page.evaluate(p => (window as any).sifreKontrol(p), pw), pw).not.toBeNull();
    }
    const kabul = ['secret1', 'Abc123', "Ab1!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~"];
    for (const pw of kabul) {
      expect(await page.evaluate(p => (window as any).sifreKontrol(p), pw), pw).toBeNull();
    }
    await page.fill('#reg-name', 'Test Kişi'); await page.fill('#reg-email', 'sifre@example.com');
    await page.check('#reg-kvkk');
    await page.fill('#reg-password', 'gizli şifre');
    await page.click('#btn-register'); await page.waitForTimeout(300);
    await expect(page.locator('#reg-error')).toContainText('boşluk');
    await page.fill('#reg-password', 'Prof.Lingo#2026!');
    await page.click('#btn-register'); await page.waitForTimeout(500);
    await expect(page.locator('#screen-home')).toBeVisible();
    expect(await page.evaluate(() => (window as any).__FAKE.users['sifre@example.com'].password)).toBe('Prof.Lingo#2026!');
  });

  test('6 aydan eski şifre: girişte yenileme ekranı, son 3 şifre kabul edilmez, "Daha sonra" ana ekrana geçer', async ({ page }) => {
    await setupApp(page, { confirm: false });
    await register(page, 'yas@example.com', 'ilkSifre1');
    await expect(page.locator('#screen-home')).toBeVisible();          // yeni hesapta sorulmaz
    // iki kez değiştir: geçmiş = ilkSifre1, ikinciSifre2; şimdiki = ucuncuSifre3
    for (const pw of ['ikinciSifre2', 'ucuncuSifre3']) {
      await page.evaluate(p => (window as any).supabase.auth.updateUser({ password: p }), pw);
    }
    await page.evaluate(() => {                                            // şifre 200 gün önce konmuş gibi
      const db = JSON.parse(localStorage.getItem('__fake_db')!);
      db.users['yas@example.com'].sifreKondu = Date.now() - 200 * 86400000;
      db.session = null;
      localStorage.setItem('__fake_db', JSON.stringify(db));
    });
    await boot(page);
    await page.fill('#login-email', 'yas@example.com'); await page.fill('#login-password', 'ucuncuSifre3');
    await page.click('#btn-login');
    await expect(page.locator('#form-reset')).toBeVisible();
    await expect(page.locator('#form-reset .form-heading')).toHaveText('Şifre Yenileme Zamanı');
    await expect(page.locator('#reset-code-field')).toBeHidden();
    await expect(page.locator('#btn-reset-later')).toBeVisible();

    for (const eski of ['ucuncuSifre3', 'ikinciSifre2', 'ilkSifre1']) {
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
    await register(page, 'unut@example.com', 'ilkSifre1');
    await page.evaluate(() => (window as any).supabase.auth.updateUser({ password: 'ikinciSifre2' }));
    await page.evaluate(() => { const db = JSON.parse(localStorage.getItem('__fake_db')!); db.session = null; localStorage.setItem('__fake_db', JSON.stringify(db)); });
    await boot(page);
    await page.click('#go-forgot');
    await page.fill('#forgot-email', 'unut@example.com');
    await page.click('#btn-forgot-send'); await page.waitForTimeout(300);
    await page.fill('#reset-code', '123456');
    await page.fill('#reset-password', 'ilkSifre1');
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
    await page.fill('#login-password', 'secret1');
    await page.press('#login-password', 'Enter');
    await expect(page.locator('#screen-home')).toBeVisible();
    expect(app.errors).toEqual([]);
  });
});
