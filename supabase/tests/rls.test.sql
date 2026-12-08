begin;
select plan(19);

select is((select count(*)::int from pg_tables t where schemaname = 'public' and not exists (select 1 from pg_class c where c.relname = t.tablename and c.relrowsecurity)), 0, 'every public table has RLS on');

-- seed.sql creates: agency A (owner OA, ceo CA, consultants K1, K2), agency B (consultant KB); 3 invented students: S1 (K1), S2 (K2), S3 (agency B, KB)
set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000a1')::text, true); -- K1
select is((select count(*)::int from students), 1, 'consultant K1 sees only own student');
update students set district = 'X' where full_name = 'Invented Two'; -- K1 tries to change K2's student

select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000a0')::text, true); -- owner OA
select is((select count(*)::int from students), 2, 'owner sees all students of own agency, not agency B');
select is((select count(*)::int from students where full_name = 'Invented Two' and district = 'X'), 0, 'K1 could not change K2''s student');

select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000c0')::text, true); -- CEO CA
select is((select count(*)::int from students), 0, 'CEO sees no student rows');
select ok((select count(*) from ceo_totals) >= 1, 'CEO reads totals');

select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000a1')::text, true); -- K1
select throws_ok($$insert into view_log (agency_id, actor, student_id, what) values (gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), 'details')$$, '42501', null, 'view_log only via log_view');
select lives_ok($$select log_view((select id from students where full_name = 'Invented One'), 'details')$$, 'K1 can log a view of own student');
select is((select count(*)::int from view_log), 0, 'K1 cannot read the view log');

select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000d0')::text, true); -- Accounts A
select ok((select count(*) from payments) >= 1, 'accounts reads payments');
select is((select count(*)::int from students), 0, 'accounts cannot read student details such as passport');
select is((select count(*)::int from accounts_students), 2, 'accounts sees name and Student ID of own agency''s students');

select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000a0')::text, true); -- owner OA
select is((select count(*)::int from view_log), 1, 'owner reads the view log');

-- Real-life order (K1 = consultant One)
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000a1')::text, true);
select throws_ok($$insert into students (agency_id, consultant_id, full_name, program, intake, stage) values ('10000000-0000-0000-0000-00000000000a','20000000-0000-0000-0000-0000000000a1','Invented Four','MASTER''S DEGREE','MARCH 2027','documents')$$, '23514', null, 'a new student starts at Lead');
insert into students (agency_id, consultant_id, full_name, program, intake) values ('10000000-0000-0000-0000-00000000000a','20000000-0000-0000-0000-0000000000a1','Invented Five','MASTER''S DEGREE','MARCH 2027');
select throws_ok($$select move_stage((select id from students where full_name = 'Invented Five'), 'enrolled')$$, '23514', 'cannot leave lead: passport not uploaded, payment receipt not uploaded', 'Lead needs passport and payment receipt');
insert into documents (agency_id, student_id, doc_type, status) select agency_id, id, t, 'checking' from students, unnest(array['passport','payment_receipt']) t where full_name = 'Invented Five';
select lives_ok($$select move_stage((select id from students where full_name = 'Invented Five'), 'enrolled')$$, 'with passport and receipt the student is Enrolled');
select throws_ok($$select move_stage((select id from students where full_name = 'Invented Five'), 'file_ready')$$, '23514', null, 'no stage is skipped');
select throws_ok($$select move_stage((select id from students where full_name = 'Invented Five'), 'documents')$$, '23514', 'cannot leave enrolled: payment not verified', 'Enrolled needs a verified payment');
select is((select count(*)::int from stage_events where to_stage = 'enrolled'), 1, 'the move is recorded');

select * from finish();
rollback;
