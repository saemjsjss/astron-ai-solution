begin;
select plan(11);

-- Seed: consultant K1 (…a1) has Invented One; K2 has Invented Two. A student login for Invented One.
insert into stage_checklist_items (agency_id, stage, label, position)
  values ('10000000-0000-0000-0000-00000000000a', 'offer_tuition', 'SWIFT copy received', 4);
insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000e1', 'student1@invented.test');
update students set user_id = '00000000-0000-0000-0000-0000000000e1' where full_name = 'Invented One';
create temp table ids as select (select id from students where full_name = 'Invented One') one, (select id from students where full_name = 'Invented Two') two;
grant select on ids to authenticated;

set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000a1')::text, true);

select lives_ok($$insert into sent_files (agency_id, student_id, kind, storage_path)
  select '10000000-0000-0000-0000-00000000000a', one, 'swift', one::text || '/sent/swift.pdf' from ids$$, 'staff send a SWIFT copy to their student');
select is((select sent_by from sent_files), '20000000-0000-0000-0000-0000000000a1'::uuid, 'it records who sent it');
select is((select done from student_checklist c join stage_checklist_items i on i.id = c.item_id where i.label = 'SWIFT copy received'), true,
  'sending the SWIFT copy ticks "SWIFT copy received"');
select throws_ok($$insert into sent_files (agency_id, student_id, kind, storage_path)
  select '10000000-0000-0000-0000-00000000000a', one, 'coa', two::text || '/sent/coa.pdf' from ids$$, '42501', null,
  'a file in another student''s folder is refused');
select throws_ok($$insert into sent_files (agency_id, student_id, kind, storage_path)
  select '10000000-0000-0000-0000-00000000000a', two, 'coa', two::text || '/sent/coa.pdf' from ids$$, '42501', null,
  'a consultant cannot send to someone else''s student');

select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000e1')::text, true);
select is((select count(*)::int from sent_files), 1, 'the student sees the file sent to them');
select throws_ok($$insert into sent_files (agency_id, student_id, kind, storage_path)
  select '10000000-0000-0000-0000-00000000000a', one, 'other', one::text || '/sent/x.pdf' from ids$$, '42501', null,
  'a student cannot add a sent file');
select student_saw_file((select id from sent_files));
select isnt((select seen_at from sent_files), null, 'opening it marks it seen');
select is(my_consultant(), 'Consultant One', 'the student sees their own consultant''s name');

select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000a2')::text, true);
select is((select count(*)::int from sent_files), 0, 'another consultant does not see it');
select is(my_consultant(), null, 'a staff login gets no consultant name');

select * from finish();
rollback;
