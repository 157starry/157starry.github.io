-- Verbum Diei · seri "princeps s(T☆R)light" (1/6 – 6/6), Dec 4 2026
-- Run once in Supabase › SQL Editor.

-- 1) Urutan: kartu 1/6 tampil paling atas, 6/6 paling bawah.
--    (Halaman mengurutkan dari yang terbaru, jadi 1/6 dibuat "paling baru".)
update star_verbum
set created_at = now() - make_interval(mins => split_part(trim(context), '/', 1)::int)
where trim(context) ~ '^[1-6]/6$';

-- 2) Spasi di kartu 2/6: "Light= cahaya" -> "Light = cahaya"
update star_verbum
set body = replace(body, 'Light= cahaya', 'Light = cahaya')
where body like '%Light= cahaya%';

-- Cek hasilnya:
select context, left(body, 40) as awal, created_at
from star_verbum where trim(context) ~ '^[1-6]/6$' order by created_at desc;
