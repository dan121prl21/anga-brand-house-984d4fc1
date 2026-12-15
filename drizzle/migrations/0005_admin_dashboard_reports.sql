create or replace function public.admin_dashboard() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'quotes', (select coalesce(jsonb_object_agg(s.status, s.n), '{}'::jsonb) from (select q.status::text as status, count(*) as n from public.quotes q group by q.status) s),
    'quotes_total', (select count(*) from public.quotes),
    'failed_notifications', (select count(*) from public.quotes where notification_status = 'failed'),
    'upcoming_jobs', (select count(*) from public.jobs where kind <> 'block' and status in ('scheduled','confirmed') and starts_at >= now()),
    'pending_jobs', (select count(*) from public.jobs where kind <> 'block' and status = 'scheduled' and starts_at >= now()),
    'customers', (select count(*) from public.customers),
    'estimates_sent', (select count(*) from public.estimates where status = 'sent'),
    'estimates_accepted', (select count(*) from public.estimates where status = 'accepted'),
    'accepted_total', (select coalesce(sum(total), 0) from public.estimates where status = 'accepted'),
    'received_total', (select coalesce(sum(amount), 0) from public.payments where status = 'received'),
    'pending_payments', (select coalesce(sum(amount), 0) from public.payments where status = 'pending')
  )
$$;
revoke execute on function public.admin_dashboard() from public, anon;
grant execute on function public.admin_dashboard() to authenticated, service_role;

create or replace function public.admin_report(_from date, _to date) returns jsonb
language sql stable security invoker set search_path = '' as $$
  with q as (select * from public.quotes where (created_at at time zone 'America/Toronto')::date between _from and _to),
  e as (select * from public.estimates where issue_date between _from and _to),
  j as (select * from public.jobs where kind <> 'block' and (starts_at at time zone 'America/Toronto')::date between _from and _to),
  p as (select * from public.payments where paid_on between _from and _to),
  c as (select * from public.customers where (created_at at time zone 'America/Toronto')::date between _from and _to)
  select jsonb_build_object(
    'quotes_total', (select count(*) from q),
    'quotes_by_status', (select coalesce(jsonb_object_agg(s.status, s.n), '{}'::jsonb) from (select q.status::text as status, count(*) as n from q group by q.status) s),
    'quotes_by_month', (select coalesce(jsonb_agg(jsonb_build_object('month', s.m, 'count', s.n) order by s.m), '[]'::jsonb) from (select to_char(q.created_at at time zone 'America/Toronto', 'YYYY-MM') as m, count(*) as n from q group by 1) s),
    'services', (select coalesce(jsonb_object_agg(t.id, t.n), '{}'::jsonb) from (
      select x.id, count(*) as n from (
        select item.value ->> 'id' as id from q cross join lateral jsonb_array_elements(q.selected_services) as item
        union all
        select unnest(q.extras) as id from q
      ) x where x.id is not null group by x.id) t),
    'estimates_total', (select count(*) from e),
    'estimates_by_status', (select coalesce(jsonb_object_agg(s.status, jsonb_build_object('count', s.n, 'total', s.t)), '{}'::jsonb) from (select e.status, count(*) as n, coalesce(sum(e.total), 0) as t from e group by e.status) s),
    'jobs_total', (select count(*) from j),
    'jobs_by_status', (select coalesce(jsonb_object_agg(s.status, s.n), '{}'::jsonb) from (select j.status, count(*) as n from j group by j.status) s),
    'customers_new', (select count(*) from c),
    'payments_received', (select coalesce(sum(amount), 0) from p where status = 'received'),
    'payments_pending', (select coalesce(sum(amount), 0) from p where status = 'pending'),
    'payments_by_month', (select coalesce(jsonb_agg(jsonb_build_object('month', s.m, 'amount', s.a) order by s.m), '[]'::jsonb) from (select to_char(p.paid_on, 'YYYY-MM') as m, sum(p.amount) as a from p where p.status = 'received' group by 1) s),
    'payments_by_method', (select coalesce(jsonb_object_agg(s.method, s.a), '{}'::jsonb) from (select p.method, sum(p.amount) as a from p where p.status = 'received' group by p.method) s)
  )
$$;
revoke execute on function public.admin_report(date, date) from public, anon;
grant execute on function public.admin_report(date, date) to authenticated, service_role;

create or replace function public.admin_estimate_balances()
returns table (estimate_id uuid, number integer, issue_date date, customer_id uuid, customer_name text, currency text, total numeric, paid numeric, balance numeric)
language sql stable security invoker set search_path = '' as $$
  select e.id, e.number, e.issue_date, e.customer_id, c.full_name, e.currency, e.total,
    coalesce(p.paid, 0), e.total - coalesce(p.paid, 0)
  from public.estimates e
  join public.customers c on c.id = e.customer_id
  left join (select pay.estimate_id, sum(pay.amount) as paid from public.payments pay where pay.status = 'received' group by pay.estimate_id) p on p.estimate_id = e.id
  where e.status = 'accepted'
  order by e.number desc limit 500
$$;
revoke execute on function public.admin_estimate_balances() from public, anon;
grant execute on function public.admin_estimate_balances() to authenticated, service_role;