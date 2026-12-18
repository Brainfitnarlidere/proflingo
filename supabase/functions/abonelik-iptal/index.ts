// Prof Lingo — "abonelik-iptal" Edge Function
// E-postadaki "abonelikten çık" bağlantısı ve WhatsApp'taki "Mesajları durdur" düğmesi buraya gelir.
// GET: proflingo.com/abonelik.html onay sayfasına yönlendirir. POST: izni kapatır
// (abonelik.html ve e-posta istemcilerinin tek tıkla çıkışı POST yapar).
// İzin, uygulamanın profilindeki anahtarla aynı yerde (user_metadata) kapatılır.

import { dogrula } from '../_shared/imza.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const SITE_URL = Deno.env.get('SITE_URL') ?? 'https://proflingo.com';

const KANAL: Record<string, { ad: string; alan: string; tarih: string }> = {
  eposta: { ad: 'kampanya ve hatırlatma e-postaları', alan: 'kampanya_eposta', tarih: 'kampanya_ret_tarihi' },
  whatsapp: { ad: 'WhatsApp hatırlatma ve kampanya mesajları', alan: 'kampanya_whatsapp', tarih: 'whatsapp_ret_tarihi' },
};

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
};
const json = (v: unknown, status = 200) => Response.json(v, { status, headers: CORS });

async function iznikapat(userId: string, kanal: string) {
  const k = KANAL[kanal];
  const h = { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, 'Content-Type': 'application/json' };
  const r = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${userId}`, { headers: h });
  if (!r.ok) throw new Error('Kullanıcı bulunamadı');
  const u = await r.json();
  const md = { ...(u.user_metadata || {}), [k.alan]: false, [k.tarih]: new Date().toISOString(), [`${k.alan}_ret_kaynagi`]: 'abonelik_baglantisi' };
  const g = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${userId}`, { method: 'PUT', headers: h, body: JSON.stringify({ user_metadata: md }) });
  if (!g.ok) throw new Error('Kaydedilemedi');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  const url = new URL(req.url);

  // GET: Supabase adresinde HTML sayfa gösterilemediği için sitedeki abonelik.html sayfasına yönlendir
  if (req.method === 'GET') {
    return new Response(null, { status: 302, headers: { Location: `${SITE_URL}/abonelik.html${url.search}` } });
  }
  if (req.method !== 'POST') return json({ hata: 'POST bekleniyor' }, 405);

  // Parametreler adres satırında (e-posta istemcisinin tek tıkla çıkışı) ya da JSON gövdede (abonelik.html)
  let u = url.searchParams.get('u') ?? '';
  let k = url.searchParams.get('k') ?? '';
  let t = url.searchParams.get('t') ?? '';
  if (!u && (req.headers.get('content-type') || '').includes('application/json')) {
    const g = await req.json().catch(() => ({}));
    u = String(g.u || ''); k = String(g.k || ''); t = String(g.t || '');
  }
  if (!KANAL[k] || !(await dogrula(u, k, t).catch(() => false))) return json({ hata: 'gecersiz' }, 400);
  try {
    await iznikapat(u, k);
  } catch (_e) {
    return json({ hata: 'kaydedilemedi' }, 500);
  }
  return json({ ok: true, kanal: k });
});
