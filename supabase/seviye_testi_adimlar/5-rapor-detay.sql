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
