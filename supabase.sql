create table if not exists public.padel_state (
  id text primary key,
  inscriptions jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.padel_state enable row level security;

-- Le backend utilise la clé service sur Vercel.
-- Aucun accès public direct n'est nécessaire.
