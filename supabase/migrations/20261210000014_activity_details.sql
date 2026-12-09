-- Activity log with enough to read: which student, what the row is called, which fields changed
-- (old and new value), and whether a student did it from their portal. Only the owner reads it.
alter table activity_log add column student_id uuid;
alter table activity_log add column subject text;          -- the document label, deadline title, person's name…
alter table activity_log add column changes jsonb;         -- {"field": [old, new]} for updates
alter table activity_log add column actor_student uuid;    -- set when a student made the change in their portal
create index activity_log_recent on activity_log (agency_id, at desc);
create index activity_log_student on activity_log (student_id, at desc);

create or replace function log_activity() returns trigger language plpgsql security definer set search_path = public as $$
declare
  n jsonb := case when tg_op = 'DELETE' then null else to_jsonb(new) end;
  o jsonb := case when tg_op = 'INSERT' then null else to_jsonb(old) end;
  r jsonb := coalesce(n, o);
  diff jsonb;
begin
  if tg_op = 'UPDATE' then
    select jsonb_object_agg(k, jsonb_build_array(o -> k, n -> k)) into diff
    from jsonb_object_keys(n) k
    where k not in ('updated_at', 'created_at') and (o -> k) is distinct from (n -> k);
    if diff is null then return new; end if;   -- nothing that matters changed
  end if;
  insert into activity_log (agency_id, actor, actor_student, table_name, row_id, action, student_id, subject, changes)
  values ((r ->> 'agency_id')::uuid, app_staff_id(), app_student_id(), tg_table_name, (r ->> 'id')::uuid, tg_op,
          case when tg_table_name = 'students' then (r ->> 'id')::uuid else (r ->> 'student_id')::uuid end,
          coalesce(r ->> 'label', r ->> 'title', r ->> 'full_name', r ->> 'to_stage', r ->> 'kind', r ->> 'doc_type'),
          diff);
  return coalesce(new, old);
end $$;

-- Also log consultation requests and staff changes.
create trigger consult_requests_activity after insert or update or delete on consult_requests for each row execute function log_activity();
create trigger staff_activity after insert or update or delete on staff for each row execute function log_activity();

-- Fill student and name for what was logged before, where the row still exists.
update activity_log a set student_id = d.student_id, subject = coalesce(d.label, d.doc_type) from documents d where a.table_name = 'documents' and d.id = a.row_id;
update activity_log a set student_id = s.id, subject = s.full_name from students s where a.table_name = 'students' and s.id = a.row_id;
update activity_log a set student_id = x.student_id, subject = x.to_stage::text from stage_events x where a.table_name = 'stage_events' and x.id = a.row_id;
update activity_log a set student_id = x.student_id, subject = x.kind from payments x where a.table_name = 'payments' and x.id = a.row_id;
update activity_log a set student_id = x.student_id from applications x where a.table_name = 'applications' and x.id = a.row_id;
update activity_log a set student_id = x.student_id from visa_cases x where a.table_name = 'visa_cases' and x.id = a.row_id;
update activity_log a set student_id = x.student_id from flags x where a.table_name = 'flags' and x.id = a.row_id;
