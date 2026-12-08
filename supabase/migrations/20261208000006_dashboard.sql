-- What the dashboard needs: the next step for one student, with the proof still missing.
-- security invoker: the caller's access rules apply, so nobody sees a student they cannot see.
create or replace function student_next_step(p_student uuid) returns json
language plpgsql stable security invoker set search_path = public as $$
declare s students;
begin
  select * into s from students where id = p_student;
  if not found then raise exception 'not allowed' using errcode = '42501'; end if;
  return json_build_object(
    'stage', s.stage, 'next', stage_next(s.stage),
    'missing', stage_missing_proof(s.id, s.stage, false),
    'missing_if_confirmed', stage_missing_proof(s.id, s.stage, true));
end $$;
grant execute on function student_next_step(uuid) to authenticated;

-- Staff close their own flags when the problem is fixed.
create or replace function close_flag(p_flag uuid) returns void language plpgsql security invoker set search_path = public as $$
begin
  update flags set closed_at = now() where id = p_flag and closed_at is null;
  if not found then raise exception 'not allowed' using errcode = '42501'; end if;
end $$;
grant execute on function close_flag(uuid) to authenticated;

-- Notes are written in the caller's name.
alter table notes alter column by_staff set default app_staff_id();
