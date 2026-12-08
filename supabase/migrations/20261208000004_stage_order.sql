-- Real-life order: a student starts at Lead, moves one stage at a time, and only when the
-- current stage's proof is there. No stage is ever skipped. Mirrors shared/stages.js missingProof.
-- The import (service role) keeps the stage exactly as Hangeul has it; mismatches are flagged instead.

alter table payments add column verified_by_staff uuid references staff;

create or replace function stage_next(s stage_key) returns stage_key language sql immutable as $$
  select case s
    when 'lead' then 'enrolled' when 'enrolled' then 'documents' when 'documents' then 'file_ready'
    when 'file_ready' then 'applied' when 'applied' then 'offer_tuition' when 'offer_tuition' then 'vin'
    when 'vin' then 'visa_filed' when 'visa_filed' then 'visa_decided' when 'visa_decided' then 'departure'
    when 'departure' then 'completed' else null end::stage_key
$$;

create or replace function stage_checklist_done(p_student uuid, p_stage stage_key) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from stage_checklist_items i join students s on s.agency_id = i.agency_id
                 where s.id = p_student and i.stage = p_stage)
     and not exists (select 1 from stage_checklist_items i join students s on s.agency_id = i.agency_id
                     left join student_checklist c on c.item_id = i.id and c.student_id = s.id
                     where s.id = p_student and i.stage = p_stage and coalesce(c.done, false) = false)
$$;

-- p_confirmed: a person confirms the file (Documents with no required list set yet, and File ready)
create or replace function stage_missing_proof(p_student uuid, p_stage stage_key, p_confirmed boolean default false)
returns text[] language plpgsql stable security definer set search_path = public as $$
declare m text[] := '{}';
begin
  case p_stage
    when 'lead' then
      if not exists (select 1 from documents where student_id = p_student and doc_type = 'passport' and status <> 'missing') then m := array_append(m, 'passport not uploaded'); end if;
      if not exists (select 1 from documents where student_id = p_student and doc_type = 'payment_receipt' and status <> 'missing') then m := array_append(m, 'payment receipt not uploaded'); end if;
    when 'enrolled' then
      if not exists (select 1 from payments where student_id = p_student and status = 'verified') then m := array_append(m, 'payment not verified'); end if;
    when 'documents' then
      if not exists (select 1 from documents where student_id = p_student and required) and not p_confirmed then
        m := array_append(m, 'required document list not set; a person must confirm the file'); end if;
      m := m || coalesce((select array_agg(doc_type || ' not approved') from documents where student_id = p_student and required and status <> 'approved'), '{}');
    when 'file_ready' then
      if not p_confirmed then m := array_append(m, 'a person must confirm the complete file'); end if;
    when 'applied' then
      if not exists (select 1 from applications where student_id = p_student and status = 'accepted') then m := array_append(m, 'no accepted application'); end if;
    when 'offer_tuition', 'departure' then
      if not stage_checklist_done(p_student, p_stage) then m := array_append(m, 'checklist not complete'); end if;
    when 'vin' then
      if not exists (select 1 from visa_cases where student_id = p_student and vin_status = 'Issued') then m := array_append(m, 'VIN not issued'); end if;
    when 'visa_filed' then
      if not exists (select 1 from visa_cases where student_id = p_student and embassy_date is not null) then m := array_append(m, 'submission date not recorded'); end if;
    when 'visa_decided' then
      if not exists (select 1 from visa_cases where student_id = p_student and result = 'granted') then m := array_append(m, 'visa not granted'); end if;
    else m := array_append(m, 'no stage after ' || p_stage);
  end case;
  return m;
end $$;

create or replace function enforce_stage_order() returns trigger language plpgsql as $$
declare missing text[];
begin
  if coalesce(auth.role(), '') = 'service_role' or current_user in ('postgres', 'supabase_admin') then return new; end if;
  if tg_op = 'INSERT' then
    if new.stage <> 'lead' then raise exception 'a new student starts at Lead' using errcode = '23514'; end if;
    return new;
  end if;
  if new.stage = old.stage then return new; end if;
  if new.stage <> stage_next(old.stage) then
    raise exception 'only the next stage (%) is allowed; no stage is skipped', stage_next(old.stage) using errcode = '23514';
  end if;
  missing := stage_missing_proof(old.id, old.stage, coalesce(current_setting('astron.confirmed', true), '') = 'yes');
  if array_length(missing, 1) > 0 then
    raise exception 'cannot leave %: %', old.stage, array_to_string(missing, ', ') using errcode = '23514';
  end if;
  insert into stage_events (agency_id, student_id, from_stage, to_stage, by_staff)
  values (old.agency_id, old.id, old.stage, new.stage, app_staff_id());
  return new;
end $$;

create trigger students_stage_order before insert or update of stage on students
  for each row execute function enforce_stage_order();

-- Staff move a student with this; confirmed = true when a person confirms the file.
create or replace function move_stage(p_student uuid, p_to stage_key, p_confirmed boolean default false)
returns void language plpgsql as $$
begin
  perform set_config('astron.confirmed', case when p_confirmed then 'yes' else '' end, true);
  update students set stage = p_to where id = p_student;
  if not found then raise exception 'not allowed' using errcode = '42501'; end if;
end $$;
grant execute on function move_stage(uuid, stage_key, boolean) to authenticated;
