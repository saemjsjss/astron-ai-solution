begin;
select plan(8);

-- Seed: agency A consultants K1 (…a1, has Invented One) and K2 (…a2, has Invented Two); accounts (…d0).
insert into documents (agency_id, student_id, doc_type, label, status, storage_path) values
 ('10000000-0000-0000-0000-00000000000a', (select id from students where full_name = 'Invented One'), 'transcript', 'Transcript', 'resubmitted', 'x/one-transcript.pdf'),
 ('10000000-0000-0000-0000-00000000000a', (select id from students where full_name = 'Invented One'), 'cv', 'CV', 'checking', 'x/one-cv.pdf'),
 ('10000000-0000-0000-0000-00000000000a', (select id from students where full_name = 'Invented Two'), 'cv', 'CV of Two', 'checking', 'x/two-cv.pdf');
insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000e3', 'student-review@invented.test');
update students set user_id = '00000000-0000-0000-0000-0000000000e3' where full_name = 'Invented One';

set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000a1')::text, true);

update documents set status = 'approved' where label = 'Transcript';
select is((select reviewed_by from documents where label = 'Transcript'), '20000000-0000-0000-0000-0000000000a1'::uuid, 'approving records who checked it');
select throws_ok($$update documents set status = 'rejected' where label = 'CV'$$, '23514', 'Give a reason so the student knows what to fix', 'a rejection needs a reason');
select lives_ok($$update documents set status = 'rejected', reason = 'Unreadable scan' where label = 'CV'$$, 'a rejection with a reason works');
update documents set status = 'checking' where label = 'Transcript';
select is((select reviewed_by from documents where label = 'Transcript'), null, 'undoing a review clears who checked it');
update documents set status = 'approved' where label = 'CV of Two';
select is((select status from documents where label = 'CV of Two'), null, 'a consultant cannot see or check another consultant''s student');

select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000d0')::text, true);
select is((select count(*)::int from documents), 0, 'accounts see no documents');

-- The student sends the rejected CV again: it waits for a new check, with the old reason kept.
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000e3')::text, true);
select student_submit_document((select id from documents where label = 'CV'), (select id::text from students) || '/cv2.pdf');
reset role;
select is((select status || '|' || coalesce(previous_reason, '') from documents where label = 'CV'), 'resubmitted|Unreadable scan', 'sent again: resubmitted, old reason kept');
select is((select reviewed_by from documents where label = 'CV'), null, 'and no longer counts as checked');

select * from finish();
rollback;
