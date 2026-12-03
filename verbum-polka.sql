-- Verbum Diei: allow polka dot papers and the new Envelope ✦ (wax seal)
alter table star_verbum drop constraint if exists star_verbum_color_check;
alter table star_verbum add constraint star_verbum_color_check
  check (color is null or color in ('cream','pink','lilac','blue','green','christmas','polka','polkapink','polkalilac','polkablue'));

alter table star_verbum drop constraint if exists star_verbum_shape_check;
alter table star_verbum add constraint star_verbum_shape_check
  check (shape is null or shape in ('square','torn','fold','stamp','circle','star','cloud','heart','flip','envelope','envelope2','booklet'));
