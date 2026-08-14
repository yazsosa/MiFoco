create table if not exists public.mifacu_push_subscriptions (
  endpoint text primary key,
  user_id uuid not null references public.mifacu_users(id) on delete cascade,
  subscription jsonb not null,
  sent_keys jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists mifacu_push_subscriptions_user_id_idx
  on public.mifacu_push_subscriptions(user_id);

alter table public.mifacu_push_subscriptions enable row level security;

revoke all on public.mifacu_push_subscriptions from anon, authenticated;

grant select, insert, update, delete
  on public.mifacu_push_subscriptions
  to service_role;
