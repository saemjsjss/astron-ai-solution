-- Calendar: deadlines and reminders (for a student or for the office), and university admission windows.

create table deadlines (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references agencies,
  branch_id uuid,
  student_id uuid references students on delete cascade,      -- empty = an office task, not about one student
  kind text not null default 'reminder' check (kind in ('admission','document','payment','interview','visa','departure','reminder')),
  title text not null check (length(trim(title)) > 0),
  due_on date not null,
  due_time time,
  assigned_to uuid references staff,                            -- who must do it
  show_student boolean not null default false,                  -- the student sees it in their portal
  note text,
  done_at timestamptz,
  done_by uuid references staff,
  created_by uuid references staff default app_staff_id(),
  created_at timestamptz default now(), updated_at timestamptz default now()
);
create index on deadlines (agency_id, due_on);
create index on deadlines (student_id);
create index on deadlines (assigned_to);
alter table deadlines enable row level security;

-- Owner: everything in the agency.
create policy deadlines_owner on deadlines for all to authenticated
  using (agency_id = app_agency() and app_role() = 'owner')
  with check (agency_id = app_agency() and app_role() = 'owner');
-- Consultant: what is given to them, and anything about their own students.
create policy deadlines_consultant_read on deadlines for select to authenticated
  using (agency_id = app_agency() and app_role() = 'consultant'
         and (assigned_to = app_staff_id() or (student_id is not null and exists (select 1 from students s where s.id = student_id))));
-- A consultant adds deadlines for themself only, about their own students or the office.
create policy deadlines_consultant_insert on deadlines for insert to authenticated
  with check (agency_id = app_agency() and app_role() = 'consultant' and assigned_to = app_staff_id()
              and (student_id is null or exists (select 1 from students s where s.id = student_id)));
create policy deadlines_consultant_update on deadlines for update to authenticated
  using (agency_id = app_agency() and app_role() = 'consultant'
         and (assigned_to = app_staff_id() or (student_id is not null and exists (select 1 from students s where s.id = student_id))))
  with check (agency_id = app_agency() and app_role() = 'consultant');
-- A student sees only their own deadlines that staff chose to show them.
create policy deadlines_student_read on deadlines for select to authenticated
  using (show_student and student_id = app_student_id());

-- A consultant may tick a deadline done or add a note, but not hand it to someone else or move it to another student.
create or replace function guard_deadline_update() returns trigger language plpgsql as $$
begin
  if new.done_at is not null and old.done_at is null then new.done_by := app_staff_id(); end if;
  if new.done_at is null then new.done_by := null; end if;
  if app_role() is distinct from 'owner' and auth.uid() is not null then
    if new.assigned_to is distinct from old.assigned_to or new.student_id is distinct from old.student_id
       or new.agency_id is distinct from old.agency_id or new.created_by is distinct from old.created_by then
      raise exception 'Only the owner can give a deadline to someone else' using errcode = '42501';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger deadlines_guard before update on deadlines for each row execute function guard_deadline_update();
create trigger deadlines_activity after insert or update or delete on deadlines for each row execute function log_activity();

-- When a university takes applications for an intake. Owner keeps these; all staff read them.
create table admission_windows (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references agencies,
  branch_id uuid,
  university_id uuid not null references universities on delete cascade,
  program text not null default 'Master''s Degree',
  intake text not null,
  opens_on date not null,
  closes_on date not null,
  note text,
  created_at timestamptz default now(), updated_at timestamptz default now(),
  check (closes_on >= opens_on)
);
create index on admission_windows (agency_id, closes_on);
alter table admission_windows enable row level security;
create policy windows_read on admission_windows for select to authenticated
  using (agency_id = app_agency() and app_role() in ('owner','ceo','consultant'));
create policy windows_owner on admission_windows for all to authenticated
  using (agency_id = app_agency() and app_role() = 'owner')
  with check (agency_id = app_agency() and app_role() = 'owner');
create trigger admission_windows_activity after insert or update or delete on admission_windows for each row execute function log_activity();
