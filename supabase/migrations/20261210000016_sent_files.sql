-- Files staff send to one student: COA, tuition invoice, SWIFT copy, admission letter and so on.
-- Staff upload the file to the student's own folder (<student id>/sent/...); the student sees it in
-- their portal and opens it there. Each file goes to exactly one student. Sending a COA, invoice,
-- SWIFT copy or admission letter also ticks the matching "received" item for Offer & tuition.

create table sent_files (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references agencies,
  student_id uuid not null references students on delete cascade,
  kind text not null check (kind in ('coa', 'tuition_invoice', 'swift', 'admission_letter', 'visa', 'ticket', 'other')),
  title text,
  storage_path text not null,
  file_name text,
  sent_by uuid references staff,
  sent_at timestamptz not null default now(),
  seen_at timestamptz,
  created_at timestamptz default now(), updated_at timestamptz default now()
);
create index sent_files_student on sent_files (student_id, sent_at desc);
alter table sent_files enable row level security;

create policy sent_files_staff on sent_files for all to authenticated
  using (app_role() is not null and exists (select 1 from students s where s.id = student_id))
  with check (app_role() is not null and exists (select 1 from students s where s.id = student_id));
create policy sent_files_self_read on sent_files for select to authenticated
  using (student_id = app_student_id());
grant select, insert, update, delete on sent_files to authenticated;

-- Who sent it, that the file sits in this student's own folder, and the checklist tick.
create or replace function sent_files_rules() returns trigger language plpgsql security definer set search_path = public as $$
declare item text;
begin
  if split_part(new.storage_path, '/', 1) <> new.student_id::text then
    raise exception 'The file must be in this student''s own folder' using errcode = '42501';
  end if;
  select agency_id into new.agency_id from students where id = new.student_id;
  new.sent_by := coalesce(app_staff_id(), new.sent_by);
  item := case new.kind when 'coa' then 'COA received' when 'tuition_invoice' then 'Tuition invoice received'
                        when 'swift' then 'SWIFT copy received' when 'admission_letter' then 'Admission letter received' end;
  if item is not null then
    insert into student_checklist (agency_id, student_id, item_id, done, done_by, done_at)
    select new.agency_id, new.student_id, i.id, true, new.sent_by, now()
      from stage_checklist_items i where i.agency_id = new.agency_id and i.stage = 'offer_tuition' and i.label = item
    on conflict (student_id, item_id) do update set done = true, done_by = excluded.done_by, done_at = coalesce(student_checklist.done_at, now())
      where not student_checklist.done;
  end if;
  return new;
end $$;
create trigger sent_files_rules before insert on sent_files for each row execute function sent_files_rules();
create trigger sent_files_activity after insert or update or delete on sent_files for each row execute function log_activity();

-- A student marks a file as opened (the only change they can make).
create or replace function student_saw_file(p_file uuid) returns void
language sql security definer set search_path = public as $$
  update sent_files set seen_at = coalesce(seen_at, now()) where id = p_file and student_id = app_student_id();
$$;
grant execute on function student_saw_file(uuid) to authenticated;
