-- ═══════════════════════════════════════════════════════════════
--  SKILL SWAP — SUPABASE SCHEMA
--  Run this once in Supabase → SQL Editor → New query.
--
--  Safe to run on the existing project: it keeps the tables,
--  re-creates the policies, and adds the newer reviews table,
--  the membership helper, and the create_conversation() function.
-- ═══════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- ── Tables ────────────────────────────────────────────────────

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  password_hash text not null default 'supabase-auth',
  bio text default '',
  teach_skills text[] default '{}',
  learn_skills text[] default '{}',
  avatar_url text default '',
  created_at timestamptz default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.users(id) on delete cascade,
  type text not null check (type in ('teach', 'learn')),
  body text not null,
  skill_tag text not null,
  category text not null,
  created_at timestamptz default now()
);

create table if not exists public.likes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  post_id uuid references public.posts(id) on delete cascade,
  created_at timestamptz default now(),
  unique (user_id, post_id)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.users(id) on delete cascade,
  post_id uuid references public.posts(id) on delete cascade,
  body text not null,
  created_at timestamptz default now()
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now()
);

create table if not exists public.conversation_members (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references public.conversations(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  unique (conversation_id, user_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references public.conversations(id) on delete cascade,
  sender_id uuid references public.users(id) on delete cascade,
  body text not null,
  created_at timestamptz default now()
);

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid references public.users(id) on delete cascade,
  participant_id uuid references public.users(id) on delete cascade,
  skill_tag text not null,
  description text default '',
  scheduled_at timestamptz not null,
  duration integer default 60,
  status text default 'pending' check (status in ('pending', 'accepted', 'declined', 'cancelled')),
  created_at timestamptz default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  reviewer_id uuid not null references public.users(id) on delete cascade,
  reviewee_id uuid not null references public.users(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text default '',
  created_at timestamptz default now(),
  unique (reviewer_id, reviewee_id),
  check (reviewer_id <> reviewee_id)
);

-- One username per spelling, regardless of case.
create unique index if not exists users_username_lower_idx
  on public.users (lower(username));

-- ── Indexes ───────────────────────────────────────────────────

create index if not exists idx_posts_author on public.posts(author_id);
create index if not exists idx_posts_category on public.posts(category);
create index if not exists idx_likes_post on public.likes(post_id);
create index if not exists idx_likes_user on public.likes(user_id);
create index if not exists idx_comments_post on public.comments(post_id);
create index if not exists idx_conversation_members_user on public.conversation_members(user_id);
create index if not exists idx_messages_conv on public.messages(conversation_id);
create index if not exists idx_sessions_organizer on public.sessions(organizer_id);
create index if not exists idx_sessions_participant on public.sessions(participant_id);
create index if not exists idx_reviews_reviewee on public.reviews(reviewee_id);

-- ── Membership helper ─────────────────────────────────────────
-- SECURITY DEFINER avoids the infinite-recursion trap when a
-- conversation_members policy needs to inspect membership.

create or replace function public.is_conversation_member(conv uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.conversation_members
    where conversation_id = conv
      and user_id = auth.uid()
  );
$$;

grant execute on function public.is_conversation_member(uuid) to authenticated;

-- ── Conversation creation RPC ─────────────────────────────────
-- Finds an existing one-to-one conversation, or creates both
-- membership rows atomically. Returns the conversation id.

create or replace function public.create_conversation(other_user uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  conv uuid;
begin
  if me is null then
    raise exception 'Please sign in first.';
  end if;
  if other_user is null or other_user = me then
    raise exception 'Choose another person to message.';
  end if;

  select m1.conversation_id into conv
  from public.conversation_members m1
  join public.conversation_members m2
    on m1.conversation_id = m2.conversation_id
  where m1.user_id = me
    and m2.user_id = other_user
  limit 1;

  if conv is not null then
    return conv;
  end if;

  insert into public.conversations default values returning id into conv;
  insert into public.conversation_members (conversation_id, user_id)
  values (conv, me), (conv, other_user);

  return conv;
end;
$$;

grant execute on function public.create_conversation(uuid) to authenticated;

-- ── Row Level Security ────────────────────────────────────────

alter table public.users enable row level security;
alter table public.posts enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.sessions enable row level security;
alter table public.reviews enable row level security;

-- Users -------------------------------------------------------

drop policy if exists "Users can read all" on public.users;
create policy "Users can read all"
  on public.users for select
  using (true);

drop policy if exists "Users can create own profile" on public.users;
create policy "Users can create own profile"
  on public.users for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own" on public.users;
create policy "Users can update own"
  on public.users for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Posts -------------------------------------------------------

drop policy if exists "Posts public read" on public.posts;
create policy "Posts public read"
  on public.posts for select
  using (true);

drop policy if exists "Posts insert own" on public.posts;
create policy "Posts insert own"
  on public.posts for insert
  with check (auth.uid() = author_id);

drop policy if exists "Posts update own" on public.posts;
create policy "Posts update own"
  on public.posts for update
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

drop policy if exists "Posts delete own" on public.posts;
create policy "Posts delete own"
  on public.posts for delete
  using (auth.uid() = author_id);

-- Likes -------------------------------------------------------

drop policy if exists "Likes public read" on public.likes;
create policy "Likes public read"
  on public.likes for select
  using (true);

drop policy if exists "Likes insert own" on public.likes;
create policy "Likes insert own"
  on public.likes for insert
  with check (auth.uid() = user_id);

drop policy if exists "Likes delete own" on public.likes;
create policy "Likes delete own"
  on public.likes for delete
  using (auth.uid() = user_id);

-- Comments ----------------------------------------------------

drop policy if exists "Comments public read" on public.comments;
create policy "Comments public read"
  on public.comments for select
  using (true);

drop policy if exists "Comments insert own" on public.comments;
create policy "Comments insert own"
  on public.comments for insert
  with check (auth.uid() = author_id);

drop policy if exists "Comments delete own" on public.comments;
create policy "Comments delete own"
  on public.comments for delete
  using (auth.uid() = author_id);

-- Conversations -----------------------------------------------

drop policy if exists "Conv members read" on public.conversations;
create policy "Conv members read"
  on public.conversations for select
  using (public.is_conversation_member(id));

drop policy if exists "Conv insert" on public.conversations;
create policy "Conv insert"
  on public.conversations for insert
  with check (auth.uid() is not null);

drop policy if exists "Conv members delete" on public.conversations;
create policy "Conv members delete"
  on public.conversations for delete
  using (public.is_conversation_member(id));

-- Conversation members ---------------------------------------

drop policy if exists "Members can read their conversations" on public.conversation_members;
create policy "Members can read their conversations"
  on public.conversation_members for select
  using (public.is_conversation_member(conversation_id));

drop policy if exists "Members can add people" on public.conversation_members;
create policy "Members can add people"
  on public.conversation_members for insert
  with check (
    auth.uid() = user_id
    or public.is_conversation_member(conversation_id)
  );

drop policy if exists "Members can leave" on public.conversation_members;
create policy "Members can leave"
  on public.conversation_members for delete
  using (auth.uid() = user_id);

-- Messages ----------------------------------------------------

drop policy if exists "Messages read members" on public.messages;
create policy "Messages read members"
  on public.messages for select
  using (public.is_conversation_member(conversation_id));

drop policy if exists "Messages insert members" on public.messages;
create policy "Messages insert members"
  on public.messages for insert
  with check (
    auth.uid() = sender_id
    and public.is_conversation_member(conversation_id)
  );

-- Sessions ----------------------------------------------------

drop policy if exists "Sessions read own" on public.sessions;
create policy "Sessions read own"
  on public.sessions for select
  using (auth.uid() = organizer_id or auth.uid() = participant_id);

drop policy if exists "Sessions insert organizer" on public.sessions;
create policy "Sessions insert organizer"
  on public.sessions for insert
  with check (auth.uid() = organizer_id);

drop policy if exists "Sessions update own" on public.sessions;
create policy "Sessions update own"
  on public.sessions for update
  using (auth.uid() = organizer_id or auth.uid() = participant_id)
  with check (auth.uid() = organizer_id or auth.uid() = participant_id);

drop policy if exists "Sessions delete own" on public.sessions;
create policy "Sessions delete own"
  on public.sessions for delete
  using (auth.uid() = organizer_id or auth.uid() = participant_id);

-- Reviews -----------------------------------------------------

drop policy if exists "Reviews public read" on public.reviews;
create policy "Reviews public read"
  on public.reviews for select
  using (true);

drop policy if exists "Reviews insert own" on public.reviews;
create policy "Reviews insert own"
  on public.reviews for insert
  with check (auth.uid() = reviewer_id);

drop policy if exists "Reviews update own" on public.reviews;
create policy "Reviews update own"
  on public.reviews for update
  using (auth.uid() = reviewer_id)
  with check (auth.uid() = reviewer_id);

drop policy if exists "Reviews delete own" on public.reviews;
create policy "Reviews delete own"
  on public.reviews for delete
  using (auth.uid() = reviewer_id);

-- ── Grants ────────────────────────────────────────────────────

grant usage on schema public to anon, authenticated;
grant select on public.users, public.posts, public.likes, public.comments,
  public.reviews, public.sessions to anon, authenticated;
grant insert, update, delete on public.users, public.posts, public.likes,
  public.comments, public.reviews, public.sessions to authenticated;
grant select, insert, update, delete on public.conversations,
  public.conversation_members, public.messages to authenticated;
