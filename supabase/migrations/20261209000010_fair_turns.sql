-- Turns: the ticked consultant who has been given the fewest new requests for the program goes next;
-- ties go to whoever was given one longest ago. Times are the real clock time of each request.
create or replace function next_consultant(p_agency uuid, p_program text) returns uuid
language sql stable security definer set search_path = public as $$
  with pool as (
    select s.id from staff s join consult_rotation r on r.staff_id = s.id
    where r.agency_id = p_agency and r.program = p_program and s.active
    union all
    select s.id from staff s where s.agency_id = p_agency and s.active and s.role = 'consultant'
      and not exists (select 1 from consult_rotation r join staff s2 on s2.id = r.staff_id and s2.active where r.agency_id = p_agency and r.program = p_program)
  )
  select p.id from pool p
  left join lateral (select count(*) n, max(c.assigned_at) last from consult_requests c
                     where c.consultant_id = p.id and c.program = p_program and c.repeat_of is null) l on true
  order by l.n, l.last nulls first, p.id
  limit 1
$$;
alter table consult_requests alter column assigned_at set default clock_timestamp();
