-- ספר השירים: מבנה הטבלה וכללי הגישה
-- Supabase: SQL Editor -> New query -> הדבק -> Run
-- בטוח להרצה חוזרת, גם על מסד קיים.

create table if not exists songs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  lyrics text not null default '',
  chords text not null default '',
  created_at timestamptz not null default now()
);

-- פרטי שיר (מחבר, מלחין, מבצע מקורי, מקצב)
alter table songs
  add column if not exists author text not null default '',
  add column if not exists composer text not null default '',
  add column if not exists performer text not null default '',
  add column if not exists meter text not null default '';

alter table songs alter column user_id set default auth.uid();

-- כל משתמש רואה ועורך רק את השירים שלו
alter table songs enable row level security;
drop policy if exists "owner only" on songs;
create policy "owner only" on songs for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant all on songs to authenticated;