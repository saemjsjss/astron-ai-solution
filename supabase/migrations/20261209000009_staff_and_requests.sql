-- Staff logins (made by the owner with a one-time link) and consultation requests from the public form,
-- shared out to consultants in turn per program, like Hangeul's portal does.

alter table staff add column email text;
alter table agencies add column public_form boolean not null default false;

create type request_status as enum ('new', 'no_answer', 'wrong_number', 'consulted', 'file_opened', 'closed');

create table consult_requests (
  id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid,
  full_name text not null, phone text not null, email text, city text, program text not null, intake text,
  education text, english_test text, message text,
  status request_status not null default 'new', consultant_id uuid references staff, assigned_at timestamptz,
  repeat_of uuid references consult_requests, first_contact_at timestamptz, remarks text, student_id uuid references students,
  created_at timestamptz default now(), updated_at timestamptz default now()
);
create index on consult_requests (agency_id, created_at desc);
create index on consult_requests (consultant_id);
alter table consult_requests enable row level security;

-- Which consultants take new requests, per program. Only the owner changes it.
create table consult_rotation (
  agency_id uuid not null references agencies, program text not null, staff_id uuid not null references staff,
  primary key (agency_id, program, staff_id), created_at timestamptz default now(), updated_at timestamptz default now()
);
alter table consult_rotation enable row level security;

create policy requests_owner on consult_requests for all to authenticated
  using (agency_id = app_agency() and app_role() = 'owner') with check (agency_id = app_agency() and app_role() = 'owner');
create policy requests_consultant_read on consult_requests for select to authenticated
  using (agency_id = app_agency() and app_role() = 'consultant' and consultant_id = app_staff_id());
create policy requests_consultant_update on consult_requests for update to authenticated
  using (agency_id = app_agency() and app_role() = 'consultant' and consultant_id = app_staff_id())
  with check (agency_id = app_agency() and app_role() = 'consultant' and consultant_id = app_staff_id());
create policy rotation_read on consult_rotation for select to authenticated using (agency_id = app_agency());
create policy rotation_owner on consult_rotation for all to authenticated
  using (agency_id = app_agency() and app_role() = 'owner') with check (agency_id = app_agency() and app_role() = 'owner');

-- Consultants may not hand a request to someone else or change its details; only status, remarks, contact time.
create or replace function guard_request_update() returns trigger language plpgsql as $$
begin
  if app_role() = 'consultant' and (new.consultant_id is distinct from old.consultant_id or new.full_name <> old.full_name
     or new.phone <> old.phone or new.program <> old.program or new.agency_id <> old.agency_id) then
    raise exception 'only the owner can reassign or edit a request' using errcode = '42501';
  end if;
  if new.status <> 'new' and old.status = 'new' and new.first_contact_at is null then new.first_contact_at := now(); end if;
  new.updated_at := now();
  return new;
end $$;
create trigger consult_requests_guard before update on consult_requests for each row execute function guard_request_update();

-- Who gets the next new request for a program: the same consultant if this person asked within 90 days;
-- otherwise the ticked consultant who was given a new request longest ago (so they take turns).
-- No one ticked: every active consultant takes turns.
create or replace function next_consultant(p_agency uuid, p_program text) returns uuid
language sql stable security definer set search_path = public as $$
  with pool as (
    select s.id from staff s join consult_rotation r on r.staff_id = s.id
    where r.agency_id = p_agency and r.program = p_program and s.active
    union all
    select s.id from staff s where s.agency_id = p_agency and s.active and s.role = 'consultant'
      and not exists (select 1 from consult_rotation r join staff s2 on s2.id = r.staff_id and s2.active where r.agency_id = p_agency and r.program = p_program)
  )
  select p.id from pool p
  left join lateral (select max(c.assigned_at) last from consult_requests c where c.consultant_id = p.id and c.program = p_program and c.repeat_of is null) l on true
  order by l.last nulls first, p.id
  limit 1
$$;

-- The public form. Anyone may send it; it never returns anyone's data.
create or replace function submit_consultation(p_name text, p_phone text, p_email text, p_city text, p_program text,
  p_intake text, p_education text, p_english text, p_message text) returns text
language plpgsql security definer set search_path = public as $$
declare ag uuid; prev consult_requests; who uuid; digits text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
begin
  if length(trim(coalesce(p_name, ''))) < 2 or length(digits) < 10 or coalesce(trim(p_program), '') = '' then
    raise exception 'Please give your name, a phone number and the program.' using errcode = '22023';
  end if;
  select id into ag from agencies where public_form order by created_at limit 1;
  if ag is null then raise exception 'The form is not open.' using errcode = '42501'; end if;
  -- Same person within 90 days (same phone, or same email and name): stays with the same consultant.
  select * into prev from consult_requests
   where agency_id = ag and created_at > now() - interval '90 days'
     and (right(regexp_replace(phone, '\D', '', 'g'), 10) = right(digits, 10)
          or (nullif(lower(trim(p_email)), '') is not null and lower(email) = lower(trim(p_email)) and lower(full_name) = lower(trim(p_name))))
   order by created_at desc limit 1;
  who := coalesce(prev.consultant_id, next_consultant(ag, trim(p_program)));
  insert into consult_requests (agency_id, full_name, phone, email, city, program, intake, education, english_test, message, consultant_id, assigned_at, repeat_of)
  values (ag, trim(p_name), trim(p_phone), nullif(trim(p_email), ''), nullif(trim(p_city), ''), trim(p_program), nullif(trim(p_intake), ''),
          nullif(trim(p_education), ''), nullif(trim(p_english), ''), nullif(trim(p_message), ''), who, case when who is null then null else now() end, prev.id);
  return 'ok';
end $$;
revoke all on function submit_consultation(text, text, text, text, text, text, text, text, text) from public;
grant execute on function submit_consultation(text, text, text, text, text, text, text, text, text) to anon, authenticated;

-- A consultant (or the owner) opens a student file from a request: the student starts at Lead.
create or replace function open_file_from_request(p_request uuid) returns uuid
language plpgsql security invoker set search_path = public as $$
declare r consult_requests; sid uuid;
begin
  select * into r from consult_requests where id = p_request;
  if not found then raise exception 'not allowed' using errcode = '42501'; end if;
  if r.student_id is not null then return r.student_id; end if;
  insert into students (agency_id, consultant_id, full_name, mobile, email, district, program, intake, source)
  values (r.agency_id, coalesce(r.consultant_id, app_staff_id()), r.full_name, r.phone, r.email, r.city, upper(r.program), coalesce(r.intake, '—'), 'Consultation request')
  returning id into sid;
  insert into documents (agency_id, student_id, doc_type, label, status) values
    (r.agency_id, sid, 'passport', 'Passport', 'missing'), (r.agency_id, sid, 'payment_receipt', 'Payment receipt', 'missing');
  update consult_requests set status = 'file_opened', student_id = sid where id = p_request;
  return sid;
end $$;
grant execute on function open_file_from_request(uuid) to authenticated;

-- Accounts staff (and the owner) see every payment with the student's name and ID, nothing more.
create or replace view accounts_payments with (security_invoker = false) as
  select p.id, p.student_id, s.full_name, s.hangeul_student_id, s.stage, p.kind, p.amount, p.method, p.status, p.verified_by, p.verified_at, p.hangeul_verified_by, p.created_at
  from payments p join students s on s.id = p.student_id
  where p.agency_id = app_agency() and app_role() in ('owner', 'accounts');
grant select on accounts_payments to authenticated;

-- Accounts verify a payment in their own name.
create or replace function verify_payment(p_payment uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if app_role() not in ('owner', 'accounts') then raise exception 'not allowed' using errcode = '42501'; end if;
  update payments set status = 'verified', verified_by = (app_staff()).full_name, verified_by_staff = app_staff_id(), verified_at = current_date
  where id = p_payment and agency_id = app_agency();
  if not found then raise exception 'not allowed' using errcode = '42501'; end if;
end $$;
grant execute on function verify_payment(uuid) to authenticated;
