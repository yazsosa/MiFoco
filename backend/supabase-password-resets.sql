create table if not exists public.mifacu_password_resets (
  token_hash text primary key,
  user_id uuid not null references public.mifacu_users(id) on delete cascade,
  expires_at timestamptz not null,
  used_at timestamptz null,
  created_at timestamptz not null default now()
);

create index if not exists mifacu_password_resets_user_id_idx
  on public.mifacu_password_resets(user_id);

alter table public.mifacu_password_resets enable row level security;
