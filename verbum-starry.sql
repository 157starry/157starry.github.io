-- Verbum Diei: allow the new "Starry navy" paper (gold ink + glitter)
alter table star_verbum drop constraint if exists star_verbum_color_check;
alter table star_verbum add constraint star_verbum_color_check
  check (color is null or color in ('cream','pink','lilac','blue','green','christmas','polka','polkapink','polkalilac','polkablue','starry'));
