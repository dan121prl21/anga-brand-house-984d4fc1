-- Reference code: ANGA-YYYY-NNNNNN, from one database sequence so concurrent requests never share a code.
create sequence public.quote_reference_seq;
alter table public.quotes add column reference text;

create or replace function public.set_quote_reference() returns trigger
language plpgsql security definer set search_path = '' as $$
declare n bigint;
begin
  n := nextval('public.quote_reference_seq');
  new.reference := 'ANGA-'
    || to_char(coalesce(new.created_at, now()) at time zone 'America/Toronto', 'YYYY')
    || '-' || lpad(n::text, greatest(6, length(n::text)), '0');
  return new;
end $$;
revoke execute on function public.set_quote_reference() from public, anon, authenticated;

do $$
declare r record; n bigint;
begin
  for r in select id, created_at from public.quotes where reference is null order by created_at, id loop
    n := nextval('public.quote_reference_seq');
    update public.quotes
      set reference = 'ANGA-' || to_char(r.created_at at time zone 'America/Toronto', 'YYYY') || '-' || lpad(n::text, greatest(6, length(n::text)), '0')
      where id = r.id;
  end loop;
end $$;

create unique index quotes_reference_key on public.quotes (reference);
create trigger quotes_set_reference before insert on public.quotes
  for each row execute function public.set_quote_reference();

-- Additional cleanings chosen with the main services.
alter table public.quotes
  add column extras text[] not null default '{}',
  add column extras_notes text check (extras_notes is null or char_length(extras_notes) <= 1000);

alter table public.quote_photos drop constraint quote_photos_service_group_check;
alter table public.quote_photos add constraint quote_photos_service_group_check
  check (service_group in ('commercial','windows','gutters','extras'));

-- Notification state of each quote.
alter table public.quotes
  add column notification_status text not null default 'pending'
    check (notification_status in ('pending','sent','delivered','failed','retry_pending')),
  add column notification_attempts integer not null default 0 check (notification_attempts >= 0),
  add column notification_last_at timestamptz,
  add column notification_error text check (notification_error is null or char_length(notification_error) <= 300);
update public.quotes
  set notification_status = case when notified then 'sent' else 'failed' end,
      notification_attempts = 1,
      notification_last_at = created_at;
comment on column public.quotes.notified is 'DEPRECATED: replaced by notification_status';
create index quotes_notification_status_idx on public.quotes (notification_status, created_at desc);

-- History of status changes.
create table public.quote_status_history (
  id bigint generated always as identity primary key,
  quote_id uuid not null references public.quotes(id) on delete cascade,
  old_status public.quote_status,
  new_status public.quote_status not null,
  changed_by uuid,
  changed_by_email text,
  note text check (note is null or char_length(note) <= 1000),
  created_at timestamptz not null default now()
);
grant select on public.quote_status_history to authenticated;
grant all on public.quote_status_history to service_role;
alter table public.quote_status_history enable row level security;
create policy "Admins read status history" on public.quote_status_history
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create index quote_status_history_quote_idx on public.quote_status_history (quote_id, created_at desc);

create or replace function public.log_quote_status() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status is distinct from old.status then
    insert into public.quote_status_history (quote_id, old_status, new_status, changed_by, changed_by_email, note)
    values (
      new.id, old.status, new.status,
      (select auth.uid()),
      nullif((select auth.jwt()) ->> 'email', ''),
      nullif(current_setting('anga.status_note', true), '')
    );
  end if;
  return new;
end $$;
revoke execute on function public.log_quote_status() from public, anon, authenticated;
create trigger quotes_log_status after update of status on public.quotes
  for each row execute function public.log_quote_status();

-- Changes a status together with its optional note; runs as the caller, so the quotes policies apply.
create or replace function public.change_quote_status(_quote_id uuid, _status public.quote_status, _note text default null)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  perform set_config('anga.status_note', coalesce(left(btrim(_note), 1000), ''), true);
  update public.quotes set status = _status where id = _quote_id and status is distinct from _status;
  return found;
end $$;
revoke execute on function public.change_quote_status(uuid, public.quote_status, text) from public, anon;
grant execute on function public.change_quote_status(uuid, public.quote_status, text) to authenticated, service_role;