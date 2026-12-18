-- Prof Lingo — "Sorun bildir" raporları (js/sorun-bildir.js, izleme: sorun-izle.html)
-- Supabase Dashboard → SQL Editor → bu dosyanın tamamını yapıştır → Run. Tekrar çalıştırmak güvenlidir.
--
-- Kullanıcı sadece KENDİ raporunu ekleyebilir; okuyamaz, değiştiremez, silemez.
-- Raporları yalnızca admin (berkeryildizsahan@gmail.com) sorun-izle.html sayfasından
-- sorun_raporlari_liste / sorun_raporu_getir fonksiyonlarıyla görür; ayrıca Table Editor'da
-- "sorun_raporlari" tablosunda da durur.
-- İçerik: ekranın son ~10-20 saniyesinin DOM kaydı (form alanları maskeli, profil ve giriş
-- ekranı kayda girmez), oyun durumu, son olaylar. Ad / e-posta yazılmaz; user_id tutulur.

create table if not exists public.sorun_raporlari (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  olusturuldu timestamptz not null default now(),
  dil text,
  bolum integer,
  ekran text,
  soru_turu text,
  aciklama text not null default '' check (length(aciklama) <= 500),
  otomatik boolean not null default false,
  durum jsonb not null default '{}'::jsonb,
  olaylar jsonb not null default '[]'::jsonb,
  kayit_bicim text not null default 'json',
  kayit text not null default '' check (length(kayit) <= 5000000),
  kayit_olay_sayisi integer not null default 0,
  incelendi boolean not null default false
);
create index if not exists sorun_raporlari_tarih on public.sorun_raporlari (olusturuldu desc);

alter table public.sorun_raporlari enable row level security;
drop policy if exists "sorun_insert_own" on public.sorun_raporlari;
create policy "sorun_insert_own" on public.sorun_raporlari for insert to authenticated with check (auth.uid() = user_id);
revoke all on public.sorun_raporlari from anon, authenticated;
grant insert (dil, bolum, ekran, soru_turu, aciklama, otomatik, durum, olaylar, kayit_bicim, kayit, kayit_olay_sayisi)
  on public.sorun_raporlari to authenticated;

-- Admin: son raporların listesi (kayıt verisi olmadan)
create or replace function public.sorun_raporlari_liste(p_limit int default 100)
returns table (id bigint, olusturuldu timestamptz, dil text, bolum integer, ekran text, soru_turu text,
               aciklama text, otomatik boolean, kayit_olay_sayisi integer, incelendi boolean)
language sql security definer set search_path = public as $$
  select r.id, r.olusturuldu, r.dil, r.bolum, r.ekran, r.soru_turu, r.aciklama, r.otomatik, r.kayit_olay_sayisi, r.incelendi
  from public.sorun_raporlari r
  where lower(coalesce(auth.jwt() ->> 'email', '')) = 'berkeryildizsahan@gmail.com'
  order by r.olusturuldu desc
  limit least(greatest(coalesce(p_limit, 100), 1), 500);
$$;

-- Admin: tek raporun tamamı
create or replace function public.sorun_raporu_getir(p_id bigint)
returns setof public.sorun_raporlari
language sql security definer set search_path = public as $$
  select * from public.sorun_raporlari
  where id = p_id and lower(coalesce(auth.jwt() ->> 'email', '')) = 'berkeryildizsahan@gmail.com';
$$;

-- Admin: incelendi işareti
create or replace function public.sorun_raporu_incelendi(p_id bigint, p_deger boolean default true)
returns void
language sql security definer set search_path = public as $$
  update public.sorun_raporlari set incelendi = coalesce(p_deger, true)
  where id = p_id and lower(coalesce(auth.jwt() ->> 'email', '')) = 'berkeryildizsahan@gmail.com';
$$;

revoke all on function public.sorun_raporlari_liste(int) from public, anon;
revoke all on function public.sorun_raporu_getir(bigint) from public, anon;
revoke all on function public.sorun_raporu_incelendi(bigint, boolean) from public, anon;
grant execute on function public.sorun_raporlari_liste(int) to authenticated;
grant execute on function public.sorun_raporu_getir(bigint) to authenticated;
grant execute on function public.sorun_raporu_incelendi(bigint, boolean) to authenticated;

-- Bölüm sonuçları: her bölüm bitişinde yanlış sayısı (7'nin katı tekrar bölümlerinde
-- "son 6 bölümde 1'den fazla hata yapan" kullanıcıya ek alt bölümler açmak için, js/game/tekrar-alt-bolum.js)
create table if not exists public.bolum_sonuclari (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  dil text not null check (dil in ('en', 'it', 'de')),
  bolum integer not null check (bolum between 1 and 500),
  hata integer not null default 0 check (hata between 0 and 1000),
  dogru integer not null default 0 check (dogru between 0 and 5000),
  guncellendi timestamptz not null default now(),
  primary key (user_id, dil, bolum)
);
alter table public.bolum_sonuclari enable row level security;
drop policy if exists "bolum_sonuc_select_own" on public.bolum_sonuclari;
create policy "bolum_sonuc_select_own" on public.bolum_sonuclari for select to authenticated using (auth.uid() = user_id);
drop policy if exists "bolum_sonuc_insert_own" on public.bolum_sonuclari;
create policy "bolum_sonuc_insert_own" on public.bolum_sonuclari for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "bolum_sonuc_update_own" on public.bolum_sonuclari;
create policy "bolum_sonuc_update_own" on public.bolum_sonuclari for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
revoke all on public.bolum_sonuclari from anon, authenticated;
grant select, insert, update on public.bolum_sonuclari to authenticated;
