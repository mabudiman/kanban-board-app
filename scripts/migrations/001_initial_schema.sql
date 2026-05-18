-- ============================================================
-- Kanban Board App — Initial Schema
-- Run this in Supabase SQL Editor
-- ============================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------
-- ENUM TYPES
-- ---------------------------------------------------------------
create type board_type as enum ('shared', 'private');
create type card_column as enum (
  'backlog', 'todo', 'in_progress', 'review', 'done', 'cancelled'
);

-- ---------------------------------------------------------------
-- BOARDS
-- ---------------------------------------------------------------
create table boards (
  id         uuid primary key default gen_random_uuid(),
  type       board_type not null,
  owner_id   text,            -- null for shared board
  created_at timestamptz not null default now()
);

-- Only one shared board should exist; private boards are per owner
create unique index boards_shared_unique on boards (type)
  where type = 'shared';

create unique index boards_private_owner_unique on boards (owner_id)
  where type = 'private';

-- ---------------------------------------------------------------
-- CARDS
-- ---------------------------------------------------------------
create table cards (
  id             uuid primary key default gen_random_uuid(),
  board_id       uuid not null references boards(id) on delete cascade,
  "column"       card_column not null default 'backlog',
  title          text not null,
  description    text,
  color          text not null default '#ffffff',
  created_by     text not null,         -- clerk user_id
  created_at     timestamptz not null default now(),
  "order"        integer not null default 1000,
  comment_count  integer not null default 0,
  creator_name   text,                  -- denormalized from Clerk
  creator_avatar text                   -- denormalized from Clerk
);

create index cards_board_id_idx on cards (board_id);
create index cards_column_idx on cards (board_id, "column");

-- ---------------------------------------------------------------
-- COMMENTS
-- ---------------------------------------------------------------
create table comments (
  id          uuid primary key default gen_random_uuid(),
  card_id     uuid not null references cards(id) on delete cascade,
  user_id     text not null,            -- clerk user_id
  content     text not null,
  created_at  timestamptz not null default now(),
  user_name   text,                     -- denormalized from Clerk
  user_avatar text                      -- denormalized from Clerk
);

create index comments_card_id_idx on comments (card_id);

-- Keep comment_count in sync
create or replace function update_card_comment_count()
returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    update cards set comment_count = comment_count + 1 where id = new.card_id;
  elsif tg_op = 'DELETE' then
    update cards set comment_count = greatest(comment_count - 1, 0) where id = old.card_id;
  end if;
  return null;
end;
$$;

create trigger trg_comment_count
after insert or delete on comments
for each row execute function update_card_comment_count();

-- ---------------------------------------------------------------
-- HISTORY
-- ---------------------------------------------------------------
create table history (
  id          uuid primary key default gen_random_uuid(),
  board_id    uuid not null references boards(id) on delete cascade,
  user_id     text not null,
  action      text not null,
  entity_name text not null,
  from_column text,
  to_column   text,
  created_at  timestamptz not null default now(),
  user_name   text,                     -- denormalized from Clerk
  user_avatar text                      -- denormalized from Clerk
);

create index history_board_id_idx on history (board_id, created_at desc);

-- ---------------------------------------------------------------
-- ROW LEVEL SECURITY
-- ---------------------------------------------------------------
alter table boards   enable row level security;
alter table cards    enable row level security;
alter table comments enable row level security;
alter table history  enable row level security;

-- BOARDS
-- Shared board: everyone can read; service role handles writes
create policy "boards_select_shared" on boards
  for select using (type = 'shared');

-- Private board: owner can read
create policy "boards_select_private" on boards
  for select using (type = 'private' and owner_id = auth.uid()::text);

-- Authenticated users can insert private boards for themselves
create policy "boards_insert_private" on boards
  for insert with check (type = 'private' and owner_id = auth.uid()::text);

-- CARDS
-- Anyone can read cards on the shared board
create policy "cards_select_shared" on cards
  for select using (
    exists (select 1 from boards b where b.id = cards.board_id and b.type = 'shared')
  );

-- Owners can read cards on their private board
create policy "cards_select_private" on cards
  for select using (
    exists (
      select 1 from boards b
      where b.id = cards.board_id
        and b.type = 'private'
        and b.owner_id = auth.uid()::text
    )
  );

-- Authenticated users can insert/update/delete cards they can access
create policy "cards_insert" on cards
  for insert with check (auth.uid() is not null);

create policy "cards_update" on cards
  for update using (auth.uid() is not null);

create policy "cards_delete" on cards
  for delete using (auth.uid() is not null);

-- COMMENTS
create policy "comments_select" on comments
  for select using (
    exists (
      select 1 from cards c
      join boards b on b.id = c.board_id
      where c.id = comments.card_id
        and (b.type = 'shared' or b.owner_id = auth.uid()::text)
    )
  );

create policy "comments_insert" on comments
  for insert with check (auth.uid() is not null and user_id = auth.uid()::text);

create policy "comments_delete" on comments
  for delete using (user_id = auth.uid()::text);

-- HISTORY
create policy "history_select" on history
  for select using (
    exists (
      select 1 from boards b
      where b.id = history.board_id
        and (b.type = 'shared' or b.owner_id = auth.uid()::text)
    )
  );

create policy "history_insert" on history
  for insert with check (auth.uid() is not null);

-- ---------------------------------------------------------------
-- REALTIME
-- Enable replication for live sync
-- ---------------------------------------------------------------
alter publication supabase_realtime add table cards;
alter publication supabase_realtime add table comments;
