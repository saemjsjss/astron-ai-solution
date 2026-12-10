begin;
select plan(9);
-- These tests set up their own documents: drop the automatic "not sent yet" key-document rows first.
delete from documents where source = 'astron' and status = 'missing' and student_id in (select id from students where full_name like 'Invented%');

-- Seed: agency A consultant K1 (…a1) has Invented One, who is at the Documents stage.
insert into documents (agency_id, student_id, doc_type, label, status, storage_path) values
 ('10000000-0000-0000-0000-00000000000a', (select id from students where full_name = 'Invented One'), 'passport', 'Passport', 'checking', null),
 ('10000000-0000-0000-0000-00000000000a', (select id from students where full_name = 'Invented One'), 'picture', 'Photo', 'checking', 'x/one-photo.jpg');

set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000a1')::text, true);

select throws_ok($$update documents set status = 'approved' where label = 'Passport'$$, '23514', 'Upload the file first, then approve it', 'a document with no file cannot be approved');
select lives_ok($$update documents set status = 'approved' where label = 'Photo'$$, 'a document with its file can be approved');
select throws_ok($$insert into documents (agency_id, student_id, doc_type, label, status)
  values ('10000000-0000-0000-0000-00000000000a', (select id from students where full_name = 'Invented One'), 'passport', 'Passport', 'missing')$$,
  '23505', 'Passport is already on this student''s list', 'the same document cannot be added twice');
select throws_ok($$insert into documents (agency_id, student_id, doc_type, label, status)
  values ('10000000-0000-0000-0000-00000000000a', (select id from students where full_name = 'Invented One'), 'eca', 'ECA', 'approved')$$,
  '23514', 'Upload the file first, then approve it', 'a new document cannot start as approved without a file');
select lives_ok($$insert into documents (agency_id, student_id, doc_type, label, status)
  values ('10000000-0000-0000-0000-00000000000a', (select id from students where full_name = 'Invented One'), 'birth_cert', 'Birth certificate', 'missing')$$,
  'a new document type can be added');
select is((select required from documents where doc_type = 'birth_cert' and student_id = (select id from students where full_name = 'Invented One')), true, 'a key document is marked required by itself');

-- Leaving Documents: confirming by hand is no longer enough.
select set_config('astron.confirmed', 'yes', true);
select throws_like($$update students set stage = 'file_ready' where full_name = 'Invented One'$$,
  'cannot leave documents: passport not approved, academic cert not approved%', 'cannot leave Documents with key documents missing, even when confirmed');

-- With every key document approved with its file, the move works.
reset role;
update documents set status = 'approved', storage_path = 'x/' || doc_type
  where student_id = (select id from students where full_name = 'Invented One') and doc_type = any (core_doc_types());
insert into documents (agency_id, student_id, doc_type, label, status, storage_path)
  select '10000000-0000-0000-0000-00000000000a', (select id from students where full_name = 'Invented One'), t, t, 'approved', 'x/' || t
  from unnest(core_doc_types()) t
  where not exists (select 1 from documents where doc_type = t and student_id = (select id from students where full_name = 'Invented One'));
set local role authenticated;
select lives_ok($$update students set stage = 'file_ready' where full_name = 'Invented One'$$, 'moves on once every key document is approved with its file');

-- The import (no staff) still copies Hangeul as it is.
reset role;
select set_config('request.jwt.claims', '', true);
select lives_ok($$insert into documents (agency_id, student_id, doc_type, label, status)
  values ('10000000-0000-0000-0000-00000000000a', (select id from students where full_name = 'Invented One'), 'passport', 'Passport (Hangeul)', 'approved')$$,
  'the import is not blocked');

select * from finish();
rollback;
