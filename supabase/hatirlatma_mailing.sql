-- Prof Lingo — Otomatik hatırlatma (3 gün gelmeyenler) ve satış e-postaları
-- oturum_takibi.sql ve odeme_paketleri.sql'den SONRA çalıştırın. Tekrar çalıştırmak güvenlidir.
--
-- Ne yapar?
--  1) bildirim_gonderimleri: kime, ne zaman, hangi kanaldan (e-posta / WhatsApp) mesaj gittiğinin kaydı.
--     Aynı kişiye aynı mesajın iki kez gitmesini bu tablo engeller.
--  2) bildirim_adaylari(): "hatirlatma" adlı Edge Function'ın her çalıştığında okuduğu liste.
--     Sadece sunucu (service_role) çağırabilir; tarayıcıdan erişilemez.
--  3) bildirim_ozet: Table Editor'da kime ne gittiğini kolayca görmen için.
--
-- İzinler user_metadata içinde tutulur (uygulama zaten böyle yazıyor):
--   kampanya_eposta  = true  → e-posta gönderilebilir
--   kampanya_whatsapp = true → WhatsApp gönderilebilir (telefon numarası da varsa)
-- İzni olmayan kişiye HİÇBİR mesaj gitmez (6563 sayılı Kanun / İYS).
-- Hata alan gönderim de kayda geçer; böylece bozuk bir adrese saatte bir tekrar denenmez.

create table if not exists public.bildirim_gonderimleri (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  tur text not null check (tur in ('hatirlatma', 'satis')),
  kanal text not null check (kanal in ('eposta', 'whatsapp')),
  adim integer not null default 0,           -- satış serisinde kaçıncı e-posta (0'dan başlar)
  durum text not null default 'gonderildi' check (durum in ('gonderildi', 'hata')),
  hata text,
  gonderildi timestamptz not null default now()
);
create index if not exists bildirim_user_tur on public.bildirim_gonderimleri (user_id, tur, gonderildi desc);

alter table public.bildirim_gonderimleri enable row level security;
revoke all on public.bildirim_gonderimleri from anon, authenticated;
-- (Politika yok: tarayıcı hiç okuyamaz/yazamaz. Edge Function service_role ile çalışır.)

-- Edge Function'ın okuduğu liste: e-postası onaylı, en az bir kanala izni olan herkes.
create or replace function public.bildirim_adaylari()
returns table (
  user_id uuid,
  email text,
  ad text,
  telefon text,
  eposta_izni boolean,
  whatsapp_izni boolean,
  kayit timestamptz,
  son_aktif timestamptz,
  tamamlanan integer,
  satin_aldi boolean,
  sinirli boolean,
  son_hatirlatma timestamptz,
  satis_sayisi integer,
  son_satis timestamptz,
  son_mesaj timestamptz
)
language sql
security definer set search_path = public
as $$
  select
    u.id,
    u.email::text,
    coalesce(nullif(p.name, ''), u.raw_user_meta_data->>'full_name', '')::text,
    coalesce(nullif(p.phone, ''), u.raw_user_meta_data->>'phone')::text,
    coalesce((u.raw_user_meta_data->>'kampanya_eposta')::boolean, false),
    coalesce((u.raw_user_meta_data->>'kampanya_whatsapp')::boolean, false),
    u.created_at,
    greatest(
      (select max(o.son_aktif) from public.oturumlar o where o.user_id = u.id),
      u.last_sign_in_at,
      u.created_at
    ),
    coalesce(jsonb_array_length(p.completed_chapters), 0),
    coalesce(p.paket_45, false) or coalesce(p.paket_90, false),
    coalesce(p.sinirli, false),
    (select max(b.gonderildi) from public.bildirim_gonderimleri b
      where b.user_id = u.id and b.tur = 'hatirlatma'),
    (select count(*)::int from public.bildirim_gonderimleri b
      where b.user_id = u.id and b.tur = 'satis' and b.kanal = 'eposta' and b.durum = 'gonderildi'),
    (select max(b.gonderildi) from public.bildirim_gonderimleri b
      where b.user_id = u.id and b.tur = 'satis'),
    (select max(b.gonderildi) from public.bildirim_gonderimleri b
      where b.user_id = u.id)
  from auth.users u
  join public.profiles p on p.id = u.id
  where u.email_confirmed_at is not null
    and u.deleted_at is null
    and (
      coalesce((u.raw_user_meta_data->>'kampanya_eposta')::boolean, false)
      or coalesce((u.raw_user_meta_data->>'kampanya_whatsapp')::boolean, false)
    );
$$;
revoke all on function public.bildirim_adaylari() from public, anon, authenticated;
grant execute on function public.bildirim_adaylari() to service_role;

-- Senin için özet (Table Editor'da "bildirim_ozet"): son gönderilenler, Türkiye saatiyle.
create or replace view public.bildirim_ozet with (security_invoker = true) as
select
  (b.gonderildi at time zone 'Europe/Istanbul') as zaman,
  p.name as ad_soyad,
  p.email,
  b.tur,
  b.kanal,
  b.adim,
  b.durum,
  b.hata
from public.bildirim_gonderimleri b
join public.profiles p on p.id = b.user_id
order by b.gonderildi desc;
revoke all on public.bildirim_ozet from anon, authenticated;

-- ── Zamanlayıcı (pg_cron) ─────────────────────────────────────────────
-- Bu kısmı KURULUM rehberindeki 5. adımda, kendi proje adresin ve gizli anahtarınla
-- ayrıca çalıştıracaksın (anahtar bu dosyaya yazılmasın diye burada yorum satırı):
--
--   create extension if not exists pg_cron;
--   create extension if not exists pg_net;
--   select cron.schedule(
--     'prof-lingo-hatirlatma',
--     '0 7-17 * * *',                       -- her gün 10:00-20:00 arası saat başı (Türkiye saati)
--     $job$
--       select net.http_post(
--         url := 'https://PROJE_KODUN.supabase.co/functions/v1/hatirlatma',
--         headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', 'CRON_SECRET_DEGERIN'),
--         body := '{}'::jsonb,
--         timeout_milliseconds := 120000
--       );
--     $job$
--   );
--
-- Durdurmak için:  select cron.unschedule('prof-lingo-hatirlatma');
