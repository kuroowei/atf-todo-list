alter table public.items add column position integer;

with ranked as (
  select id, row_number() over (partition by list_id order by created_at, id) as rn
  from public.items
)
update public.items i
set position = r.rn
from ranked r
where i.id = r.id;

alter table public.items alter column position set not null;
alter table public.items alter column position set default 0;

create index items_list_id_position_idx on public.items (list_id, position);