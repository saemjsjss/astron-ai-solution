create or replace function app_staff() returns staff language sql stable security definer set search_path = public as
$$ select s from staff s where s.user_id = auth.uid() and s.active $$;
create or replace function app_role() returns staff_role language sql stable as $$ select (app_staff()).role $$;
create or replace function app_staff_id() returns uuid language sql stable as $$ select (app_staff()).id $$;
create or replace function app_agency() returns uuid language sql stable as $$ select (app_staff()).agency_id $$;

do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table %I enable row level security', t);
  end loop;
end $$;

create policy staff_read on staff for select to authenticated using (agency_id = app_agency());
create policy agencies_read on agencies for select to authenticated using (id = app_agency());

create policy students_owner on students for all to authenticated
  using (agency_id = app_agency() and app_role() = 'owner') with check (agency_id = app_agency() and app_role() = 'owner');
create policy students_consultant on students for all to authenticated
  using (agency_id = app_agency() and app_role() = 'consultant' and consultant_id = app_staff_id())
  with check (agency_id = app_agency() and app_role() = 'consultant' and consultant_id = app_staff_id());

do $$ declare t text; begin
  foreach t in array array['student_checklist','stage_events','flags','documents','applications','payments','visa_cases','notes'] loop
    execute format($p$create policy %1$s_by_student on %1$I for all to authenticated
      using (exists (select 1 from students s where s.id = student_id))
      with check (exists (select 1 from students s where s.id = student_id))$p$, t);
  end loop;
end $$;
create policy universities_rw on universities for all to authenticated using (agency_id = app_agency()) with check (agency_id = app_agency());
create policy checklist_items_read on stage_checklist_items for select to authenticated using (agency_id = app_agency());
create policy activity_owner on activity_log for select to authenticated using (agency_id = app_agency() and app_role() = 'owner');
create policy view_log_owner on view_log for select to authenticated using (agency_id = app_agency() and app_role() = 'owner');
create policy import_runs_owner on import_runs for select to authenticated using (agency_id = app_agency() and app_role() = 'owner');

create policy payments_accounts on payments for all to authenticated
  using (agency_id = app_agency() and app_role() = 'accounts') with check (agency_id = app_agency() and app_role() = 'accounts');
create view accounts_students with (security_invoker = false) as
  select s.id, s.full_name, s.hangeul_student_id from students s where s.agency_id = app_agency() and app_role() in ('owner','accounts');
grant select on accounts_students to authenticated;

create view ceo_totals with (security_invoker = false) as
  select s.stage, count(*)::int as students from students s
  where s.agency_id = app_agency() and app_role() in ('owner','ceo') group by s.stage;
grant select on ceo_totals to authenticated;
