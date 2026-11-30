create table if not exists public.custom_order_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null,
  email text not null,
  item_type text not null,
  size text,
  quantity integer not null check (quantity > 0),
  has_design boolean not null,
  needs_design boolean,
  design_contact_preference text,
  design_description text,
  special_note text,
  status text not null default 'pending'
    check (status in ('pending', 'contacted', 'completed', 'cancelled'))
);

alter table public.custom_order_requests
  add column if not exists design_contact_preference text,
  add column if not exists design_description text,
  alter column needs_design drop not null;

alter table public.custom_order_requests enable row level security;

revoke all on public.custom_order_requests from anon, authenticated;
grant all on public.custom_order_requests to service_role;
