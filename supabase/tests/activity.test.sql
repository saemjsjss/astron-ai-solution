begin;
select plan(7);

insert into documents (id, agency_id, student_id, doc_type, label, status, storage_path) values
 ('40000000-0000-0000-0000-0000000000f1', '10000000-0000-0000-0000-00000000000a', (select id from students where full_name = 'Invented One'), 'cv', 'CV', 'checking', 'x/one-cv.pdf');
insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000e4', 'student-activity@invented.test');
update students set user_id = '00000000-0000-0000-0000-0000000000e4' where full_name = 'Invented One';

set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000a1')::text, true);
update documents set status = 'rejected', reason = 'Blurry' where id = '40000000-0000-0000-0000-0000000000f1';
select is((select count(*)::int from activity_log), 0, 'a consultant cannot read the activity log');

select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000e4')::text, true);
select student_submit_document('40000000-0000-0000-0000-0000000000f1', (select id::text from students) || '/cv2.pdf');

select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000a0')::text, true);
select is((select actor from activity_log where row_id = '40000000-0000-0000-0000-0000000000f1' and changes -> 'status' ->> 1 = 'rejected'), '20000000-0000-0000-0000-0000000000a1'::uuid, 'the owner sees who rejected it');
select is((select changes -> 'reason' ->> 1 from activity_log where row_id = '40000000-0000-0000-0000-0000000000f1' and changes -> 'status' ->> 1 = 'rejected'), 'Blurry', 'and the reason given');
select is((select subject from activity_log where row_id = '40000000-0000-0000-0000-0000000000f1' and action = 'UPDATE' limit 1), 'CV', 'it names the document');
select is((select student_id from activity_log where row_id = '40000000-0000-0000-0000-0000000000f1' limit 1), (select id from students where full_name = 'Invented One'), 'and the student');
select isnt((select actor_student from activity_log where row_id = '40000000-0000-0000-0000-0000000000f1' and changes -> 'status' ->> 1 = 'resubmitted'), null, 'a student upload is marked as done by the student');
select ok(not exists (select 1 from activity_log where changes ? 'updated_at'), 'timestamps alone are not logged as changes');

select * from finish();
rollback;
