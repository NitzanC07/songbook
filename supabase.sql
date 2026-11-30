-- הדבק ב-Supabase: SQL Editor -> New query -> Run
create table if not exists songs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  lyrics text not null default '',
  chords text not null default '',
  created_at timestamptz not null default now()
);
alter table songs enable row level security;
create policy "owner only" on songs for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
