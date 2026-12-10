-- TaskFlow initial schema: profiles, lists, items, triggers, grants and RLS.

-- Shared trigger function that keeps updated_at current.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- profiles: one row per auth user (no sensitive auth data).
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- lists: owned by a user.
create table public.lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint lists_name_not_blank check (char_length(btrim(name)) > 0),
  constraint lists_name_max_length check (char_length(name) <= 100)
);

create index lists_user_id_idx on public.lists (user_id);

-- items: tasks belonging to a list (deleted automatically with the list).
create table public.items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists (id) on delete cascade,
  text text not null,
  is_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint items_text_not_blank check (char_length(btrim(text)) > 0),
  constraint items_text_max_length check (char_length(text) <= 500)
);

create index items_list_id_idx on public.items (list_id);
create index items_list_id_is_completed_idx on public.items (list_id, is_completed);

-- updated_at triggers.
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger lists_set_updated_at
  before update on public.lists
  for each row execute function public.set_updated_at();

create trigger items_set_updated_at
  before update on public.items
  for each row execute function public.set_updated_at();

-- Create a profile row automatically when a user registers.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row Level Security on every user-data table.
alter table public.profiles enable row level security;
alter table public.lists enable row level security;
alter table public.items enable row level security;

-- Explicit grants: nothing for anon, minimum needed for authenticated users.
revoke all on public.profiles from anon;
revoke all on public.lists from anon;
revoke all on public.items from anon;

grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.lists to authenticated;
grant select, insert, update, delete on public.items to authenticated;

-- profiles policies: users can read only their own profile.
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()));

-- lists policies: owner only.
create policy "lists_select_own"
  on public.lists for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "lists_insert_own"
  on public.lists for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy "lists_update_own"
  on public.lists for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "lists_delete_own"
  on public.lists for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- items policies: allowed only when the parent list is owned by the user.
create policy "items_select_own"
  on public.items for select
  to authenticated
  using (
    exists (
      select 1 from public.lists l
      where l.id = items.list_id and l.user_id = (select auth.uid())
    )
  );

create policy "items_insert_own"
  on public.items for insert
  to authenticated
  with check (
    exists (
      select 1 from public.lists l
      where l.id = items.list_id and l.user_id = (select auth.uid())
    )
  );

create policy "items_update_own"
  on public.items for update
  to authenticated
  using (
    exists (
      select 1 from public.lists l
      where l.id = items.list_id and l.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.lists l
      where l.id = items.list_id and l.user_id = (select auth.uid())
    )
  );

create policy "items_delete_own"
  on public.items for delete
  to authenticated
  using (
    exists (
      select 1 from public.lists l
      where l.id = items.list_id and l.user_id = (select auth.uid())
    )
  );
