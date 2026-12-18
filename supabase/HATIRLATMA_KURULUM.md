# Otomatik hatırlatma ve satış e-postaları: kurulum

Bu sistem her gün 10:00 ile 20:00 arasında saat başı kendiliğinden çalışır:

- **3 gündür girmeyenler:** bir hatırlatma e-postası. Bu, kişinin her "gelmeme" döneminde yalnızca bir kez gider. Kişi geri gelip tekrar 3 gün kaybolursa yeniden gider. 45 günden uzun süredir gelmeyene gitmez.
- **Paket almayanlar:** satış e-postası serisi. Kayıttan sonraki 1., 3., 6., 10., 15., 21. ve 30. günlerde, sonra 14 günde bir gider. 5 farklı e-posta sırayla döner. Paket alan, eski (sınırsız) üyeler ve yönetici hesabı bu e-postaları almaz.
- Bir kişiye aynı gün içinde iki mesaj gitmez. **İzni olmayan hiç kimseye mesaj gitmez.**

Kodda hazır olanlar: `supabase/hatirlatma_mailing.sql`, `supabase/functions/hatirlatma` (gönderici), `supabase/functions/abonelik-iptal` ile `abonelik.html` (abonelikten çıkma). Açık Rıza, KVKK ve Gizlilik metinlerine hatırlatma e-postası eklendi.

**İlk aşama sadece e-posta.** WhatsApp kodu hazır ama kapalı (kayıt formunda ve profilde görünmüyor, hiç mesaj gitmiyor). Açma adımları en altta.

E-posta metinlerini değiştirmek için: `supabase/functions/hatirlatma/mesajlar.ts`.

---

## 1. Veritabanı (2 dakika)

Supabase → **SQL Editor** → `supabase/hatirlatma_mailing.sql` dosyasının içeriğini yapıştır → **Run**.

## 2. E-posta hesabı: Resend (15 dakika)

1. https://resend.com adresinden ücretsiz hesap aç (ayda 3.000 e-posta ücretsiz).
2. **Domains → Add Domain** → `proflingo.com`.
3. Resend sana 3-4 DNS kaydı gösterecek. Bunları proflingo.com alan adını aldığın yerin (GoDaddy, Natro, Cloudflare vb.) **DNS ayarlarına** ekle. Birkaç dakika sonra Resend'de "Verified" yazar.
4. **API Keys → Create API Key** → çıkan `re_...` ile başlayan anahtarı bir yere kopyala.

## 3. Fonksiyonları Supabase'e yükle (10 dakika)

Terminal'de sırayla:

```
brew install supabase/tap/supabase
cd ~/Desktop/lingua-visual
supabase login
supabase link --project-ref lavrodcnjqxkejzgtnoo
```

Sonra gizli ayarları gir. `CRON_SECRET` ve `ABONELIK_ANAHTARI` için kendin uzun, rastgele iki şifre uydur (en az 30 karakter, kimseyle paylaşma):

```
supabase secrets set RESEND_API_KEY=re_BURAYA_ANAHTAR CRON_SECRET=BURAYA_UZUN_SIFRE_1 ABONELIK_ANAHTARI=BURAYA_UZUN_SIFRE_2 EPOSTA_GONDEREN="Prof Lingo <merhaba@proflingo.com>"
supabase functions deploy hatirlatma --no-verify-jwt
supabase functions deploy abonelik-iptal --no-verify-jwt
```

## 4. Kendine deneme gönder

Bütün e-postaların birer örneği sadece sana gelir (konuda [DENEME] yazar):

```
curl -X POST https://lavrodcnjqxkejzgtnoo.supabase.co/functions/v1/hatirlatma -H "x-cron-secret: BURAYA_UZUN_SIFRE_1" -H "Content-Type: application/json" -d '{"deneme":"berkeryildizsahan@gmail.com"}'
```

Kime ne gideceğini **göndermeden** görmek için:

```
curl -X POST https://lavrodcnjqxkejzgtnoo.supabase.co/functions/v1/hatirlatma -H "x-cron-secret: BURAYA_UZUN_SIFRE_1" -H "Content-Type: application/json" -d '{"kuru":true}'
```

## 5. Otomatik çalışmayı başlat

Supabase → **SQL Editor** → aşağıdakini yapıştır, `BURAYA_UZUN_SIFRE_1` yerine 3. adımdaki CRON_SECRET'i yaz → **Run**:

```sql
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule(
  'prof-lingo-hatirlatma',
  '0 7-17 * * *',
  $job$
    select net.http_post(
      url := 'https://lavrodcnjqxkejzgtnoo.supabase.co/functions/v1/hatirlatma',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', 'BURAYA_UZUN_SIFRE_1'),
      body := '{}'::jsonb,
      timeout_milliseconds := 120000
    );
  $job$
);
```

Durdurmak istersen: `select cron.unschedule('prof-lingo-hatirlatma');`

Kime ne gittiğini görmek için Table Editor'da **bildirim_ozet** görünümüne bak.

**Bu kadar, e-postalar çalışır.**

---

## 6. Yasal (İYS ve KVKK)

- Türkiye'de kampanya ve hatırlatma e-postaları "ticari elektronik ileti" sayılır, bu yüzden sistem **sadece izin verenlere** gönderiyor. Her e-postada "abonelikten çık" bağlantısı var. Kişi tıkladığında izni otomatik kapanıyor.
- Ticari ileti gönderen olarak **İleti Yönetim Sistemi'ne (https://iys.org.tr)** hizmet sağlayıcı olarak kaydolman ve alınan izinleri oraya yüklemen gerekiyor. Açık Rıza metnimiz de bunu söylüyor. Muhasebecin bu kaydı birkaç dakikada yapabilir.
- Bu metinler genel bilgi amaçlıdır. Kesin yasal görüş için bir avukata danışman iyi olur.

---

## İleride: WhatsApp'ı açmak (Meta onayı birkaç gün sürebilir)

Önce kodda iki şeyi açmak gerekir: `index.html`'de `reg-whatsapp-alan` ve `drawer-whatsapp-alan` öğelerinden `hidden` sınıfını kaldır; Açık Rıza, KVKK ve Gizlilik metinlerine WhatsApp iznini ekle (Claude'a "WhatsApp'ı aç" demen yeterli). Sonra:

WhatsApp'tan otomatik mesaj göndermek için resmi **WhatsApp Business Platform (Cloud API)** gerekiyor. Normal WhatsApp Business uygulamasıyla otomatik gönderim yapılamıyor.

1. https://business.facebook.com adresinde bir **Meta Business hesabı** aç (varsa onu kullan).
2. https://developers.facebook.com → **My Apps → Create App** → türü "Business" → uygulamaya **WhatsApp** ürününü ekle.
3. **WhatsApp → API Setup** bölümünde bir telefon numarası ekle. Bu numara şu an normal WhatsApp'ta kullanılmayan bir numara olmalı (yeni bir hat ya da sabit hat olabilir). SMS ya da aramayla doğrulanır.
4. **Ödeme yöntemi** ekle. Meta, pazarlama mesajı başına ücret alır (Türkiye için güncel fiyat: https://developers.facebook.com/docs/whatsapp/pricing).
5. **Message Templates → Create Template** ile şablonu oluştur:
   - Kategori: **Marketing**, Ad: `prof_lingo_hatirlatma`, Dil: **Turkish**
   - Gövde (Body):
     `Merhaba {{1}}, 3 gündür Prof Lingo'ya uğramadın. Kaldığın bölüm seni bekliyor! Bugün sadece 10 dakika ayırman yeterli. 🦉`
     Örnek değer: `Ayşe`
   - Alt bilgi (Footer): `Prof Lingo`
   - Düğmeler: **Visit website** türünde iki düğme, sırası önemli:
     1. Metin `Derse devam et`, Static, adres `https://proflingo.com`
     2. Metin `Mesajları durdur`, **Dynamic**, adres `https://proflingo.com/abonelik.html?{{1}}`, örnek: `u=ornek&k=whatsapp&t=ornek`
   - Gönder. Onay genelde birkaç saat ile 1 gün sürer.
6. **Kalıcı erişim anahtarı (token):** Business Settings → Users → **System Users** → yeni sistem kullanıcısı (Admin) → uygulamayı ve WhatsApp hesabını ata → **Generate New Token** (izinler: `whatsapp_business_messaging`, `whatsapp_business_management`). Bu anahtarı kopyala.
7. API Setup sayfasındaki **Phone number ID** değerini kopyala.
8. Terminal'de:

```
cd ~/Desktop/lingua-visual
supabase secrets set WHATSAPP_ACIK=1 WHATSAPP_TOKEN=BURAYA_TOKEN WHATSAPP_PHONE_ID=BURAYA_PHONE_ID
```

9. Kendine deneme gönder:

```
curl -X POST https://lavrodcnjqxkejzgtnoo.supabase.co/functions/v1/hatirlatma -H "x-cron-secret: BURAYA_UZUN_SIFRE_1" -H "Content-Type: application/json" -d '{"deneme_whatsapp":"05XXXXXXXXX"}'
```
