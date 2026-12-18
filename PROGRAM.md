# Prof Lingo (lingua-visual) — Claude için kısa özet

## Ne yapar
Görsel eşleştirme, dinleme ve konuşma ile dil öğreten web uygulaması. Canlı adres: **proflingo.com** (GitHub Pages, repo `Brainfitnarlidere/proflingo`, dal `main`). Arayüz Türkçe; öğretilen diller **İngilizce** (ana), **İtalyanca** ve **Almanca**. Mobil uygulama (abonelikli, Capacitor) ileride.

## Teknoloji
- Derleme yok: düz HTML + CSS + JavaScript. Giriş noktası `index.html` (tüm ekranlar tek sayfada).
- Fonksiyonlar `window.` üzerinde global; dosyalar `index.html` içindeki `<script>` sırasıyla yüklenir (sıra önemli).
- Arka uç: **Supabase** (Auth, Postgres + RLS, RPC'ler, Edge Functions). Anon anahtar istemcide açık; güvenlik RLS ile.
- Sesler: ElevenLabs/Higgsfield ile üretilmiş mp3'ler (`audio/tts`), yoksa tarayıcı sesi. Görseller: Kling, sonra Higgsfield; WebP.
- Testler: Playwright (`tests/`, internetsiz, sahte Supabase `tests/helpers/fake-supabase.js`).

## Klasörler
| Yol | İçerik |
|---|---|
| `index.html` | Tüm ekranlar + script sırası (`?v=` sürüm etiketleri) |
| `js/content.js` | İngilizce bölümler: `CHAPTER_DATA`, `CHAPTERS`, `REWARDS` |
| `js/content_it.js`, `js/content_de.js` | Sadece çeviri metinleri (METIN/YAZI/LISTE) |
| `js/ceviri-kur.js` | İngilizce bölümleri klonlayıp IT/DE metnini yerleştirir (`ceviriDiliKur`) |
| `js/game/` | Oyun motoru: `core.js` (durum), `questions.js` (soru üretimi), `quiz.js` (akış), `question-types.js`, mini oyunlar (`memory-match`, `falling-visuals`, `drag-drop-scene`, `winner-mode`), `paragraf.js` (paragraf soruları), `karisik-tekrar.js` (53-56), `tekrar-alt-bolum.js` (7'nin katı tekrarlar), `takilma-bekcisi.js` |
| `js/ui.js` | Ekranlar, menüler, **admin listesi** (`window.ADMIN_EPOSTALARI`) |
| `js/main.js` | Olaylar ve açılış |
| `js/auth.js` | Supabase giriş/kayıt, şifre kuralları (`sifreKontrol`) |
| `js/store.js` | Kullanıcı, XP, market, ilerleme (IT = 200+id, DE = 300+id) |
| `js/speech.js`, `ses-anahtar.js`, `ses-kayitlari.js` | Seslendirme ve konuşma tanıma/kontrol |
| `js/odeme.js` + `css/odeme.css` | Ödeme duvarı ve paket fiyatları (`window.ODEME`) |
| `js/seviye-testi.js` | Zorunlu seviye ölçümü |
| `js/landing.js` + `css/landing.css` | Giriş öncesi tanıtım sayfası |
| `js/sorun-bildir.js`, `sorun-izle.html` | "Sorun bildir" (rrweb kaydı) ve admin izleme |
| `js/usage.js`, `js/oturum.js` | Günlük kullanım sayacı, sunucuda aktif süre |
| `js/geri-tusu.js`, `js/dokunmatik-surukle.js` | Mobil geri tuşu koruması, dokunmatik sürükleme |
| `supabase/*.sql` | Şema/RLS/RPC: `auth_fix`, `xp_guvenlik`, `odeme_paketleri`, `seviye_testi`, `sorun_raporlari`, `sifre_kurallari`, `oturum_takibi`, `hatirlatma_mailing`; `functions/` (hatirlatma, abonelik-iptal) |
| `images/` (`custom/chNN_*.webp`), `audio/` | Görseller ve sesler |
| `tools/` | `kontrol.js`, `surum.js`, `validate_data.js`, `audit_assets.js`, `convert_webp.py`, `elevenlabs_uret.js` |
| Yasal sayfalar | `kvkk.html`, `gizlilik.html`, `cerez.html`, `acik-riza.html`, `kullanim-kosullari.html`, `abonelik.html` |

## Bölümler
- İngilizce **1-91**. 7'nin katları tekrar bölümü; 53-56 karışık tekrar (1-52'den); 71-77 okuma bölümleri.
- 78'den itibaren bölümler paragraf sorularıyla biter; tekrar bölümleri paragraf sorularıyla başlar.
- İtalyanca ve Almanca aynı 91 bölümü aynı görsellerle yansıtır. Yeni İngilizce bölüm eklenince IT/DE `METIN` girdisi de gerekir (yoksa `IT_EKSIK_CEVIRI` listesine düşer).

## Giriş, ödeme duvarı, admin
- Kayıt/giriş Supabase Auth; KVKK onayı zorunlu; şifre en az 8 karakter, büyük/küçük harf, rakam ve noktalama.
- XP, seri, tamamlanan bölümler sadece RPC ile değişir (`complete_chapter`, `redeem_reward`).
- **Ödeme duvarı:** yeni kayıtlar (`profiles.sinirli = true`) **1-3. bölümleri ücretsiz** oynar. `paket_45` → 1-45, `paket_90` → hepsi; Berker tabloda elle açar ya da tek kullanımlık kod (`erisim_kodlari`, RPC `kod_kullan`). Ödeme sağlayıcısı yok. Kısıtlama istemci tarafında.
- **Admin:** `js/ui.js` içindeki `ADMIN_EPOSTALARI` listesindeki hesap tüm bölümleri açık görür, sınırsızdır, `sorun-izle.html`'e girebilir.

## Çalıştırma ve test
```bash
cd ~/Desktop/lingua-visual
python3 -m http.server 8000      # sonra http://localhost:8000
node tools/kontrol.js            # her şeyi tek komutta kontrol (--hizli: tarayıcısız)
npm test                         # Playwright (CHROME_PATH=/yol/chrome npm test)
node tools/validate_data.js      # bölüm verisi
node tools/audit_assets.js       # görsel/ses yolları
node --check js/<dosya>.js       # sözdizimi
```

## Değişiklik yaparken kurallar
- CSS/JS değişince **`node tools/surum.js`** çalıştır (index.html `?v=` etiketleri; yoksa canlıda eski önbellek kalır).
- Yeni görsel: PNG koy → `python3 tools/convert_webp.py` → kodda `.webp`.
- Market fiyatı değişirse hem `js/content.js` (REWARDS) hem `supabase/xp_guvenlik.sql`.
- RLS kapatılmaz, şifre tabloda tutulmaz, kişisel veri loga yazılmaz.
- Gönderim: `cd ~/Desktop/lingua-visual && git add . && git commit -m "..." && git push origin main` (index.html dahil olmalı; `git add .` en güvenlisi).

## Daha fazlası
`CLAUDE.md` (proje kuralları), `AJANLAR.md` (Claude Code ajan ekibi), `LinguaVisual_Specification.md` (ürün tanımı).
