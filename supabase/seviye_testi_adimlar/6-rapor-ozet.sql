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
