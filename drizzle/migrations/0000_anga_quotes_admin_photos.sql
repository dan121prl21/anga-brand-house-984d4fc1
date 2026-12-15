create type public.quote_status as enum ('new','reviewing','contacted','quote_sent','accepted','rejected');
create type public.quote_category as enum ('residential','commercial','specialized');
create type public.app_role as enum ('admin');

create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$ begin new.updated_at = now(); return new; end $$;

-- Roles
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read their own roles" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- Authorised administrator emails (managed from the server only)
create table public.admin_emails (
  email text primary key check (email = lower(email) and char_length(email) between 5 and 254),
  created_at timestamptz not null default now()
);
grant all on public.admin_emails to service_role;
alter table public.admin_emails enable row level security;

create or replace function public.sync_admin_role() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.email_confirmed_at is not null
     and exists (select 1 from public.admin_emails where email = lower(new.email)) then
    insert into public.user_roles (user_id, role) values (new.id, 'admin')
    on conflict (user_id, role) do nothing;
  else
    delete from public.user_roles where user_id = new.id and role = 'admin';
  end if;
  return new;
end $$;
revoke execute on function public.sync_admin_role() from public, anon, authenticated;
create trigger anga_sync_admin_role
  after insert or update of email, email_confirmed_at on auth.users
  for each row execute function public.sync_admin_role();

-- Quotes
create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  company text check (company is null or char_length(company) <= 160),
  email text not null check (char_length(email) between 5 and 254),
  phone text not null check (char_length(phone) between 7 and 40),
  category public.quote_category not null,
  service text not null check (service in ('houses','apartments','offices','supermarkets','windows','gutters')),
  selected_services jsonb not null default '[]'::jsonb check (jsonb_typeof(selected_services) = 'array' and jsonb_array_length(selected_services) <= 8),
  details jsonb not null default '{}'::jsonb check (jsonb_typeof(details) = 'object'),
  location text not null check (char_length(location) between 2 and 200),
  space_size text check (space_size is null or char_length(space_size) <= 120),
  frequency text check (frequency is null or frequency in ('once','weekly','biweekly','monthly','tbd')),
  preferred_date date,
  requested_tasks text[] not null default '{}',
  message text not null check (char_length(message) between 10 and 3000),
  language text not null default 'fr' check (language in ('fr','en','es')),
  consent_at timestamptz not null,
  notified boolean not null default false,
  status public.quote_status not null default 'new'
);
grant select, update on public.quotes to authenticated;
grant all on public.quotes to service_role;
alter table public.quotes enable row level security;
create policy "Admins read quotes" on public.quotes
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update quotes" on public.quotes
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create index quotes_created_at_idx on public.quotes (created_at desc);
create index quotes_status_idx on public.quotes (status, created_at desc);
create trigger quotes_updated_at before update on public.quotes for each row execute function public.set_updated_at();

-- Photos attached to a quote (files live in the private quote-photos bucket)
create table public.quote_photos (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  quote_id uuid not null references public.quotes(id) on delete cascade,
  service_group text not null check (service_group in ('windows','gutters')),
  storage_path text not null unique check (char_length(storage_path) <= 300),
  file_name text not null check (char_length(file_name) <= 200),
  size_bytes integer not null check (size_bytes > 0)
);
grant select on public.quote_photos to authenticated;
grant all on public.quote_photos to service_role;
alter table public.quote_photos enable row level security;
create policy "Admins read quote photos" on public.quote_photos
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create index quote_photos_quote_id_idx on public.quote_photos (quote_id);

-- Usage events
create table public.analytics_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  event_name text not null check (event_name in ('whatsapp_click','phone_click','quote_cta_click','quote_form_started','quote_submitted','service_category_selected','service_selected','service_removed','selection_summary_opened','quote_selection_completed')),
  lang text not null check (lang in ('fr','en','es')),
  path text not null check (char_length(path) <= 200),
  service text check (service is null or service in ('houses','apartments','offices','supermarkets','windows','gutters','interior_windows','exterior_windows','gutter_cleaning','downspout_cleaning')),
  category text check (category is null or category in ('residential','commercial','windows','gutters'))
);
grant all on public.analytics_events to service_role;
alter table public.analytics_events enable row level security;
create index ae_created_idx on public.analytics_events (created_at desc);