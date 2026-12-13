-- List sharing: an owner can share a list with another user by email.
-- Shared users can view the list and add, edit, complete and delete its tasks.
-- Only the owner can rename or delete the list and manage who it is shared with.

-- 1. list_shares table
create table public.list_shares (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists (id) on delete cascade,
  shared_with uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint list_shares_list_user_unique unique (list_id, shared_with)
);

create index list_shares_shared_with_idx on public.list_shares (shared_with);

alter table public.list_shares enable row level security;

revoke all on public.list_shares from anon, authenticated;
grant select, delete on public.list_shares to authenticated;

-- 2. Helper functions (security definer, so policies do not recurse)
create or replace function public.is_list_owner(p_list_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.lists l
    where l.id = p_list_id and l.user_id = (select auth.uid())
  );
$$;

create or replace function public.can_access_list(p_list_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.lists l
    where l.id = p_list_id and l.user_id = (select auth.uid())
  )
  or exists (
    select 1 from public.list_shares s
    where s.list_id = p_list_id and s.shared_with = (select auth.uid())
  );
$$;

-- 3. Share a list by email (owner only)
create or replace function public.share_list_by_email(p_list_id uuid, p_email text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_target uuid;
  v_share_id uuid;
begin
  if (select auth.uid()) is null then
    raise exception 'not_authenticated';
  end if;

  if not public.is_list_owner(p_list_id) then
    raise exception 'not_list_owner';
  end if;

  select p.id into v_target
  from public.profiles p
  where lower(p.email) = lower(btrim(p_email));

  if v_target is null then
    raise exception 'user_not_found';
  end if;

  if v_target = (select auth.uid()) then
    raise exception 'cannot_share_with_self';
  end if;

  insert into public.list_shares (list_id, shared_with)
  values (p_list_id, v_target)
  on conflict (list_id, shared_with) do nothing
  returning id into v_share_id;

  if v_share_id is null then
    raise exception 'already_shared';
  end if;

  return v_share_id;
end;
$$;

-- 4. See who a list is shared with (owner only)
create or replace function public.get_list_shares(p_list_id uuid)
returns table (id uuid, email text, created_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_list_owner(p_list_id) then
    raise exception 'not_list_owner';
  end if;

  return query
  select s.id, p.email, s.created_at
  from public.list_shares s
  join public.profiles p on p.id = s.shared_with
  where s.list_id = p_list_id
  order by s.created_at;
end;
$$;

revoke execute on function public.is_list_owner(uuid) from public, anon;
revoke execute on function public.can_access_list(uuid) from public, anon;
revoke execute on function public.share_list_by_email(uuid, text) from public, anon;
revoke execute on function public.get_list_shares(uuid) from public, anon;

grant execute on function public.is_list_owner(uuid) to authenticated;
grant execute on function public.can_access_list(uuid) to authenticated;
grant execute on function public.share_list_by_email(uuid, text) to authenticated;
grant execute on function public.get_list_shares(uuid) to authenticated;

-- 5. list_shares policies: owner sees and removes shares; a shared user sees
-- and can remove their own share (leave the list). No direct inserts.
create policy "list_shares_select"
  on public.list_shares for select
  to authenticated
  using (
    shared_with = (select auth.uid())
    or public.is_list_owner(list_id)
  );

create policy "list_shares_delete"
  on public.list_shares for delete
  to authenticated
  using (
    shared_with = (select auth.uid())
    or public.is_list_owner(list_id)
  );

-- 6. lists: owner or shared user can read; insert/update/delete stay owner only
drop policy if exists "lists_select_own" on public.lists;

create policy "lists_select_accessible"
  on public.lists for select
  to authenticated
  using (public.can_access_list(id));

-- 7. items: owner or shared user can read and change tasks
drop policy if exists "items_select_own" on public.items;
drop policy if exists "items_insert_own" on public.items;
drop policy if exists "items_update_own" on public.items;
drop policy if exists "items_delete_own" on public.items;

create policy "items_select_accessible"
  on public.items for select
  to authenticated
  using (public.can_access_list(list_id));

create policy "items_insert_accessible"
  on public.items for insert
  to authenticated
  with check (public.can_access_list(list_id));

create policy "items_update_accessible"
  on public.items for update
  to authenticated
  using (public.can_access_list(list_id))
  with check (public.can_access_list(list_id));

create policy "items_delete_accessible"
  on public.items for delete
  to authenticated
  using (public.can_access_list(list_id));