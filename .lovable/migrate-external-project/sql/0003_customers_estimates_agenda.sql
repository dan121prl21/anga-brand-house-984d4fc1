-- Customers
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  full_name text not null check (char_length(btrim(full_name)) between 2 and 120),
  company text check (company is null or char_length(company) <= 160),
  email text check (email is null or char_length(email) <= 254),
  phone text check (phone is null or char_length(phone) <= 40),
  phone_digits text generated always as (regexp_replace(coalesce(phone, ''), '\D', '', 'g')) stored,
  address text check (address is null or char_length(address) <= 300),
  city text check (city is null or char_length(city) <= 200),
  language text not null default 'fr' check (language in ('fr','en','es')),
  notes text check (notes is null or char_length(notes) <= 3000),
  created_by uuid
);
grant select, insert, update on public.customers to authenticated;
grant all on public.customers to service_role;
alter table public.customers enable row level security;
create policy "Admins manage customers" on public.customers
  for all to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create index customers_email_idx on public.customers (lower(email));
create index customers_phone_digits_idx on public.customers (phone_digits);
create index customers_created_idx on public.customers (created_at desc, id);
create trigger customers_set_updated_at before update on public.customers
  for each row execute function public.set_updated_at();

alter table public.quotes add column customer_id uuid references public.customers(id) on delete set null;
create index quotes_customer_idx on public.quotes (customer_id, created_at desc);

-- Company details and tax configuration used on estimates: one row.
create table public.business_settings (
  id boolean primary key default true check (id),
  updated_at timestamptz not null default now(),
  company_name text not null default 'GROUPE SERVICES ENTRETIEN ANGA' check (char_length(company_name) between 1 and 160),
  address text check (address is null or char_length(address) <= 300),
  phone text check (phone is null or char_length(phone) <= 40),
  email text check (email is null or char_length(email) <= 254),
  website text check (website is null or char_length(website) <= 200),
  currency text not null default 'CAD' check (currency ~ '^[A-Z]{3}$'),
  taxes jsonb not null default '[]'::jsonb,
  validity_days integer check (validity_days is null or validity_days between 1 and 365),
  default_terms text check (default_terms is null or char_length(default_terms) <= 4000)
);
insert into public.business_settings default values;
grant select, update on public.business_settings to authenticated;
grant all on public.business_settings to service_role;
alter table public.business_settings enable row level security;
create policy "Admins manage business settings" on public.business_settings
  for all to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create trigger business_settings_set_updated_at before update on public.business_settings
  for each row execute function public.set_updated_at();

-- Employees who can be assigned to jobs.
create table public.employees (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  full_name text not null check (char_length(btrim(full_name)) between 2 and 120),
  position text check (position is null or char_length(position) <= 120),
  phone text check (phone is null or char_length(phone) <= 40),
  email text check (email is null or char_length(email) <= 254),
  notes text check (notes is null or char_length(notes) <= 1000),
  active boolean not null default true
);
grant select, insert, update on public.employees to authenticated;
grant all on public.employees to service_role;
alter table public.employees enable row level security;
create policy "Admins manage employees" on public.employees
  for all to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create trigger employees_set_updated_at before update on public.employees
  for each row execute function public.set_updated_at();

-- Estimates (priced documents). Prices are typed by the administrator only.
create table public.estimates (
  id uuid primary key default gen_random_uuid(),
  number integer not null default 0 unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  customer_id uuid not null references public.customers(id) on delete restrict,
  quote_id uuid references public.quotes(id) on delete set null,
  status text not null default 'draft' check (status in ('draft','sent','accepted','rejected','cancelled')),
  language text not null default 'fr' check (language in ('fr','en','es')),
  issue_date date not null default current_date,
  valid_until date,
  work_description text not null default '' check (char_length(work_description) <= 4000),
  items jsonb not null default '[]'::jsonb,
  taxes jsonb not null default '[]'::jsonb,
  subtotal numeric(12,2) not null default 0 check (subtotal >= 0),
  tax_total numeric(12,2) not null default 0 check (tax_total >= 0),
  total numeric(12,2) not null default 0 check (total >= 0),
  currency text not null default 'CAD' check (currency ~ '^[A-Z]{3}$'),
  terms text check (terms is null or char_length(terms) <= 4000),
  notes text check (notes is null or char_length(notes) <= 4000),
  customer_snapshot jsonb not null default '{}'::jsonb,
  company_snapshot jsonb not null default '{}'::jsonb,
  created_by uuid,
  check (valid_until is null or valid_until >= issue_date)
);
grant select, insert, update on public.estimates to authenticated;
grant all on public.estimates to service_role;
alter table public.estimates enable row level security;
create policy "Admins manage estimates" on public.estimates
  for all to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create index estimates_customer_idx on public.estimates (customer_id, created_at desc);
create index estimates_quote_idx on public.estimates (quote_id);
create index estimates_status_idx on public.estimates (status, created_at desc);
create trigger estimates_set_updated_at before update on public.estimates
  for each row execute function public.set_updated_at();

-- Consecutive number with no gaps: one writer at a time, next after the highest one.
create or replace function public.set_estimate_number() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext('anga_estimate_number'));
  select coalesce(max(number), 0) + 1 into new.number from public.estimates;
  return new;
end $$;
revoke execute on function public.set_estimate_number() from public, anon, authenticated;
create trigger estimates_set_number before insert on public.estimates
  for each row execute function public.set_estimate_number();

-- Agenda: jobs, appointments and blocked times.
create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  kind text not null default 'job' check (kind in ('job','appointment','block')),
  title text not null check (char_length(btrim(title)) between 1 and 160),
  customer_id uuid references public.customers(id) on delete set null,
  estimate_id uuid references public.estimates(id) on delete set null,
  quote_id uuid references public.quotes(id) on delete set null,
  employee_ids uuid[] not null default '{}',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'scheduled' check (status in ('scheduled','confirmed','in_progress','completed','cancelled')),
  location text check (location is null or char_length(location) <= 300),
  notes text check (notes is null or char_length(notes) <= 2000),
  created_by uuid,
  check (ends_at > starts_at)
);
grant select, insert, update on public.jobs to authenticated;
grant all on public.jobs to service_role;
alter table public.jobs enable row level security;
create policy "Admins manage jobs" on public.jobs
  for all to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create index jobs_starts_idx on public.jobs (starts_at, ends_at);
create index jobs_customer_idx on public.jobs (customer_id, starts_at desc);
create index jobs_estimate_idx on public.jobs (estimate_id);
create index jobs_quote_idx on public.jobs (quote_id);
create trigger jobs_set_updated_at before update on public.jobs
  for each row execute function public.set_updated_at();

-- Who did what, and when.
create table public.activity_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  actor_id uuid,
  actor_email text,
  customer_id uuid references public.customers(id) on delete cascade,
  entity text not null check (entity in ('customer','quote','estimate','job','employee','settings')),
  entity_id uuid,
  action text not null check (char_length(action) between 1 and 60),
  detail text check (detail is null or char_length(detail) <= 500)
);
grant select, insert on public.activity_log to authenticated;
grant all on public.activity_log to service_role;
alter table public.activity_log enable row level security;
create policy "Admins read activity" on public.activity_log
  for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins write their own activity" on public.activity_log
  for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')) and actor_id = (select auth.uid()));
create index activity_log_customer_idx on public.activity_log (customer_id, created_at desc);
create index activity_log_created_idx on public.activity_log (created_at desc);

-- Customers with their counts; runs with the caller's rights, so the policies above apply.
create view public.customer_overview with (security_invoker = true) as
select
  c.id, c.created_at, c.updated_at, c.full_name, c.company, c.email, c.phone, c.city, c.language,
  (select count(*) from public.quotes q where q.customer_id = c.id)::int as quote_count,
  (select count(*) from public.estimates e where e.customer_id = c.id)::int as estimate_count,
  (select count(*) from public.jobs j where j.customer_id = c.id and j.kind <> 'block' and j.status <> 'cancelled')::int as job_count,
  (
    (select count(*) from public.quotes q where q.customer_id = c.id) >= 2
    or (select count(*) from public.jobs j where j.customer_id = c.id and j.kind <> 'block' and j.status <> 'cancelled') >= 2
  ) as is_recurring
from public.customers c;
grant select on public.customer_overview to authenticated, service_role;