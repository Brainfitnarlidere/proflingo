// Prof Lingo — "hatirlatma" Edge Function
// pg_cron her gün 10:00-20:00 arası saat başı çağırır (bkz. supabase/hatirlatma_mailing.sql).
//  1) 3 gündür girmeyenlere: e-posta (izni varsa). Her "gelmeme" döneminde 1 kez.
//     WhatsApp hazır ama kapalı: açmak için secret WHATSAPP_ACIK=1 (+ token, şablon) ve index.html'deki iki WhatsApp alanının "hidden"ını kaldır.
//  2) Satın almayanlara: satış e-posta serisi (kayıttan 1, 3, 6, 10, 15, 21, 30. gün, sonra 14 günde bir).
//     Kitleye göre ayrı seri: soğuk (0 bölüm), ılık (1-2), sıcak (3 ücretsiz bölümü bitirmiş). Bkz. mesajlar.ts
// Kimseye aynı gün iki mesaj gitmez; izni olmayana hiç mesaj gitmez.
//
// Elle deneme (Terminal):
//   kuru çalıştırma (kime ne gideceğini listeler, göndermez):  {"kuru": true}
//   bütün e-posta örneklerini sadece sana gönder:              {"deneme": "senin@adresin.com"}
//   WhatsApp şablonunu sadece sana gönder:                     {"deneme_whatsapp": "05XXXXXXXXX"}

import { epostaDuzMetin, epostaHtml, hatirlatmaEpostasi, kitle, satisEpostasi, satisGunu, SERI_UZUNLUGU, type Eposta, type Kisi, type Kitle } from './mesajlar.ts';
import { iptalSorgusu } from '../_shared/imza.ts';

const env = (k: string, v = '') => Deno.env.get(k) ?? v;
const SUPABASE_URL = env('SUPABASE_URL');
const SERVICE_KEY = env('SUPABASE_SERVICE_ROLE_KEY');
const SITE_URL = env('SITE_URL', 'https://proflingo.com');
const GONDEREN = env('EPOSTA_GONDEREN', 'Prof Lingo <merhaba@proflingo.com>');
const YANIT_ADRESI = env('EPOSTA_YANIT', 'proflingo.com@gmail.com');
const ADMIN = env('ADMIN_EPOSTALAR', 'berkeryildizsahan@gmail.com').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
const LIMIT = Number(env('CALISMA_BASINA_EN_FAZLA', '80'));    // bir çalışmada en fazla bu kadar mesaj
const GELMEME_GUN = Number(env('GELMEME_GUN', '3'));
const ESKI_GUN = 45;                                              // 45 günden uzun süredir gelmeyene hatırlatma gitmez
const GUN = 86400000;
const WHATSAPP_ACIK = env('WHATSAPP_ACIK') === '1';         // ilk aşamada kapalı: sadece e-posta

type Aday = {
  user_id: string; email: string; ad: string; telefon: string | null;
  eposta_izni: boolean; whatsapp_izni: boolean;
  kayit: string; son_aktif: string; tamamlanan: number;
  satin_aldi: boolean; sinirli: boolean;
  son_hatirlatma: string | null; satis_sayisi: number; son_satis: string | null; son_mesaj: string | null;
};

const ms = (s: string | null) => (s ? new Date(s).getTime() : 0);
const bekle = (n: number) => new Promise((r) => setTimeout(r, n));

async function rest(yol: string, init: RequestInit = {}) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${yol}`, {
    ...init,
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
  });
  if (!r.ok) throw new Error(`Supabase ${yol}: ${r.status} ${await r.text()}`);
  return r.status === 204 ? null : r.json().catch(() => null);
}

async function kaydet(user_id: string, tur: string, kanal: string, adim: number, hata: string | null) {
  await rest('bildirim_gonderimleri', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ user_id, tur, kanal, adim, durum: hata ? 'hata' : 'gonderildi', hata: hata ? hata.slice(0, 500) : null }),
  });
}

// Görünen bağlantı sitedeki onay sayfasına gider; e-posta istemcisinin "tek tıkla çık" düğmesi doğrudan fonksiyona.
const iptalSayfasi = (sorgu: string) => `${SITE_URL}/abonelik.html?${sorgu}`;
const iptalFonksiyonu = (sorgu: string) => `${SUPABASE_URL}/functions/v1/abonelik-iptal?${sorgu}`;

async function epostaGonder(alici: string, e: Eposta, userId: string | null): Promise<string | null> {
  const key = env('RESEND_API_KEY');
  if (!key) return 'RESEND_API_KEY tanımlı değil';
  const sorgu = userId ? await iptalSorgusu(userId, 'eposta') : '';
  const iptal = userId ? iptalSayfasi(sorgu) : `mailto:${YANIT_ADRESI}?subject=Abonelikten%20%C3%A7%C4%B1k`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: GONDEREN,
      to: [alici],
      reply_to: YANIT_ADRESI,
      subject: e.konu,
      html: epostaHtml(e, SITE_URL, iptal),
      text: epostaDuzMetin(e, SITE_URL, iptal),
      headers: userId ? { 'List-Unsubscribe': `<${iptalFonksiyonu(sorgu)}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } : {},
    }),
  });
  return r.ok ? null : `Resend ${r.status}: ${await r.text()}`;
}

// 05XXXXXXXXX → 905XXXXXXXXX
function whatsappNumarasi(tel: string | null): string | null {
  const d = String(tel || '').replace(/\D/g, '');
  if (/^05\d{9}$/.test(d)) return '9' + d;
  if (/^905\d{9}$/.test(d)) return d;
  if (/^5\d{9}$/.test(d)) return '90' + d;
  return null;
}

async function whatsappGonder(tel: string, ad: string, userId: string | null): Promise<string | null> {
  const token = env('WHATSAPP_TOKEN');
  const phoneId = env('WHATSAPP_PHONE_ID');
  const sablon = env('WHATSAPP_SABLON', 'prof_lingo_hatirlatma');
  if (!token || !phoneId) return 'WhatsApp ayarları yok';
  const ilkAd = (String(ad || '').trim().split(/\s+/)[0] || 'merhaba');
  const iptal = userId ? await iptalSorgusu(userId, 'whatsapp') : 'u=deneme&k=whatsapp&t=deneme';
  const r = await fetch(`https://graph.facebook.com/${env('WHATSAPP_API_SURUM', 'v23.0')}/${phoneId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: tel,
      type: 'template',
      template: {
        name: sablon,
        language: { code: env('WHATSAPP_DIL', 'tr') },
        components: [
          { type: 'body', parameters: [{ type: 'text', text: ilkAd }] },
          // 2. düğme "Mesajları durdur": adresin sonuna kişiye özel iptal kodu eklenir
          { type: 'button', sub_type: 'url', index: '1', parameters: [{ type: 'text', text: iptal }] },
        ],
      },
    }),
  });
  return r.ok ? null : `WhatsApp ${r.status}: ${await r.text()}`;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('POST bekleniyor', { status: 405 });
  const gizli = env('CRON_SECRET');
  if (!gizli || req.headers.get('x-cron-secret') !== gizli) return new Response('Yetkisiz', { status: 401 });
  const govde = await req.json().catch(() => ({}));

  // Deneme: bütün e-posta örnekleri tek adrese
  if (govde.deneme) {
    // İsteğe bağlı: {"deneme": "...", "kitle": "sicak"} sadece o kitlenin serisini gönderir
    const ORNEK: Record<Kitle, number> = { soguk: 0, ilik: 2, sicak: 3 };
    const kitleler = (['soguk', 'ilik', 'sicak'] as Kitle[]).filter((x) => !govde.kitle || govde.kitle === x);
    const sonuc: Record<string, string> = {};
    const ornekler: [string, Eposta][] = [['hatirlatma', hatirlatmaEpostasi({ ad: 'Berker', tamamlanan: 2 })]];
    for (const x of kitleler) {
      for (let i = 0; i < SERI_UZUNLUGU[x]; i++) ornekler.push([`${x}_${i + 1}`, satisEpostasi(i, { ad: 'Berker', tamamlanan: ORNEK[x] }, x)]);
    }
    for (const [ad, e] of ornekler) {
      sonuc[ad] = (await epostaGonder(String(govde.deneme), { ...e, konu: `[DENEME ${ad}] ${e.konu}` }, null)) ?? 'gönderildi';
      await bekle(600);
    }
    return Response.json(sonuc);
  }
  if (govde.deneme_whatsapp) {
    const tel = whatsappNumarasi(String(govde.deneme_whatsapp));
    if (!tel) return Response.json({ hata: 'Numara 05XXXXXXXXX biçiminde olmalı' }, { status: 400 });
    return Response.json({ whatsapp: (await whatsappGonder(tel, 'Berker', null)) ?? 'gönderildi' });
  }

  const kuru = !!govde.kuru;
  const simdi = Date.now();
  const adaylar = (await rest('rpc/bildirim_adaylari', { method: 'POST', body: '{}' })) as Aday[];
  const plan: { a: Aday; tur: 'hatirlatma' | 'satis'; kanal: 'eposta' | 'whatsapp'; adim: number }[] = [];

  for (const a of adaylar) {
    // Bugün (son 20 saatte) zaten mesaj aldıysa bekle
    if (simdi - ms(a.son_mesaj) < 20 * 3600000) continue;
    const gelmedi = simdi - ms(a.son_aktif);

    // 1) 3 gün gelmeyenlere hatırlatma (bu gelmeme döneminde henüz gönderilmediyse)
    if (gelmedi >= GELMEME_GUN * GUN && gelmedi < ESKI_GUN * GUN && ms(a.son_hatirlatma) < ms(a.son_aktif)) {
      const tel = whatsappNumarasi(a.telefon);
      if (a.eposta_izni) plan.push({ a, tur: 'hatirlatma', kanal: 'eposta', adim: 0 });
      if (WHATSAPP_ACIK && a.whatsapp_izni && tel) plan.push({ a, tur: 'hatirlatma', kanal: 'whatsapp', adim: 0 });
      continue;
    }

    // 2) Satış serisi: paket almamış, sınırlı (yeni) hesap, e-posta izni var, yönetici değil
    if (!a.eposta_izni || a.satin_aldi || !a.sinirli || ADMIN.includes(String(a.email).toLowerCase())) continue;
    const adim = a.satis_sayisi;
    const zamani = ms(a.kayit) + satisGunu(adim) * GUN;
    if (simdi >= zamani && simdi - ms(a.son_satis) >= 2 * GUN) plan.push({ a, tur: 'satis', kanal: 'eposta', adim });
  }

  const secilen = plan.slice(0, LIMIT);
  if (kuru) {
    return Response.json({
      toplam_aday: adaylar.length,
      gonderilecek: plan.length,
      bu_calismada: secilen.length,
      liste: secilen.map((p) => ({ email: p.a.email, tur: p.tur, kanal: p.kanal, kitle: kitle(p.a.tamamlanan), adim: p.adim + (p.tur === 'satis' ? 1 : 0) })),
    });
  }

  let basarili = 0, hatali = 0;
  for (const p of secilen) {
    const k: Kisi = { ad: p.a.ad, tamamlanan: p.a.tamamlanan };
    let hata: string | null;
    try {
      if (p.kanal === 'eposta') {
        const e = p.tur === 'hatirlatma' ? hatirlatmaEpostasi(k) : satisEpostasi(p.adim, k);
        hata = await epostaGonder(p.a.email, e, p.a.user_id);
      } else {
        hata = await whatsappGonder(whatsappNumarasi(p.a.telefon)!, p.a.ad, p.a.user_id);
      }
    } catch (err) {
      hata = String((err as Error)?.message || err);
    }
    // Ayar eksikse kayıt düşme: ayarlar tamamlanınca o kişiye yine gönderilsin
    if (hata && /tanımlı değil|ayarları yok/.test(hata)) { hatali++; continue; }
    await kaydet(p.a.user_id, p.tur, p.kanal, p.adim, hata);
    hata ? hatali++ : basarili++;
    await bekle(600); // Resend: saniyede en fazla 2 istek
  }
  return Response.json({ toplam_aday: adaylar.length, gonderilecek: plan.length, basarili, hatali, kalan: plan.length - secilen.length });
});
