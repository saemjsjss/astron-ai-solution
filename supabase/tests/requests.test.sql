begin;
select plan(11);
-- Seed agency A: owner OA, consultants K1 (…a1) and K2 (…a2), accounts (…d0). Only agency A takes the public form here.
update agencies set public_form = (id = '10000000-0000-0000-0000-00000000000a');

set local role anon;
select is(submit_consultation('Invented Applicant One', 'INV-0000000001', null, 'Dhaka', 'Master''s Degree', 'MARCH 2027', null, null, null), 'ok', 'anyone can send the form');
do $t$ begin perform submit_consultation('Invented Applicant Two', 'INV-0000000002', null, null, 'Master''s Degree', null, null, null, null); end $t$;
do $t$ begin perform submit_consultation('Invented Applicant Three', 'INV-0000000003', null, null, 'Master''s Degree', null, null, null, null); end $t$;
do $t$ begin perform submit_consultation('Invented Applicant Four', 'INV-0000000004', null, null, 'Master''s Degree', null, null, null, null); end $t$;
select is((select count(*)::int from consult_requests), 0, 'the public cannot read any request');
do $t$ begin perform submit_consultation('Invented Applicant Two', 'INV-0000000002', null, null, 'Master''s Degree', null, null, null, 'again'); end $t$;
reset role;

select is((select count(distinct consultant_id)::int from consult_requests where repeat_of is null and full_name like 'Invented Applicant%'), 2, 'new requests are shared between both consultants');
select is((select count(*)::int from consult_requests where repeat_of is null and full_name like 'Invented Applicant%' group by consultant_id order by 1 limit 1), 2, 'in turn: two each');
select is((select consultant_id from consult_requests where message = 'again'), (select consultant_id from consult_requests where full_name = 'Invented Applicant Two' and repeat_of is null), 'the same person within 90 days stays with the same consultant');

insert into consult_rotation (agency_id, program, staff_id) values ('10000000-0000-0000-0000-00000000000a', 'KLP', '20000000-0000-0000-0000-0000000000a2');
set local role anon;
do $t$ begin perform submit_consultation('Invented KLP One', 'INV-0000000011', null, null, 'KLP', null, null, null, null); end $t$;
do $t$ begin perform submit_consultation('Invented KLP Two', 'INV-0000000012', null, null, 'KLP', null, null, null, null); end $t$;
reset role;
select is((select count(*)::int from consult_requests where program = 'KLP' and consultant_id = '20000000-0000-0000-0000-0000000000a2'), 2, 'only the ticked consultant gets that program');

set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000a1')::text, true); -- K1
select ok((select bool_and(consultant_id = '20000000-0000-0000-0000-0000000000a1') from consult_requests), 'a consultant sees only their own requests');
select throws_ok($$update consult_requests set consultant_id = '20000000-0000-0000-0000-0000000000a2' where full_name = 'Invented Applicant One' or full_name = 'Invented Applicant Three'$$, '42501', null, 'a consultant cannot hand a request to someone else');
do $t$ begin perform open_file_from_request((select id from consult_requests where repeat_of is null order by created_at limit 1)); end $t$;
select is((select s.stage::text from consult_requests r join students s on s.id = r.student_id where r.status = 'file_opened' limit 1), 'lead', 'opening a file from a request starts the student at Lead');
select is((select count(*)::int from accounts_payments), 0, 'a consultant does not see the payments list');

select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-0000000000d0')::text, true); -- accounts
select ok((select count(*) from accounts_payments) >= 1, 'accounts sees the payments list');

select * from finish();
rollback;
