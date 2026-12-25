-- de Muse Village · 33 kotak kado, isinya surat yang bisa dibaca semua. Run once.
-- Tabel dikunci (RLS tanpa policy); semua akses lewat fungsi di bawah.
create table if not exists public.kado_people (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  position int not null default 0
);
create table if not exists public.kado_letters (
  id bigint generated always as identity primary key,
  person uuid not null references public.kado_people(id) on delete cascade,
  sender text not null check (char_length(sender) between 1 and 30),
  body text not null check (char_length(body) between 1 and 3000),
  by_keeper boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists kado_letters_person on public.kado_letters (person);
create unique index if not exists kado_letters_keeper on public.kado_letters (person) where by_keeper;

insert into public.kado_people (name, position)
select name, row_number() over (order by position, name) from public.star_muses on conflict (name) do nothing;

alter table public.kado_people  enable row level security;
alter table public.kado_letters enable row level security;
revoke all on public.kado_people, public.kado_letters from anon, authenticated;

-- mine: surat Keeper yang sudah ditulis, null untuk pengunjung biasa.
create or replace function public.kado_board() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'people', (select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',name) order by position), '[]'::jsonb) from public.kado_people),
    'mine', case when coalesce(public.quefory_is_keeper(), false)
      then (select coalesce(jsonb_object_agg(person, body), '{}'::jsonb) from public.kado_letters where by_keeper) end)
$$;

create or replace function public.kado_read(p_person uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('letters', coalesce(jsonb_agg(jsonb_build_object('id',id,'sender',sender,'body',body) order by by_keeper desc, id), '[]'::jsonb))
  from public.kado_letters where person = p_person
$$;

create or replace function public.kado_send(p_person uuid, p_sender text, p_body text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_s text := btrim(coalesce(p_sender,'')); v_b text := btrim(coalesce(p_body,''));
  v_keep boolean := coalesce(public.quefory_is_keeper(), false);
begin
  if char_length(v_s) not between 1 and 30 or char_length(v_b) not between 1 and 3000 then return jsonb_build_object('error','empty'); end if;
  if not exists (select 1 from public.kado_people where id = p_person) then return jsonb_build_object('error','gone'); end if;
  if v_keep then
    insert into public.kado_letters (person, sender, body, by_keeper) values (p_person, v_s, v_b, true)
    on conflict (person) where by_keeper do update set body = excluded.body, sender = excluded.sender;
    return jsonb_build_object('ok', true);
  end if;
  if lower(v_s) in ('tarry', 'santa tarry') then return jsonb_build_object('error','tarry'); end if;
  if (select count(*) from public.kado_letters where person = p_person) >= 200
     or (select count(*) from public.kado_letters where created_at > now() - interval '1 minute') >= 40
  then return jsonb_build_object('error','busy'); end if;
  insert into public.kado_letters (person, sender, body) values (p_person, v_s, v_b);
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.kado_delete(p_id bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not coalesce(public.quefory_is_keeper(), false) then return jsonb_build_object('error','keeper'); end if;
  delete from public.kado_letters where id = p_id;
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.kado_board(), public.kado_read(uuid), public.kado_send(uuid,text,text), public.kado_delete(bigint) from public, anon, authenticated;
grant execute on function public.kado_board(), public.kado_read(uuid), public.kado_send(uuid,text,text) to anon, authenticated;
grant execute on function public.kado_delete(bigint) to authenticated;
notify pgrst, 'reload schema';

-- ===== 25 Des 2026: surat yang boleh dibaca pengunjung di village/ (sudah dijalankan) =====
alter table public.kado_letters add column if not exists shown boolean not null default false;
alter table public.kado_letters add column if not exists shown_body text check (char_length(shown_body) between 1 and 3000);

-- hanya surat yang dibuka Keeper; kotak lain datang dengan nama saja, tanpa id
create or replace function public.kado_show() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('name', p.name, 'letters', coalesce(s.l, '[]'::jsonb)) order by p.position), '[]'::jsonb)
  from public.kado_people p left join lateral (
    select jsonb_agg(jsonb_build_object('sender', sender, 'body', coalesce(shown_body, body)) order by by_keeper desc, id) l
    from public.kado_letters where person = p.id and shown) s on true
$$;

create or replace function public.kado_shown() returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when coalesce(public.quefory_is_keeper(), false)
    then (select coalesce(jsonb_agg(id), '[]'::jsonb) from public.kado_letters where shown) end
$$;

create or replace function public.kado_set_shown(p_id bigint, p_on boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not coalesce(public.quefory_is_keeper(), false) then return jsonb_build_object('error','keeper'); end if;
  update public.kado_letters set shown = coalesce(p_on, false) where id = p_id;
  if not found then return jsonb_build_object('error','gone'); end if;
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.kado_show(), public.kado_shown(), public.kado_set_shown(bigint, boolean) from public, anon, authenticated;
grant execute on function public.kado_show() to anon, authenticated;
grant execute on function public.kado_shown(), public.kado_set_shown(bigint, boolean) to authenticated;
notify pgrst, 'reload schema';

-- versi pengunjung untuk surat teman (perbaikan typo); aslinya tidak berubah
create or replace function public.kado_shown_text() returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when coalesce(public.quefory_is_keeper(), false)
    then (select coalesce(jsonb_object_agg(id, shown_body), '{}'::jsonb) from public.kado_letters where shown_body is not null) end
$$;

create or replace function public.kado_set_shown_text(p_id bigint, p_text text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v text := nullif(btrim(coalesce(p_text, '')), '');
begin
  if not coalesce(public.quefory_is_keeper(), false) then return jsonb_build_object('error','keeper'); end if;
  if char_length(v) > 3000 then return jsonb_build_object('error','long'); end if;
  update public.kado_letters set shown_body = nullif(v, body) where id = p_id and not by_keeper;
  if not found then return jsonb_build_object('error','gone'); end if;
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.kado_shown_text(), public.kado_set_shown_text(bigint, text) from public, anon, authenticated;
grant execute on function public.kado_shown_text(), public.kado_set_shown_text(bigint, text) to authenticated;
notify pgrst, 'reload schema';

-- ===== 25 Des 2026 malam: desa pribadi untuk teman di luar de Muse, halaman gift/ (sudah dijalankan) =====
-- Tabel kado_guests (nama, kode link, surat) dan kado_guest_replies (balasan, hanya terlihat Keeper dan pemilik link).
-- Fungsi umum: kado_guest(kode), kado_guest_reply(kode, isi). Fungsi Keeper: kado_guest_board(), kado_guest_save(id, nama, surat), kado_guest_delete(id).
-- Skrip lengkapnya tersimpan di Supabase, Database > Migrations: kado_guest_trees.

-- ===== 25 Des 2026, 22.00: kotak tamu di desa umum village/ (sudah dijalankan, migration kado_guest_public_box) =====
-- Tamu bisa punya kotak di desa umum (village/), dengan tombol buka/segel dan versi pengunjung seperti 33 warga.
alter table public.kado_guests add column if not exists listed boolean not null default false, add column if not exists letter_shown boolean not null default false;
alter table public.kado_guest_replies add column if not exists shown boolean not null default false, add column if not exists shown_body text;

create or replace function public.kado_show() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('name', x.name, 'letters', x.l, 'guest', x.grp = 1) order by x.grp, x.pos, x.at), '[]'::jsonb) from (
    select 0 grp, p.position pos, null::timestamptz at, p.name, coalesce((
      select jsonb_agg(jsonb_build_object('sender', k.sender, 'body', coalesce(k.shown_body, k.body)) order by k.by_keeper desc, k.id)
      from public.kado_letters k where k.person = p.id and k.shown), '[]'::jsonb) l
    from public.kado_people p
    union all
    select 1, 0, g.created_at, g.name,
      case when g.letter_shown and g.letter is not null then jsonb_build_array(jsonb_build_object('sender', 'Tarry', 'body', g.letter)) else '[]'::jsonb end
      || coalesce((select jsonb_agg(jsonb_build_object('sender', g.name, 'body', coalesce(r.shown_body, r.body)) order by r.id)
        from public.kado_guest_replies r where r.guest = g.id and r.shown), '[]'::jsonb)
    from public.kado_guests g where g.listed) x
$$;

create or replace function public.kado_guest_board() returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when coalesce(public.quefory_is_keeper(), false) then (
    select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name, 'code', g.code, 'letter', g.letter, 'listed', g.listed, 'shown', g.letter_shown,
      'replies', (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'body', r.body, 'at', r.created_at, 'shown', r.shown, 'fixed', r.shown_body) order by r.id), '[]'::jsonb) from public.kado_guest_replies r where r.guest = g.id)) order by g.created_at), '[]'::jsonb)
    from public.kado_guests g) end
$$;

create or replace function public.kado_guest_set(p_id uuid, p_listed boolean, p_shown boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not coalesce(public.quefory_is_keeper(), false) then return jsonb_build_object('error','keeper'); end if;
  update public.kado_guests set listed = coalesce(p_listed, listed), letter_shown = coalesce(p_shown, letter_shown) where id = p_id;
  if not found then return jsonb_build_object('error','gone'); end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.kado_guest_reply_shown(p_id bigint, p_on boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not coalesce(public.quefory_is_keeper(), false) then return jsonb_build_object('error','keeper'); end if;
  update public.kado_guest_replies set shown = coalesce(p_on, false) where id = p_id;
  if not found then return jsonb_build_object('error','gone'); end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.kado_guest_reply_text(p_id bigint, p_text text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v text := nullif(btrim(coalesce(p_text, '')), '');
begin
  if not coalesce(public.quefory_is_keeper(), false) then return jsonb_build_object('error','keeper'); end if;
  if char_length(v) > 3000 then return jsonb_build_object('error','long'); end if;
  update public.kado_guest_replies set shown_body = nullif(v, body) where id = p_id;
  if not found then return jsonb_build_object('error','gone'); end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.kado_guest_reply_delete(p_id bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not coalesce(public.quefory_is_keeper(), false) then return jsonb_build_object('error','keeper'); end if;
  delete from public.kado_guest_replies where id = p_id;
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.kado_guest_set(uuid, boolean, boolean), public.kado_guest_reply_shown(bigint, boolean), public.kado_guest_reply_text(bigint, text), public.kado_guest_reply_delete(bigint) from public, anon, authenticated;
grant execute on function public.kado_guest_set(uuid, boolean, boolean), public.kado_guest_reply_shown(bigint, boolean), public.kado_guest_reply_text(bigint, text), public.kado_guest_reply_delete(bigint) to authenticated;
notify pgrst, 'reload schema';
