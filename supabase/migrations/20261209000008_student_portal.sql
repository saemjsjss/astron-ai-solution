-- Student portal: a student signs in and sees only their own file. They can upload a document's file;
-- they cannot change their stage, payments, applications or anything else.

alter table students add column user_id uuid unique references auth.users;

-- Who is calling, if it is a student.
create or replace function app_student_id() returns uuid language sql stable security definer set search_path = public as
$$ select id from students where user_id = auth.uid() $$;

-- A student reads their own row only.
create policy students_self_read on students for select to authenticated using (user_id = auth.uid());

-- Staff keep full access through their own policies; students only read their own documents, applications,
-- payments, visa and stage history. Writes stay with staff.
do $$ declare t text; begin
  foreach t in array array['student_checklist','stage_events','flags','documents','applications','payments','visa_cases','notes'] loop
    execute format('drop policy if exists %1$s_by_student on %1$I', t);
    execute format($p$create policy %1$s_staff on %1$I for all to authenticated
      using (app_role() is not null and exists (select 1 from students s where s.id = student_id))
      with check (app_role() is not null and exists (select 1 from students s where s.id = student_id))$p$, t);
  end loop;
  foreach t in array array['documents','applications','payments','visa_cases','stage_events'] loop
    execute format($p$create policy %1$s_self_read on %1$I for select to authenticated
      using (student_id = app_student_id())$p$, t);
  end loop;
end $$;
create policy universities_self_read on universities for select to authenticated
  using (exists (select 1 from students s where s.user_id = auth.uid() and s.agency_id = universities.agency_id));
create policy agencies_self_read on agencies for select to authenticated
  using (exists (select 1 from students s where s.user_id = auth.uid() and s.agency_id = agencies.id));

-- Files: a student may add files only under their own folder (the existing rule already checks the folder
-- belongs to a student the caller can see; for a student that is only themselves).

-- A student hands in a document: the file is already uploaded to <their id>/...; this records it.
-- Only their own document, only one that is not approved yet. Staff then check it.
create or replace function student_submit_document(p_doc uuid, p_path text) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := app_student_id(); d documents;
begin
  if me is null then raise exception 'not allowed' using errcode = '42501'; end if;
  select * into d from documents where id = p_doc and student_id = me;
  if not found then raise exception 'not allowed' using errcode = '42501'; end if;
  if d.status = 'approved' then raise exception 'this document is already approved' using errcode = '23514'; end if;
  if split_part(p_path, '/', 1) <> me::text then raise exception 'not allowed' using errcode = '42501'; end if;
  update documents set storage_path = p_path,
    status = case when d.status = 'rejected' then 'resubmitted' else 'checking' end,
    previous_reason = case when d.status = 'rejected' then d.reason else d.previous_reason end,
    reason = null,
    uploaded_at = to_char(now() at time zone 'Asia/Dhaka', 'DD Mon YYYY, HH24:MI')
  where id = p_doc;
end $$;
grant execute on function student_submit_document(uuid, text) to authenticated;
