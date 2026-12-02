-- Prof Lingo — Şifre kuralları: son 3 şifre tekrar kullanılamaz, 6 ayda bir şifre yenileme hatırlatması
-- auth_fix.sql'den sonra Supabase SQL Editor'da çalıştırın. Tekrar çalıştırmak güvenlidir.
--
-- Şifreler düz metin olarak HİÇBİR YERDE saklanmaz. Supabase Auth şifreyi bcrypt hash'i olarak
-- auth.users.encrypted_password'da tutar; şifre değişince eski HASH sifre_gecmisi tablosuna
-- kopyalanır (en fazla 2 eski hash; şimdiki şifreyle birlikte son 3 şifre).
-- Tabloya tarayıcıdan erişim yoktur (RLS açık, yetki yok); sadece aşağıdaki fonksiyonlar kullanır.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.sifre_gecmisi (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  hash text not null,
  degisti timestamptz not null default now()   -- bu şifrenin bırakıldığı (yenisinin konduğu) an
);
create index if not exists sifre_gecmisi_user on public.sifre_gecmisi (user_id, degisti desc);
alter table public.sifre_gecmisi enable row level security;
revoke all on public.sifre_gecmisi from anon, authenticated;

-- Şifre değişince eski hash'i geçmişe yaz, 2'den eskileri sil
create or replace function public.sifre_degisince()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if old.encrypted_password is not null and old.encrypted_password <> ''
     and new.encrypted_password is distinct from old.encrypted_password then
    insert into public.sifre_gecmisi (user_id, hash) values (old.id, old.encrypted_password);
    delete from public.sifre_gecmisi
     where user_id = old.id
       and id not in (select id from public.sifre_gecmisi where user_id = old.id
                      order by degisti desc, id desc limit 2);
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_password_changed on auth.users;
create trigger on_auth_user_password_changed
  after update of encrypted_password on auth.users
  for each row execute function public.sifre_degisince();

-- Yeni şifre son 3 şifreden biri mi? (şimdiki + 2 eski). Sadece giriş yapmış kullanıcı, kendi şifresi için.
create or replace function public.sifre_daha_once_kullanildi(p_sifre text)
returns boolean
language plpgsql
security definer set search_path = public, extensions
as $$
declare
  uid uuid := auth.uid();
  h text;
begin
  if uid is null then raise exception 'Giriş yapılmamış'; end if;
  if p_sifre is null or p_sifre = '' then return false; end if;
  select encrypted_password into h from auth.users where id = uid;
  if h is not null and h <> '' and extensions.crypt(p_sifre, h) = h then return true; end if;
  for h in select hash from public.sifre_gecmisi where user_id = uid order by degisti desc, id desc limit 2 loop
    if extensions.crypt(p_sifre, h) = h then return true; end if;
  end loop;
  return false;
end;
$$;

-- Şifre en son ne zaman kondu? (hiç değişmediyse hesabın açıldığı an) ve kaç gün geçti
create or replace function public.sifre_yasi()
returns jsonb
language plpgsql
security definer set search_path = public
as $$
declare
  uid uuid := auth.uid();
  son timestamptz;
begin
  if uid is null then raise exception 'Giriş yapılmamış'; end if;
  select max(degisti) into son from public.sifre_gecmisi where user_id = uid;
  if son is null then select created_at into son from auth.users where id = uid; end if;
  return jsonb_build_object('son_degisim', son,
                            'gun', floor(extract(epoch from (now() - son)) / 86400)::int);
end;
$$;

revoke all on function public.sifre_daha_once_kullanildi(text) from public, anon;
revoke all on function public.sifre_yasi() from public, anon;
grant execute on function public.sifre_daha_once_kullanildi(text) to authenticated;
grant execute on function public.sifre_yasi() to authenticated;
