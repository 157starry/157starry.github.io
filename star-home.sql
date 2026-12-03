-- s(T☆R)light · homepage in ONE request — run once in Supabase → SQL Editor
-- Before: the homepage asked Supabase 15 separate questions on every visit
-- (weather, newest entry per section, tiny stars per section).
-- After: one function answers all of them at once → index.html calls sb.rpc("star_home").
-- "security invoker" = it runs with the visitor's normal permissions, so the
-- existing row-level security (drafts stay hidden) applies exactly as before.

create or replace function public.star_home()
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  select jsonb_build_object(
    'weather', (select weather from star_sky where id = 1),

    -- newest published entry in each section (for the shooting star + "new ✧")
    'latest', jsonb_build_object(
      'star_posts',    (select to_jsonb(x) from (select slug, title, published_at from star_posts  where published order by published_at desc nulls last limit 1) x),
      'star_verbum',   (select to_jsonb(x) from (select created_at          from star_verbum   where published order by created_at desc nulls last limit 1) x),
      'star_lumina',   (select to_jsonb(x) from (select name, created_at    from star_lumina   where published and planned = false order by created_at desc nulls last limit 1) x),
      'star_flori',    (select to_jsonb(x) from (select created_at          from star_flori    where published order by created_at desc nulls last limit 1) x),
      'star_songs',    (select to_jsonb(x) from (select created_at          from star_songs    where published order by created_at desc nulls last limit 1) x),
      'star_places',   (select to_jsonb(x) from (select created_at          from star_places   where published order by created_at desc nulls last limit 1) x),
      'star_projects', (select to_jsonb(x) from (select created_at          from star_projects where published order by created_at desc nulls last limit 1) x)
    ),

    -- up to 14 ids per section (for the tiny ✧ stars around each big star)
    'ids', jsonb_build_object(
      'star_posts',    coalesce((select jsonb_agg(id) from (select id from star_posts    limit 14) x), '[]'::jsonb),
      'star_verbum',   coalesce((select jsonb_agg(id) from (select id from star_verbum   limit 14) x), '[]'::jsonb),
      'star_lumina',   coalesce((select jsonb_agg(id) from (select id from star_lumina   where planned = false limit 14) x), '[]'::jsonb),
      'star_flori',    coalesce((select jsonb_agg(id) from (select id from star_flori    limit 14) x), '[]'::jsonb),
      'star_songs',    coalesce((select jsonb_agg(id) from (select id from star_songs    limit 14) x), '[]'::jsonb),
      'star_places',   coalesce((select jsonb_agg(id) from (select id from star_places   limit 14) x), '[]'::jsonb),
      'star_projects', coalesce((select jsonb_agg(id) from (select id from star_projects limit 14) x), '[]'::jsonb)
    )
  );
$$;

grant execute on function public.star_home() to anon, authenticated;
