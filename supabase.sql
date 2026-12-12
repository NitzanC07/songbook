-- ספר השירים: מבנה הטבלאות וכללי הגישה
-- Supabase: SQL Editor -> New query -> הדבק -> Run
-- בטוח להרצה חוזרת, גם על מסד קיים.

-- 1. טבלת השירים
create table if not exists songs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  lyrics text not null default '',
  chords text not null default '',
  created_at timestamptz not null default now()
);

alter table songs
  add column if not exists author text not null default '',
  add column if not exists composer text not null default '',
  add column if not exists performer text not null default '',
  add column if not exists meter text not null default '',
  add column if not exists tags text[] not null default '{}';

alter table songs alter column user_id set default auth.uid();

-- 2. מנהלים: מי שרשום כאן יכול להוסיף, לערוך ולמחוק שירים.
-- אין כלל שמאפשר כתיבה לטבלה מהאפליקציה, כך שאפשר להוסיף מנהל רק מכאן (SQL Editor).
create table if not exists admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table admins enable row level security;
drop policy if exists "read own admin row" on admins;
create policy "read own admin row" on admins for select to authenticated
  using (user_id = auth.uid());

-- 3. כללי גישה לשירים:
-- כל משתמש מחובר קורא את כל השירים. רק מנהל מוסיף, עורך ומוחק.
alter table songs enable row level security;
drop policy if exists "owner only" on songs;
drop policy if exists "songs read" on songs;
drop policy if exists "songs insert" on songs;
drop policy if exists "songs update" on songs;
drop policy if exists "songs delete" on songs;

create policy "songs read" on songs for select to authenticated
  using (true);

create policy "songs insert" on songs for insert to authenticated
  with check (exists (select 1 from admins a where a.user_id = auth.uid()));

create policy "songs update" on songs for update to authenticated
  using (exists (select 1 from admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from admins a where a.user_id = auth.uid()));

create policy "songs delete" on songs for delete to authenticated
  using (exists (select 1 from admins a where a.user_id = auth.uid()));

-- 4. רשימות נגינה: כל משתמש יוצר ורואה רק את הרשימות שלו.
create table if not exists playlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- השירים ברשימה, לפי סדר. transpose שמור לשימוש עתידי (זכירת טרנספוזיציה לכל שיר).
create table if not exists playlist_items (
  id uuid primary key default gen_random_uuid(),
  playlist_id uuid not null references playlists(id) on delete cascade,
  song_id uuid not null references songs(id) on delete cascade,
  position integer not null default 0,
  transpose integer not null default 0,
  created_at timestamptz not null default now(),
  unique (playlist_id, song_id)
);
create index if not exists playlist_items_order_idx on playlist_items (playlist_id, position);

alter table playlists enable row level security;
alter table playlist_items enable row level security;

drop policy if exists "playlists owner" on playlists;
create policy "playlists owner" on playlists for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "playlist items owner" on playlist_items;
create policy "playlist items owner" on playlist_items for all to authenticated
  using (exists (select 1 from playlists p
                 where p.id = playlist_items.playlist_id and p.user_id = auth.uid()))
  with check (exists (select 1 from playlists p
                      where p.id = playlist_items.playlist_id and p.user_id = auth.uid()));

-- 5. הרשאות ברמת הטבלה
revoke all on songs from anon;
revoke all on admins from anon, authenticated;
revoke all on playlists, playlist_items from anon;
grant select, insert, update, delete on songs to authenticated;
grant select on admins to authenticated;
grant select, insert, update, delete on playlists, playlist_items to authenticated;

-- 6. הוספת מנהל. הרץ פעם אחת, עם כתובת המייל שלך (הסר את סימני ההערה):
-- insert into admins (user_id)
--   select id from auth.users where email = 'YOUR@EMAIL.COM'
--   on conflict do nothing;
