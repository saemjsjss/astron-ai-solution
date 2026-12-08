begin;
select plan(13);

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

select * from finish();
rollback;
