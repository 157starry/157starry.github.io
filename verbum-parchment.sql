-- Verbum Diei: allow the new "Parchment" paper (old letter: booklet pages + scroll letter)
alter table star_verbum drop constraint if exists star_verbum_color_check;
alter table star_verbum add constraint star_verbum_color_check
  check (color is null or color in ('cream','pink','lilac','blue','green','christmas','polka','polkapink','polkalilac','polkablue','starry','parchment'));
