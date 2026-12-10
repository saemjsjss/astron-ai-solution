begin;
select plan(10);
-- These tests set up their own documents: drop the automatic "not sent yet" key-document rows first.
delete from documents where source = 'astron' and status = 'missing' and student_id in (select id from students where full_name like 'Invented%');

-- An invented student login linked to the seed's "Invented One" (agency A); "Invented Two" is someone else.
insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000e1', 'student1@invented.test');
update students set user_id = '00000000-0000-0000-0000-0000000000e1' where full_name = 'Invented One';
insert into documents (agency_id, student_id, doc_type, status, source) select agency_id, id, 'passport', 'missing', 'astron' from students where full_name = 'Invented One';
insert into documents (agency_id, student_id, doc_type, status, source) select agency_id, id, 'bank_statement', 'approved', 'astron' from students where full_name = 'Invented One';
insert into documents (agency_id, student_id, doc_type, status, source) select agency_id, id, 'passport', 'missing', 'astron' from students where full_name = 'Invented Two';

set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000e1')::text, true);

select is((select count(*)::int from students), 1, 'a student sees only their own row');
select is((select full_name from students), 'Invented One', 'and it is their own');
select is((select count(*)::int from documents where doc_type = 'passport'), 1, 'a student sees only their own documents');
select is((select count(*)::int from payments), 1, 'a student sees their own payment');
update payments set status = 'rejected';
select is((select status from payments), 'verified', 'a student cannot change a payment');
select throws_ok($$select move_stage((select id from students), 'file_ready', true)$$, '42501', null, 'a student cannot move their own stage');
select lives_ok($$select student_submit_document((select id from documents where doc_type = 'passport'), (select id::text from students) || '/passport.pdf')$$, 'a student hands in a missing document');
select is((select status from documents where doc_type = 'passport'), 'checking', 'it waits for staff to check');
select throws_ok($$select student_submit_document((select id from documents where doc_type = 'bank_statement'), (select id::text from students) || '/x.pdf')$$, '23514', 'this document is already approved', 'an approved document cannot be replaced');
select is((select count(*)::int from notes), 0, 'a student does not see staff notes');

select * from finish();
rollback;
