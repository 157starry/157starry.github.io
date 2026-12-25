-- Verbum Diei: allow the "Ruby glitter" paper (red glitter, gold ink). Already run on 25 Dec 2026.
alter table star_verbum drop constraint if exists star_verbum_color_check;
alter table star_verbum add constraint star_verbum_color_check
  check (color is null or color in ('cream','pink','lilac','blue','green','christmas','polka','polkapink','polkalilac','polkablue','starry','ruby'));
