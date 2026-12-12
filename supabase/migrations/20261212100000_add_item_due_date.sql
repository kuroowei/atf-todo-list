-- Optional due date for tasks (date only, so there is no time zone ambiguity).
alter table public.items
  add column due_date date;