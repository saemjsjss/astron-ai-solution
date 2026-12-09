begin;
select plan(12);

-- Seed: agency A owner (…a0), consultants K1 (…a1, has Invented One) and K2 (…a2, has Invented Two), accounts (…d0); agency B consultant (…b1).
insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000e2', 'student-cal@invented.test');
update students set user_id = '00000000-0000-0000-0000-0000000000e2' where full_name = 'Invented One';
insert into universities (id, agency_id, name) values ('30000000-0000-0000-0000-0000000000c1', '10000000-0000-0000-0000-00000000000a', 'Invented University');
insert into deadlines (agency_id, student_id, kind, title, due_on, assigned_to, show_student) values
 ('10000000-0000-0000-0000-00000000000a', (select id from students where full_name = 'Invented One'), 'document', 'Bank certificate for One', current_date + 3, '20000000-0000-0000-0000-0000000000a1', true),
 ('10000000-0000-0000-0000-00000000000a', (select id from students where full_name = 'Invented One'), 'reminder', 'Staff-only note for One', current_date + 3, '20000000-0000-0000-0000-0000000000a1', false),
 ('10000000-0000-0000-0000-00000000000a', (select id from students where full_name = 'Invented Two'), 'interview', 'Interview for Two', current_date + 1, '20000000-0000-0000-0000-0000000000a2', false),
 ('10000000-0000-0000-0000-00000000000a', null, 'reminder', 'Office task for K1', current_date, '20000000-0000-0000-0000-0000000000a1', false),
 ('10000000-0000-0000-0000-00000000000b', (select id from students where full_name = 'Invented Three'), 'visa', 'Agency B visa', current_date, '20000000-0000-0000-0000-0000000000b1', false);
insert into admission_windows (agency_id, university_id, intake, opens_on, closes_on) values
 ('10000000-0000-0000-0000-00000000000a', '30000000-0000-0000-0000-0000000000c1', 'MARCH 2027', current_date - 10, current_date + 20);

set local role authenticated;

-- K1
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000a1')::text, true);
select is((select count(*)::int from deadlines), 3, 'a consultant sees deadlines for their own students and those given to them');
select is((select count(*)::int from deadlines where title like '%Two%' or title like 'Agency B%'), 0, 'not another consultant''s or another agency''s');
select lives_ok($$insert into deadlines (agency_id, student_id, title, due_on, assigned_to) values ('10000000-0000-0000-0000-00000000000a', (select id from students where full_name = 'Invented One'), 'Call One', current_date + 2, '20000000-0000-0000-0000-0000000000a1')$$, 'a consultant adds one for their own student');
select throws_ok($$insert into deadlines (agency_id, title, due_on, assigned_to) values ('10000000-0000-0000-0000-00000000000a', 'For K2', current_date, '20000000-0000-0000-0000-0000000000a2')$$, '42501', null, 'but cannot give one to someone else');
update deadlines set done_at = now() where title = 'Office task for K1';
select is((select done_by from deadlines where title = 'Office task for K1'), '20000000-0000-0000-0000-0000000000a1'::uuid, 'ticking it done records who did it');
select throws_ok($$update deadlines set assigned_to = '20000000-0000-0000-0000-0000000000a2' where title = 'Call One'$$, '42501', null, 'a consultant cannot hand it to someone else');
select is((select count(*)::int from admission_windows), 1, 'consultants see admission windows');
select throws_ok($$insert into admission_windows (agency_id, university_id, intake, opens_on, closes_on) values ('10000000-0000-0000-0000-00000000000a', '30000000-0000-0000-0000-0000000000c1', 'SEPT 2027', current_date, current_date + 5)$$, '42501', null, 'only the owner adds admission windows');

-- Accounts
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000d0')::text, true);
select is((select count(*)::int from deadlines), 0, 'accounts see no deadlines');

-- Owner
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000a0')::text, true);
select is((select count(*)::int from deadlines), 5, 'the owner sees every deadline in the agency, and none from another');
select lives_ok($$update deadlines set assigned_to = '20000000-0000-0000-0000-0000000000a2' where title = 'Call One'$$, 'the owner can hand a deadline to someone else');

-- The student
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000e2')::text, true);
select results_eq($$select title from deadlines$$, $$values ('Bank certificate for One')$$, 'a student sees only their own deadlines that staff chose to show');

select * from finish();
rollback;
