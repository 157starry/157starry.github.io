-- Châtelaine 2027 (planner/) · run once in Supabase → SQL Editor
-- The planner itself is locked: no table can be read directly. Everything goes through the functions below.
-- Visitors only ever receive numbers (planner_board), never text, dates of deadlines, times or habit names.

create table if not exists public.planner_store (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  updated_at timestamptz not null default now()
);
create table if not exists public.planner_guests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 24),
  code text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 12),
  created_at timestamptz not null default now()
);
alter table public.planner_store  enable row level security;
alter table public.planner_guests enable row level security;
revoke all on public.planner_store, public.planner_guests from public, anon, authenticated;

-- Keeper: open the planner
create or replace function public.planner_load() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not coalesce(public.quefory_is_keeper(), false) then return jsonb_build_object('error', 'keeper'); end if;
  return coalesce((select jsonb_build_object('data', data, 'at', updated_at) from public.planner_store where id = 1),
                  jsonb_build_object('data', null, 'at', null));
end $$;

-- Keeper: save. p_seen = the version this device last saw; if another device saved in between, nothing is overwritten.
create or replace function public.planner_save(p_data jsonb, p_seen timestamptz) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_at timestamptz;
begin
  if not coalesce(public.quefory_is_keeper(), false) then return jsonb_build_object('error', 'keeper'); end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' or octet_length(p_data::text) > 4000000 then return jsonb_build_object('error', 'data'); end if;
  insert into public.planner_store as s (id, data, updated_at) values (1, p_data, clock_timestamp())
  on conflict (id) do update set data = excluded.data, updated_at = excluded.updated_at
    where s.updated_at is not distinct from p_seen
  returning updated_at into v_at;
  if v_at is null then
    return (select jsonb_build_object('conflict', true, 'data', data, 'at', updated_at) from public.planner_store where id = 1);
  end if;
  return jsonb_build_object('at', v_at);
end $$;

-- Everyone: the outside of the planner. Numbers only.
create or replace function public.planner_board() returns jsonb
language sql stable security definer set search_path = '' as $$
  with s as (select data from public.planner_store where id = 1),
  d as (
    select e.key k,
      case when jsonb_typeof(e.value->'t') = 'array' then e.value->'t' else '[]'::jsonb end t,
      case when jsonb_typeof(e.value->'h') = 'array' then e.value->'h' else '[]'::jsonb end h,
      btrim(coalesce(e.value->>'n', '')) <> '' has_note,
      coalesce(e.value->>'f', '0') not in ('0', '') has_focus
    from s, jsonb_each(case when jsonb_typeof(s.data->'days') = 'object' then s.data->'days' else '{}'::jsonb end) e
    where e.key ~ '^2027-\d\d-\d\d$' and jsonb_typeof(e.value) = 'object'
  ),
  c as (
    select k, has_note,
      jsonb_array_length(t) todo,
      (select count(*) from jsonb_array_elements(t) x where x->>'d' in ('1', 'true')) done,
      (select coalesce(jsonb_agg(case when x #>> '{}' in ('1', 'true') then 1 else 0 end order by o), '[]'::jsonb)
         from jsonb_array_elements(h) with ordinality q(x, o) where o <= 4) habits,
      has_note or has_focus
        or exists (select 1 from jsonb_array_elements(t) x where x->>'d' in ('1', 'true'))
        or exists (select 1 from jsonb_array_elements(h) x where x #>> '{}' in ('1', 'true')) lit
    from d
  )
  select jsonb_build_object(
    'days',  (select coalesce(jsonb_object_agg(k, jsonb_build_object('t', todo, 'd', done, 'h', habits, 'l', lit)), '{}'::jsonb) from c where todo > 0 or lit),
    'notes', (select count(*) from c where has_note),
    'dates', (select count(*) from s, jsonb_array_elements(case when jsonb_typeof(s.data->'ev') = 'array' then s.data->'ev' else '[]'::jsonb end) x
              where x->>'d' >= to_char(now() at time zone 'Asia/Singapore', 'YYYY-MM-DD'))
  )
$$;

-- Guests: a code from Tarry opens an empty planner that lives in the guest's own browser. Nothing they write is sent here.
create or replace function public.planner_guest(p_code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', (select name from public.planner_guests where code = lower(btrim(coalesce(p_code, '')))))
$$;
create or replace function public.planner_guest_list() returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when coalesce(public.quefory_is_keeper(), false)
    then (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', name, 'code', code) order by created_at), '[]'::jsonb) from public.planner_guests)
    else '[]'::jsonb end
$$;
create or replace function public.planner_guest_add(p_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not coalesce(public.quefory_is_keeper(), false) then return jsonb_build_object('error', 'keeper'); end if;
  if char_length(btrim(coalesce(p_name, ''))) not between 1 and 24 then return jsonb_build_object('error', 'name'); end if;
  insert into public.planner_guests (name) values (btrim(p_name));
  return public.planner_guest_list();
end $$;
create or replace function public.planner_guest_remove(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not coalesce(public.quefory_is_keeper(), false) then return jsonb_build_object('error', 'keeper'); end if;
  delete from public.planner_guests where id = p_id;
  return public.planner_guest_list();
end $$;

revoke all on function public.planner_load(), public.planner_save(jsonb, timestamptz), public.planner_board(), public.planner_guest(text),
  public.planner_guest_list(), public.planner_guest_add(text), public.planner_guest_remove(uuid) from public, anon, authenticated;
grant execute on function public.planner_board(), public.planner_guest(text) to anon, authenticated;
grant execute on function public.planner_load(), public.planner_save(jsonb, timestamptz), public.planner_guest_list(),
  public.planner_guest_add(text), public.planner_guest_remove(uuid) to authenticated;
notify pgrst, 'reload schema';

-- Starry Lab card, hidden until you publish it in Keeper's room (write your own "why" there).
insert into public.star_projects (name, description, url, tags, image_url, position, published)
select 'Châtelaine 2027',
  'A candlelit tower room that is also my planner for 2027. Light the candle, spin the ballerina, count the lit windows in the castle. The details stay sealed.',
  'https://starrylight.me/planner/', 'planner, interactive, music box, private ✧', 'https://starrylight.me/planner/thumb.jpg',
  (select coalesce(min(position), 0) - 1 from public.star_projects), false
where not exists (select 1 from public.star_projects where url = 'https://starrylight.me/planner/');
