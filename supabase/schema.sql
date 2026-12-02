-- Jarvis Panel — esquema inicial para Supabase (PostgreSQL)
-- Este archivo es un borrador. Aún no se aplica: la app corre con mocks.
-- Cuando conectes Supabase, pégalo en el SQL Editor y ejecútalo.
-- Recuerda activar RLS en todas las tablas antes de usar el anon key.

create extension if not exists "pgcrypto";

-- Perfiles (ligado a auth.users cuando actives Auth de Supabase)
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique,
  email text not null unique,
  full_name text not null,
  role text not null check (role in ('jefe', 'empleado')),
  avatar_url text,
  employee_id uuid,
  created_at timestamptz not null default timezone('America/Bogota', now())
);

create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  full_name text not null,
  role_title text not null,
  email text not null unique,
  department text not null,
  status text not null check (status in ('en_linea', 'fuera_ubicacion', 'sin_responder')),
  last_seen timestamptz,
  arrived_at timestamptz,
  late_minutes integer,
  location_ok boolean not null default true,
  avatar_initials text,
  created_at timestamptz not null default timezone('America/Bogota', now())
);

alter table public.profiles
  add constraint profiles_employee_fk
  foreign key (employee_id) references public.employees(id) on delete set null;

create table if not exists public.meetings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  location text not null,
  status text not null check (status in ('proxima', 'en_curso', 'finalizada')),
  created_at timestamptz not null default timezone('America/Bogota', now())
);

create table if not exists public.meeting_attendees (
  meeting_id uuid not null references public.meetings(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  primary key (meeting_id, employee_id)
);

create table if not exists public.whatsapp_chats (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  contact_name text not null,
  company text,
  last_message text not null,
  unread integer not null default 0,
  updated_at timestamptz not null default timezone('America/Bogota', now())
);

create table if not exists public.rules (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('America/Bogota', now()),
  updated_at timestamptz not null default timezone('America/Bogota', now())
);

create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  type text not null check (type in ('ubicacion', 'reunion', 'chat', 'sistema')),
  title text not null,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default timezone('America/Bogota', now())
);

create table if not exists public.pcs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text not null,
  status text not null check (status in ('en_uso', 'disponible', 'mantenimiento', 'offline')),
  assigned_to uuid references public.employees(id) on delete set null,
  os text not null,
  ip text,
  last_seen timestamptz,
  created_at timestamptz not null default timezone('America/Bogota', now())
);

create table if not exists public.jarvis_messages (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default timezone('America/Bogota', now())
);

create index if not exists employees_status_idx on public.employees (status);
create index if not exists meetings_starts_at_idx on public.meetings (starts_at);
create index if not exists whatsapp_employee_idx on public.whatsapp_chats (employee_id, updated_at desc);
create index if not exists alerts_employee_idx on public.alerts (employee_id, created_at desc);
create index if not exists jarvis_profile_idx on public.jarvis_messages (profile_id, created_at);

alter table public.profiles enable row level security;
alter table public.employees enable row level security;
alter table public.meetings enable row level security;
alter table public.meeting_attendees enable row level security;
alter table public.whatsapp_chats enable row level security;
alter table public.rules enable row level security;
alter table public.alerts enable row level security;
alter table public.pcs enable row level security;
alter table public.jarvis_messages enable row level security;

-- Políticas de ejemplo (ajústalas antes de producción):
-- El jefe ve todo; el empleado solo lo suyo.
-- Requieren que auth.jwt() o una tabla de perfiles ligue auth.uid() al rol.

create policy "perfiles_propios_o_jefe"
  on public.profiles for select
  using (
    auth_user_id = auth.uid()
    or exists (
      select 1 from public.profiles p
      where p.auth_user_id = auth.uid() and p.role = 'jefe'
    )
  );

-- TODO: agregar políticas de insert/update/delete por tabla
-- cuando se conecte la autenticación real de Supabase.
