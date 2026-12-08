create or replace function log_view(p_student uuid, p_what text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from students where id = p_student and agency_id = app_agency()) then raise exception 'not allowed' using errcode = '42501'; end if;
  insert into view_log (agency_id, actor, student_id, what) values (app_agency(), app_staff_id(), p_student, p_what);
end $$;
revoke insert on view_log from authenticated;
grant execute on function log_view(uuid, text) to authenticated;

create or replace function log_activity() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into activity_log (agency_id, actor, table_name, row_id, action)
  values (coalesce(new.agency_id, old.agency_id), app_staff_id(), tg_table_name, coalesce(new.id, old.id), tg_op);
  return coalesce(new, old);
end $$;
do $$ declare t text; begin
  foreach t in array array['students','student_checklist','stage_events','flags','documents','applications','payments','visa_cases','notes'] loop
    execute format('create trigger %1$s_activity after insert or update or delete on %1$I for each row execute function log_activity()', t);
  end loop;
end $$;
