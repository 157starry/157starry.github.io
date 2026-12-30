-- Châtelaine 2027 (planner/) · private pictures for the gallery wall. Run once, after planner.sql.
-- A private bucket: no public links. Only the Keeper's login can see, add, change or remove a picture.
-- Nothing that already exists is touched: the public "starlight" bucket and its rules stay as they are.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('planner', 'planner', false, 5242880, array['image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "planner pictures keeper only" on storage.objects;
create policy "planner pictures keeper only" on storage.objects for all to authenticated
  using (bucket_id = 'planner' and public.quefory_is_keeper())
  with check (bucket_id = 'planner' and public.quefory_is_keeper());
