alter type public.quote_category add value if not exists 'specific';

alter table public.quotes drop constraint quotes_service_check;
alter table public.quotes add constraint quotes_service_check
  check (service in ('houses','apartments','offices','supermarkets','windows','gutters','specific'));

alter table public.quotes
  add column extras_details jsonb not null default '{}'::jsonb check (jsonb_typeof(extras_details) = 'object'),
  add column client_type text check (client_type is null or client_type in ('individual','business')),
  add column internal_notes text check (internal_notes is null or char_length(internal_notes) <= 4000);
create index quotes_email_idx on public.quotes (lower(email));

alter table public.admin_emails add column is_owner boolean not null default false;

alter table public.business_settings
  add column business_hours jsonb not null default '{}'::jsonb,
  add column default_job_minutes integer not null default 120 check (default_job_minutes between 15 and 1440);

alter table public.activity_log drop constraint activity_log_entity_check;
alter table public.activity_log add constraint activity_log_entity_check
  check (entity in ('customer','quote','estimate','job','employee','settings','payment'));

-- Payments recorded by hand by the administrator.
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  estimate_id uuid references public.estimates(id) on delete set null,
  customer_id uuid references public.customers(id) on delete set null,
  amount numeric(12,2) not null check (amount > 0),
  paid_on date not null default current_date,
  method text not null default 'other' check (method in ('cash','etransfer','cheque','card','other')),
  status text not null default 'received' check (status in ('received','pending','cancelled')),
  note text check (note is null or char_length(note) <= 1000),
  created_by uuid
);
grant select, insert, update on public.payments to authenticated;
grant all on public.payments to service_role;
alter table public.payments enable row level security;
create policy "Admins manage payments" on public.payments
  for all to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create index payments_estimate_idx on public.payments (estimate_id);
create index payments_customer_idx on public.payments (customer_id, paid_on desc);
create index payments_paid_on_idx on public.payments (paid_on desc, id);
create trigger payments_set_updated_at before update on public.payments
  for each row execute function public.set_updated_at();

-- Internal reference values per service; never shown to clients.
create table public.service_settings (
  service_id text primary key check (char_length(service_id) between 1 and 60),
  updated_at timestamptz not null default now(),
  reference_price numeric(12,2) check (reference_price is null or reference_price >= 0),
  default_minutes integer check (default_minutes is null or default_minutes between 15 and 1440),
  note text check (note is null or char_length(note) <= 500)
);
grant select, insert, update on public.service_settings to authenticated;
grant all on public.service_settings to service_role;
alter table public.service_settings enable row level security;
create policy "Admins manage service settings" on public.service_settings
  for all to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create trigger service_settings_set_updated_at before update on public.service_settings
  for each row execute function public.set_updated_at();

-- Client portal: each function returns only what belongs to the signed-in client's email.
create or replace function public.portal_email() returns text
language sql stable set search_path = '' as $$
  select nullif(lower(coalesce((select auth.jwt()) ->> 'email', '')), '')
$$;
revoke execute on function public.portal_email() from public, anon;
grant execute on function public.portal_email() to authenticated, service_role;

create or replace function public.portal_quotes()
returns table (id uuid, reference text, created_at timestamptz, status public.quote_status,
  selected_services jsonb, extras text[], location text, frequency text, preferred_date date)
language sql stable security definer set search_path = '' as $$
  select q.id, q.reference, q.created_at, q.status, q.selected_services, q.extras, q.location, q.frequency, q.preferred_date
  from public.quotes q
  where public.portal_email() is not null and lower(q.email) = public.portal_email()
  order by q.created_at desc limit 200
$$;
revoke execute on function public.portal_quotes() from public, anon;
grant execute on function public.portal_quotes() to authenticated, service_role;

create or replace function public.portal_estimates()
returns setof public.estimates
language sql stable security definer set search_path = '' as $$
  select e.* from public.estimates e
  where public.portal_email() is not null and e.status <> 'draft'
    and (
      e.customer_id in (select c.id from public.customers c where lower(c.email) = public.portal_email())
      or e.quote_id in (select q.id from public.quotes q where lower(q.email) = public.portal_email())
    )
  order by e.number desc limit 200
$$;
revoke execute on function public.portal_estimates() from public, anon;
grant execute on function public.portal_estimates() to authenticated, service_role;

create or replace function public.portal_jobs()
returns table (id uuid, kind text, title text, starts_at timestamptz, ends_at timestamptz, status text, location text)
language sql stable security definer set search_path = '' as $$
  select j.id, j.kind, j.title, j.starts_at, j.ends_at, j.status, j.location
  from public.jobs j
  where public.portal_email() is not null and j.kind <> 'block'
    and (
      j.customer_id in (select c.id from public.customers c where lower(c.email) = public.portal_email())
      or j.quote_id in (select q.id from public.quotes q where lower(q.email) = public.portal_email())
    )
  order by j.starts_at desc limit 200
$$;
revoke execute on function public.portal_jobs() from public, anon;
grant execute on function public.portal_jobs() to authenticated, service_role;