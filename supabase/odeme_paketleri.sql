-- Prof Lingo — Ücretli paketler (ilk 3 bölüm ücretsiz, sonrası paket ya da kod)
-- Supabase Dashboard → SQL Editor'a yapıştırıp "Run" deyin. Tekrar çalıştırmak güvenlidir.
--
-- NASIL KULLANILIR
--   Paket açmak:  Table Editor → profiles → kişinin satırı → paket_45 ya da paket_90 kutusunu
--                 false'tan true'ya çevirip Save. Bitiş tarihi (paket_bitis) otomatik 1 yıl sonrası olur.
--                 paket_45 = 1-45. bölümler, paket_90 = bütün bölümler.
--   Kişiyi e-postayla bulmak (SQL Editor):
--       update public.profiles set paket_45 = true where email = 'kisi@ornek.com';
--   Kod üretmek (kişi uygulamada "Kodum var" alanına yazar, paketi kendiliğinden açılır):
--       insert into public.erisim_kodlari (kod, paket, aciklama) values ('AYSE-4521', 45, 'Ayşe, elden');
--       insert into public.erisim_kodlari (kod, paket, aciklama) values ('MEHMET-9087', 90, 'Mehmet, havale');
--     Kodlar tek kullanımlıktır; kullanılınca kullanildi = true, kullanan ve zamanı yazılır.
--     Kullanılan kodları görmek: Table Editor → erisim_kodlari.
--   Birini sınırsız yapmak (eski üye gibi): update public.profiles set sinirli = false where email = '...';

-- 1) Sütunlar. "sinirli" eklenirken mevcut bütün üyeler false olur (eskiler sınırsız kalır),
--    sonra varsayılan true yapılır: bundan sonra kayıt olanlar ilk 3 bölümle sınırlı başlar.
alter table public.profiles add column if not exists sinirli boolean not null default false;
alter table public.profiles alter column sinirli set default true;
alter table public.profiles add column if not exists paket_45 boolean not null default false;
alter table public.profiles add column if not exists paket_90 boolean not null default false;
alter table public.profiles add column if not exists paket_bitis date;
alter table public.profiles add column if not exists kod_hata_sayisi integer not null default 0;
alter table public.profiles add column if not exists kod_hata_zamani timestamptz;

-- Tarayıcı bu sütunları değiştiremez: sadece ad ve telefon güncellenebilir (xp_guvenlik.sql ile aynı)
revoke insert, update on public.profiles from authenticated, anon;
grant select on public.profiles to authenticated;
grant insert (id, email, name, phone) on public.profiles to authenticated;
grant update (name, phone) on public.profiles to authenticated;

-- 2) Paket true yapılınca bitiş tarihi 1 yıl sonrası olsun (Berker elle ayrı bir tarih yazarsa o kalır)
create or replace function public.paket_bitis_ayarla()
returns trigger
language plpgsql
as $$
begin
  if (new.paket_45 and not coalesce(old.paket_45, false))
     or (new.paket_90 and not coalesce(old.paket_90, false)) then
    if new.paket_bitis is not distinct from old.paket_bitis
       and (new.paket_bitis is null or new.paket_bitis < current_date) then
      new.paket_bitis := current_date + interval '1 year';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_paket_bitis on public.profiles;
create trigger profiles_paket_bitis
  before update on public.profiles
  for each row execute function public.paket_bitis_ayarla();

-- 3) Erişim kodları (sadece Berker görür; tarayıcı tabloyu okuyamaz)
create table if not exists public.erisim_kodlari (
  kod text primary key,
  paket integer not null check (paket in (45, 90)),
  aciklama text,
  kullanildi boolean not null default false,
  kullanan uuid references auth.users(id) on delete set null,
  kullanim_zamani timestamptz,
  olusturma timestamptz not null default now()
);
alter table public.erisim_kodlari enable row level security;
revoke all on public.erisim_kodlari from anon, authenticated;

-- Kodları büyük harfe çevirip boşlukları atarak sakla (girişte de aynısı yapılır)
create or replace function public.erisim_kodu_duzenle()
returns trigger language plpgsql as $$
begin
  new.kod := upper(regexp_replace(new.kod, '\s', '', 'g'));
  return new;
end;
$$;
drop trigger if exists erisim_kodlari_duzenle on public.erisim_kodlari;
create trigger erisim_kodlari_duzenle
  before insert or update of kod on public.erisim_kodlari
  for each row execute function public.erisim_kodu_duzenle();

-- 4) Kod kullanma. Saatte 10'dan fazla yanlış deneme engellenir.
--    Döner: {"ok": true, "paket": 45, "profil": {...}} ya da {"ok": false, "mesaj": "..."}
create or replace function public.kod_kullan(p_kod text)
returns jsonb
language plpgsql
security definer set search_path = public
as $$
declare
  uid uuid := auth.uid();
  k public.erisim_kodlari;
  prof public.profiles;
  temiz text := upper(regexp_replace(coalesce(p_kod, ''), '\s', '', 'g'));
begin
  if uid is null then
    return jsonb_build_object('ok', false, 'mesaj', 'Giriş yapılmamış.');
  end if;
  select * into prof from public.profiles where id = uid for update;
  if not found then
    return jsonb_build_object('ok', false, 'mesaj', 'Profil bulunamadı.');
  end if;
  if prof.kod_hata_zamani is not null and prof.kod_hata_zamani > now() - interval '1 hour'
     and prof.kod_hata_sayisi >= 10 then
    return jsonb_build_object('ok', false, 'mesaj', 'Çok fazla deneme yapıldı. Lütfen 1 saat sonra tekrar deneyin.');
  end if;

  select * into k from public.erisim_kodlari where kod = temiz for update;
  if not found or k.kullanildi then
    update public.profiles set
      kod_hata_sayisi = case when kod_hata_zamani is null or kod_hata_zamani < now() - interval '1 hour'
                             then 1 else kod_hata_sayisi + 1 end,
      kod_hata_zamani = case when kod_hata_zamani is null or kod_hata_zamani < now() - interval '1 hour'
                             then now() else kod_hata_zamani end
    where id = uid;
    return jsonb_build_object('ok', false, 'mesaj',
      case when found then 'Bu kod daha önce kullanılmış.' else 'Kod geçersiz.' end);
  end if;

  update public.erisim_kodlari
     set kullanildi = true, kullanan = uid, kullanim_zamani = now()
   where kod = k.kod;

  update public.profiles set
    paket_45 = paket_45 or k.paket = 45,
    paket_90 = paket_90 or k.paket = 90,
    paket_bitis = greatest(coalesce(paket_bitis, current_date), current_date) + interval '1 year',
    kod_hata_sayisi = 0
  where id = uid
  returning * into prof;

  return jsonb_build_object('ok', true, 'paket', k.paket, 'profil', to_jsonb(prof));
end;
$$;

revoke all on function public.kod_kullan(text) from public, anon;
grant execute on function public.kod_kullan(text) to authenticated;

-- 5) Özet
do $$
declare s int; e int;
begin
  select count(*) filter (where sinirli), count(*) filter (where not sinirli) into s, e from public.profiles;
  raise notice 'Hazır. Sınırsız (eski) üye: %, sınırlı üye: %', e, s;
end $$;
