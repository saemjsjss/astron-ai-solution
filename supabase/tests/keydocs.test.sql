begin;
select plan(5);

-- A new student at Documents gets the 9 key documents listed as "not sent yet".
insert into students (agency_id, full_name, program, intake, stage)
  values ('10000000-0000-0000-0000-00000000000a', 'Invented Keydocs', 'Masters', 'March 2027', 'documents');
select is((select count(*)::int from documents d join students s on s.id = d.student_id
  where s.full_name = 'Invented Keydocs' and d.status = 'missing' and d.required and d.doc_type = any (core_doc_types())), 9,
  'a student at Documents has all 9 key documents on their list');

-- A student who already has some key documents only gets the ones that are not there.
insert into students (agency_id, full_name, program, intake, stage)
  values ('10000000-0000-0000-0000-00000000000a', 'Invented Lead', 'Masters', 'March 2027', 'lead');
select is((select count(*)::int from documents d join students s on s.id = d.student_id where s.full_name = 'Invented Lead'), 0,
  'a lead gets nothing added');
insert into documents (agency_id, student_id, doc_type, status, source)
  select agency_id, id, 'passport', 'checking', 'hangeul' from students where full_name = 'Invented Lead';
update students set stage = 'enrolled' where full_name = 'Invented Lead';
select is((select count(*)::int from documents d join students s on s.id = d.student_id where s.full_name = 'Invented Lead'), 9,
  'moving to Enrolled adds the 8 missing key documents, not a second passport');
select is((select status from documents d join students s on s.id = d.student_id where s.full_name = 'Invented Lead' and doc_type = 'passport'),
  'checking', 'the uploaded passport is left as it was');

-- Nobody signed in can call it directly.
set local role authenticated;
select throws_ok($$select add_key_documents(gen_random_uuid())$$, '42501', null, 'staff and students cannot call add_key_documents');

select * from finish();
rollback;
