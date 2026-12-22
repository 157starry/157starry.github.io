-- Florilegium: one line per book, shown when the book is pulled off the shelf.
-- Run once in Supabase > SQL Editor.
alter table public.star_flori add column if not exists stayed text;
