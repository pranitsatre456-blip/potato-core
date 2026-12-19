-- TradeFinder initial Supabase schema
-- Run in Supabase Dashboard -> SQL Editor. Review before production.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (char_length(username) between 3 and 24),
  display_name text not null default 'Trader' check (char_length(display_name) between 1 and 32),
  avatar_url text,
  bio text not null default '' check (char_length(bio) <= 160),
  created_at timestamptz not null default now()
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_type text not null check (listing_type in ('offering','looking')),
  item_name text not null check (char_length(item_name) between 1 and 50),
  wanted_item text not null check (char_length(wanted_item) between 1 and 120),
  category text not null check (category in ('Fruits','Gamepasses','Items','Other')),
  rarity text not null check (rarity in ('Mythical','Legendary','Rare','Uncommon','Common')),
  details text not null default '' check (char_length(details) <= 500),
  status text not null default 'active' check (status in ('active','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists listings_active_created_idx on public.listings(status, created_at desc);
create index if not exists listings_user_idx on public.listings(user_id);

create table if not exists public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_one uuid not null references public.profiles(id) on delete cascade,
  user_two uuid not null references public.profiles(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (user_one <> user_two),
  check (user_one < user_two),
  unique (user_one, user_two)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1500),
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index if not exists messages_conversation_created_idx on public.messages(conversation_id, created_at);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_user_id uuid references public.profiles(id) on delete set null,
  listing_id uuid references public.listings(id) on delete set null,
  reason text not null check (reason in ('scam','harassment','spam','inappropriate','other')),
  details text not null default '' check (char_length(details) <= 1000),
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now(),
  check (reported_user_id is not null or listing_id is not null)
);

-- Create a profile automatically when a new Auth account is registered.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  chosen_username text;
begin
  chosen_username := lower(regexp_replace(coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1), 'trader'), '[^a-zA-Z0-9_]', '', 'g'));
  if char_length(chosen_username) < 3 then chosen_username := 'trader' || substr(new.id::text, 1, 8); end if;
  insert into public.profiles (id, username, display_name)
  values (new.id, chosen_username || '_' || substr(new.id::text, 1, 5), coalesce(nullif(new.raw_user_meta_data ->> 'display_name',''), 'Trader'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.blocks enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.reports enable row level security;

-- Public profile fields only. Never store private account credentials here.
create policy "Profiles are readable" on public.profiles for select using (true);
create policy "Users update own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create policy "Active listings are public" on public.listings for select using (status = 'active' or auth.uid() = user_id);
create policy "Users create own listings" on public.listings for insert to authenticated with check (auth.uid() = user_id);
create policy "Users update own listings" on public.listings for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users delete own listings" on public.listings for delete to authenticated using (auth.uid() = user_id);

create policy "Users see blocks they created" on public.blocks for select to authenticated using (auth.uid() = blocker_id);
create policy "Users create own blocks" on public.blocks for insert to authenticated with check (auth.uid() = blocker_id);
create policy "Users remove own blocks" on public.blocks for delete to authenticated using (auth.uid() = blocker_id);

create policy "Conversation participants can view" on public.conversations for select to authenticated
using (auth.uid() = user_one or auth.uid() = user_two);
create policy "Users create conversations including themselves" on public.conversations for insert to authenticated
with check (
  auth.uid() = created_by
  and (auth.uid() = user_one or auth.uid() = user_two)
  and not exists (
    select 1 from public.blocks b
    where (b.blocker_id = user_one and b.blocked_id = user_two)
       or (b.blocker_id = user_two and b.blocked_id = user_one)
  )
);

create policy "Participants can read messages" on public.messages for select to authenticated
using (
  exists (
    select 1 from public.conversations c
    where c.id = conversation_id and (auth.uid() = c.user_one or auth.uid() = c.user_two)
  )
);
create policy "Participants can send messages unless blocked" on public.messages for insert to authenticated
with check (
  sender_id = auth.uid()
  and exists (
    select 1 from public.conversations c
    where c.id = conversation_id
      and (auth.uid() = c.user_one or auth.uid() = c.user_two)
      and not exists (
        select 1 from public.blocks b
        where (b.blocker_id = c.user_one and b.blocked_id = c.user_two)
           or (b.blocker_id = c.user_two and b.blocked_id = c.user_one)
      )
  )
);
create policy "Receiver can mark messages read" on public.messages for update to authenticated
using (
  exists (
    select 1 from public.conversations c
    where c.id = conversation_id
      and auth.uid() <> sender_id
      and (auth.uid() = c.user_one or auth.uid() = c.user_two)
  )
)
with check (
  exists (
    select 1 from public.conversations c
    where c.id = conversation_id
      and auth.uid() <> sender_id
      and (auth.uid() = c.user_one or auth.uid() = c.user_two)
  )
);

create policy "Users submit reports" on public.reports for insert to authenticated
with check (auth.uid() = reporter_id and status = 'open');
create policy "Users view own reports" on public.reports for select to authenticated
using (auth.uid() = reporter_id);

-- Realtime: enable for messages in Supabase Dashboard -> Database -> Publications if needed.
