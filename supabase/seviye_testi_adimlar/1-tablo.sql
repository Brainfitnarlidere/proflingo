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