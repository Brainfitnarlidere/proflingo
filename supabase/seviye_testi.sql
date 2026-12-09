-- Prof Lingo — Seviye ölçümü sonuçları (js/seviye-testi.js)
-- Supabase SQL Editor'da bir kez çalıştırın. Tekrar çalıştırmak güvenlidir.
-- Editör "Only singular query allowed" derse: supabase/seviye_testi_adimlar/ içindeki 6 dosyayı sırayla tek tek çalıştırın.
-- (Supabase editörü fonksiyon tanımını okuyamadığı için bu dosyada fonksiyon yok.)
--
-- Her bitirilen ölçüm bir satır olarak saklanır (başlangıç = 0, sonra 35, 70, 91. bölüm sonrası).
-- Kullanıcı sadece KENDİ satırını ekleyip okuyabilir (RLS); silemez, değiştiremez.
-- Puan veritabanında doğru / toplam'dan hesaplanır.
-- Raporlar (Table Editor): "seviye_testi_rapor" (kişi başına öncesi/sonrası) ve
-- "seviye_testi_detay" (her ölçüm ayrı satır). İkisi de tarayıcıdan erişilemez.
-- KVKK: bu veri aydınlatma metninde "öğrenme ilerlemesi" olarak belirtilmelidir.

create table if not exists public.seviye_testi_sonuclari (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  dil text not null default 'en' check (dil in ('en', 'it', 'de')),
  olcum integer not null check (olcum in (0, 35, 70, 91)),
  dogru integer not null check (dogru >= 0),
  toplam integer not null check (toplam > 0 and toplam <= 300),
  puan integer generated always as (round(dogru * 100.0 / toplam)::integer) stored,
  en_uzun_seri integer not null default 0 check (en_uzun_seri >= 0),
  bolum_ozet jsonb not null default '[]'::jsonb,
  sorular text not null default '' check (length(sorular) <= 300),
  cevaplar jsonb not null default '[]'::jsonb,
  olusturuldu timestamptz not null default now(),
  check (dogru <= toplam)
);
create index if not exists seviye_testi_user on public.seviye_testi_sonuclari (user_id, dil, olcum);

alter table public.seviye_testi_sonuclari enable row level security;
drop policy if exists "seviye_select_own" on public.seviye_testi_sonuclari;
create policy "seviye_select_own" on public.seviye_testi_sonuclari for select using (auth.uid() = user_id);
drop policy if exists "seviye_insert_own" on public.seviye_testi_sonuclari;
create policy "seviye_insert_own" on public.seviye_testi_sonuclari for insert with check (auth.uid() = user_id);
revoke all on public.seviye_testi_sonuclari from anon, authenticated;
grant select, insert on public.seviye_testi_sonuclari to authenticated;

-- Her ölçüm ayrı satır (Türkiye saatiyle)
create or replace view public.seviye_testi_detay with (security_invoker = true) as
select
  s.olusturuldu at time zone 'Europe/Istanbul' as tarih,
  p.name as ad_soyad,
  p.email,
  s.dil,
  s.olcum,
  s.puan,
  s.dogru,
  s.toplam,
  s.en_uzun_seri,
  s.bolum_ozet
from public.seviye_testi_sonuclari s
join public.profiles p on p.id = s.user_id
order by s.olusturuldu desc;
revoke all on public.seviye_testi_detay from anon, authenticated;

-- Kişi başına öncesi / sonrası ve toplam artış (son ölçüm - başlangıç)
create or replace view public.seviye_testi_rapor with (security_invoker = true) as
select
  p.name as ad_soyad,
  p.email,
  s.dil,
  max(case when s.olcum = 0 then s.puan end) as baslangic,
  max(case when s.olcum = 35 then s.puan end) as bolum_35,
  max(case when s.olcum = 70 then s.puan end) as bolum_70,
  max(case when s.olcum = 91 then s.puan end) as bolum_91,
  coalesce(max(case when s.olcum = 91 then s.puan end), max(case when s.olcum = 70 then s.puan end),
           max(case when s.olcum = 35 then s.puan end)) - max(case when s.olcum = 0 then s.puan end) as toplam_artis,
  max(s.olusturuldu) at time zone 'Europe/Istanbul' as son_olcum
from public.seviye_testi_sonuclari s
join public.profiles p on p.id = s.user_id
group by p.id, p.name, p.email, s.dil
order by son_olcum desc;
revoke all on public.seviye_testi_rapor from anon, authenticated;

-- Örnek: hiç ölçüm yapmamış kayıtlı kullanıcılar
--   select p.name, p.email from public.profiles p
--   where not exists (select 1 from public.seviye_testi_sonuclari s where s.user_id = p.id);
