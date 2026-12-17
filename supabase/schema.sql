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

-- ─────────────────────────────────────────────────────────────────────────────
-- POLÍTICAS RLS (parche de auditoría, dic 2026)
-- Antes: la política de profiles consultaba la propia tabla profiles dentro de
-- su USING, y Postgres responde "infinite recursion detected in policy".
-- Ahora: funciones SECURITY DEFINER (se ejecutan sin RLS) para saber el rol y
-- el empleado del usuario conectado, y cada tabla tiene sus políticas.
-- Regla general: el jefe ve y edita todo; el empleado solo ve lo suyo.
-- ─────────────────────────────────────────────────────────────────────────────

create or replace function public.current_profile_id()
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.profiles where auth_user_id = auth.uid() limit 1
$$;

create or replace function public.current_employee_id()
returns uuid language sql stable security definer set search_path = public as $$
  select employee_id from public.profiles where auth_user_id = auth.uid() limit 1
$$;

create or replace function public.is_jefe()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where auth_user_id = auth.uid() and role = 'jefe')
$$;

revoke all on function public.current_profile_id() from public;
revoke all on function public.current_employee_id() from public;
revoke all on function public.is_jefe() from public;
grant execute on function public.current_profile_id() to authenticated;
grant execute on function public.current_employee_id() to authenticated;
grant execute on function public.is_jefe() to authenticated;

-- profiles: cada quien ve el suyo; el jefe ve y administra todos.
-- (El empleado no puede editar su perfil para que no se cambie el rol a 'jefe'.)
drop policy if exists "perfiles_propios_o_jefe" on public.profiles;
create policy "profiles_select" on public.profiles for select to authenticated
  using (auth_user_id = auth.uid() or public.is_jefe());
create policy "profiles_jefe_insert" on public.profiles for insert to authenticated
  with check (public.is_jefe());
create policy "profiles_jefe_update" on public.profiles for update to authenticated
  using (public.is_jefe()) with check (public.is_jefe());
create policy "profiles_jefe_delete" on public.profiles for delete to authenticated
  using (public.is_jefe());

-- employees
create policy "employees_select" on public.employees for select to authenticated
  using (public.is_jefe() or id = public.current_employee_id());
create policy "employees_jefe_write" on public.employees for all to authenticated
  using (public.is_jefe()) with check (public.is_jefe());

-- meetings: el empleado ve las reuniones a las que está invitado
create policy "meetings_select" on public.meetings for select to authenticated
  using (
    public.is_jefe()
    or exists (select 1 from public.meeting_attendees a
               where a.meeting_id = meetings.id and a.employee_id = public.current_employee_id())
  );
create policy "meetings_jefe_write" on public.meetings for all to authenticated
  using (public.is_jefe()) with check (public.is_jefe());

-- meeting_attendees
create policy "attendees_select" on public.meeting_attendees for select to authenticated
  using (public.is_jefe() or employee_id = public.current_employee_id());
create policy "attendees_jefe_write" on public.meeting_attendees for all to authenticated
  using (public.is_jefe()) with check (public.is_jefe());

-- whatsapp_chats: el empleado ve y actualiza sus chats
create policy "chats_select" on public.whatsapp_chats for select to authenticated
  using (public.is_jefe() or employee_id = public.current_employee_id());
create policy "chats_own_update" on public.whatsapp_chats for update to authenticated
  using (public.is_jefe() or employee_id = public.current_employee_id())
  with check (public.is_jefe() or employee_id = public.current_employee_id());
create policy "chats_jefe_insert" on public.whatsapp_chats for insert to authenticated
  with check (public.is_jefe());
create policy "chats_jefe_delete" on public.whatsapp_chats for delete to authenticated
  using (public.is_jefe());

-- rules: todos los usuarios con sesión las leen; solo el jefe las edita
create policy "rules_select" on public.rules for select to authenticated
  using (true);
create policy "rules_jefe_write" on public.rules for all to authenticated
  using (public.is_jefe()) with check (public.is_jefe());

-- alerts: el empleado ve las suyas y puede marcarlas como leídas
create policy "alerts_select" on public.alerts for select to authenticated
  using (public.is_jefe() or employee_id = public.current_employee_id());
create policy "alerts_own_update" on public.alerts for update to authenticated
  using (public.is_jefe() or employee_id = public.current_employee_id())
  with check (public.is_jefe() or employee_id = public.current_employee_id());
create policy "alerts_jefe_insert" on public.alerts for insert to authenticated
  with check (public.is_jefe());
create policy "alerts_jefe_delete" on public.alerts for delete to authenticated
  using (public.is_jefe());

-- pcs: el empleado ve el PC que tiene asignado
create policy "pcs_select" on public.pcs for select to authenticated
  using (public.is_jefe() or assigned_to = public.current_employee_id());
create policy "pcs_jefe_write" on public.pcs for all to authenticated
  using (public.is_jefe()) with check (public.is_jefe());

-- jarvis_messages: cada quien su historial con Jarvis (el jefe puede leer todos)
create policy "jarvis_select" on public.jarvis_messages for select to authenticated
  using (profile_id = public.current_profile_id() or public.is_jefe());
create policy "jarvis_own_insert" on public.jarvis_messages for insert to authenticated
  with check (profile_id = public.current_profile_id());
create policy "jarvis_own_delete" on public.jarvis_messages for delete to authenticated
  using (profile_id = public.current_profile_id());
