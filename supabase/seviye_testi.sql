-- Prof Lingo — Seviye ölçümü sonuçları (js/seviye-testi.js)
-- auth_fix.sql'den sonra Supabase SQL Editor'da bir kez çalıştırın. Tekrar çalıştırmak güvenlidir.
--
-- Her bitirilen ölçüm bir satır olarak saklanır (başlangıç = 0, sonra 35, 70, 91. bölüm sonrası).
-- Tarayıcı tabloya doğrudan yazamaz; sadece seviye_testi_kaydet() fonksiyonuyla kendi sonucunu ekler.
-- Raporlar: Table Editor'da "seviye_testi_rapor" (kişi başına öncesi/sonrası) ve
-- "seviye_testi_detay" (her ölçüm ayrı satır). İkisi de tarayıcıdan erişilemez.
-- KVKK: bu veri aydınlatma metninde "öğrenme ilerlemesi" olarak belirtilmelidir.

create table if not exists public.seviye_testi_sonuclari (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  dil text not null default 'en' check (dil in ('en', 'it', 'de')),
  olcum integer not null check (olcum in (0, 35, 70, 91)),
  puan integer not null check (puan between 0 and 100),
  dogru integer not null check (dogru >= 0),
  toplam integer not null check (toplam > 0 and toplam <= 300 and dogru <= toplam),
  en_uzun_seri integer not null default 0,
  bolum_ozet jsonb not null default '[]'::jsonb,   -- [{ "ad": "Bölüm 1-14", "d": 12, "t": 17 }, ...]
  sorular text not null default '',                -- soru başına 1 (doğru) / 0 (yanlış, bilmiyorum, emin değilim)
  cevaplar jsonb not null default '[]'::jsonb,     -- verilen cevapların yazısı ("Bilmiyorum" vb.)
  olusturuldu timestamptz not null default now()
);
create index if not exists seviye_testi_user on public.seviye_testi_sonuclari (user_id, dil, olcum, olusturuldu desc);

alter table public.seviye_testi_sonuclari enable row level security;
drop policy if exists "seviye_select_own" on public.seviye_testi_sonuclari;
create policy "seviye_select_own" on public.seviye_testi_sonuclari for select using (auth.uid() = user_id);
revoke all on public.seviye_testi_sonuclari from anon, authenticated;
grant select on public.seviye_testi_sonuclari to authenticated;

create or replace function public.seviye_testi_kaydet(
  p_olcum integer, p_puan integer, p_dogru integer, p_toplam integer,
  p_en_uzun_seri integer default 0, p_bolum_ozet jsonb default '[]'::jsonb,
  p_sorular text default '', p_cevaplar jsonb default '[]'::jsonb, p_dil text default 'en'
)
returns bigint
language plpgsql
security definer set search_path = public
as $$
declare
  uid uuid := auth.uid();
  yeni bigint;
begin
  if uid is null then raise exception 'Giriş yapılmamış'; end if;
  if p_toplam is null or p_toplam <= 0 or p_toplam > 300 or p_dogru < 0 or p_dogru > p_toplam then
    raise exception 'Geçersiz sonuç';
  end if;
  if length(coalesce(p_sorular, '')) > 300 or pg_column_size(p_cevaplar) > 20000 then
    raise exception 'Geçersiz sonuç';
  end if;
  -- Aynı ölçüm 1 dk içinde iki kez gelirse (çift tıklama, yeniden deneme) ikinci satır açılmaz
  select id into yeni from public.seviye_testi_sonuclari
   where user_id = uid and dil = coalesce(p_dil, 'en') and olcum = p_olcum and olusturuldu > now() - interval '1 minute'
   order by id desc limit 1;
  if yeni is not null then return yeni; end if;
  insert into public.seviye_testi_sonuclari
    (user_id, dil, olcum, puan, dogru, toplam, en_uzun_seri, bolum_ozet, sorular, cevaplar)
  values
    (uid, coalesce(p_dil, 'en'), p_olcum,
     round(p_dogru * 100.0 / p_toplam)::int,          -- puan sunucuda hesaplanır
     p_dogru, p_toplam, greatest(0, coalesce(p_en_uzun_seri, 0)),
     coalesce(p_bolum_ozet, '[]'::jsonb), coalesce(p_sorular, ''), coalesce(p_cevaplar, '[]'::jsonb))
  returning id into yeni;
  return yeni;
end;
$$;
revoke all on function public.seviye_testi_kaydet(integer, integer, integer, integer, integer, jsonb, text, jsonb, text) from public, anon;
grant execute on function public.seviye_testi_kaydet(integer, integer, integer, integer, integer, jsonb, text, jsonb, text) to authenticated;

-- Her ölçüm ayrı satır (Türkiye saatiyle)
create or replace view public.seviye_testi_detay with (security_invoker = true) as
select
  s.olusturuldu at time zone 'Europe/Istanbul' as tarih,
  p.name as ad_soyad,
  p.email,
  s.dil,
  case s.olcum when 0 then 'Başlangıç' else s.olcum || '. bölüm' end as olcum,
  s.puan,
  s.dogru,
  s.toplam,
  s.en_uzun_seri,
  s.bolum_ozet
from public.seviye_testi_sonuclari s
join public.profiles p on p.id = s.user_id
order by s.olusturuldu desc;
revoke all on public.seviye_testi_detay from anon, authenticated;

-- Kişi başına öncesi / sonrası (her ölçümün son sonucu) ve toplam artış
create or replace view public.seviye_testi_rapor with (security_invoker = true) as
with son as (
  select distinct on (user_id, dil, olcum) user_id, dil, olcum, puan, olusturuldu
  from public.seviye_testi_sonuclari
  order by user_id, dil, olcum, olusturuldu desc
)
select
  p.name as ad_soyad,
  p.email,
  son.dil,
  max(son.puan) filter (where son.olcum = 0)  as baslangic,
  max(son.puan) filter (where son.olcum = 35) as bolum_35,
  max(son.puan) filter (where son.olcum = 70) as bolum_70,
  max(son.puan) filter (where son.olcum = 91) as bolum_91,
  (array_agg(son.puan order by son.olcum desc))[1] - (array_agg(son.puan order by son.olcum asc))[1] as toplam_artis,
  max(son.olusturuldu) at time zone 'Europe/Istanbul' as son_olcum
from son
join public.profiles p on p.id = son.user_id
group by p.id, p.name, p.email, son.dil
order by son_olcum desc;
revoke all on public.seviye_testi_rapor from anon, authenticated;

-- Örnek: hiç ölçüm yapmamış kayıtlı kullanıcılar
--   select p.name, p.email from public.profiles p
--   where not exists (select 1 from public.seviye_testi_sonuclari s where s.user_id = p.id);
