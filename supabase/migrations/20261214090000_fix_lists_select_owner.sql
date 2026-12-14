-- Fix: owners could not create lists after list sharing was added.
-- The insert returns the new row, and the select policy relied only on
-- can_access_list(id), which could not see the row yet. Owners can now
-- always read their own lists directly.

drop policy if exists lists_select_accessible on public.lists;

create policy lists_select_accessible
  on public.lists
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or public.can_access_list(id)
  );