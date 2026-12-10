-- Every student who still has to send papers gets the 9 key documents on their list as "not sent yet",
-- so the portal's to-do list and the staff Remind button show what is really owed. Students imported
-- from Hangeul before they uploaded anything had only a passport row and saw "nothing to do".
create or replace function public.add_key_documents(p_student uuid)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  insert into documents (agency_id, branch_id, student_id, doc_type, label, required, status, source)
  select s.agency_id, s.branch_id, s.id, k.t, k.label, true, 'missing', 'astron'
  from students s
  cross join (values ('passport', 'Passport'), ('picture', 'Photo'), ('academic_cert', 'Academic Cert'), ('birth_cert', 'Birth Cert'),
    ('student_nid', 'Student NID'), ('family_cert', 'Family Cert'), ('bank_statement', 'Bank Statement'),
    ('personal_statement', 'Personal Statement & Study Plan'), ('recommendation', 'Recommendation Letter')) as k(t, label)
  where s.id = p_student
    and not exists (select 1 from documents d where d.student_id = s.id and d.doc_type = k.t);
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.add_key_documents(uuid) from public, anon, authenticated;

create or replace function public.students_key_documents()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.stage in ('enrolled', 'documents') then perform add_key_documents(new.id); end if;
  return null;
end $$;

drop trigger if exists students_key_documents on students;
create trigger students_key_documents after insert or update of stage on students
  for each row execute function students_key_documents();

-- Students already at Enrolled or Documents today.
select add_key_documents(id) from students where stage in ('enrolled', 'documents');
