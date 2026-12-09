-- Document rules staff cannot get around from any screen:
--   1. a document is approved only when its file is in ASTRON;
--   2. a document type is on a student's list once (except "other");
--   3. a fixed list of key documents is required for every student, and a student leaves
--      Documents only when each of them is approved with a file. No "person confirms" bypass.
-- The import (service role, no staff) is not checked by 1 and 2: it copies Hangeul as it is.

create or replace function core_doc_types() returns text[] language sql immutable as $$
  select array['passport', 'picture', 'academic_cert', 'birth_cert', 'student_nid', 'family_cert',
               'bank_statement', 'personal_statement', 'recommendation']
$$;

create or replace function guard_document_rules() returns trigger language plpgsql as $$
begin
  if app_role() is null then return new; end if;
  if new.status = 'approved' and new.storage_path is null
     and (tg_op = 'INSERT' or old.status is distinct from 'approved' or old.storage_path is not null) then
    raise exception 'Upload the file first, then approve it' using errcode = '23514';
  end if;
  if tg_op = 'INSERT' and new.doc_type <> 'other' and exists (
       select 1 from documents where student_id = new.student_id and doc_type = new.doc_type) then
    raise exception '% is already on this student''s list', initcap(replace(new.doc_type, '_', ' ')) using errcode = '23505';
  end if;
  if tg_op = 'INSERT' and new.doc_type = any (core_doc_types()) then new.required := true; end if;
  return new;
end $$;

create trigger documents_rules before insert or update on documents
  for each row execute function guard_document_rules();

-- Mark the key documents required on every student's existing list.
update documents set required = true where doc_type = any (core_doc_types()) and not required;

-- Leaving Documents: each key document approved with its file; plus any other document a person
-- marked required. Everything else in the stage rules is unchanged.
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
      m := m || coalesce((
        select array_agg(replace(t, '_', ' ') || ' not approved' order by o)
        from unnest(core_doc_types()) with ordinality as c(t, o)
        where not exists (select 1 from documents where student_id = p_student and doc_type = t
                          and status = 'approved' and storage_path is not null)), '{}');
      m := m || coalesce((
        select array_agg(distinct replace(doc_type, '_', ' ') || ' not approved') from documents
        where student_id = p_student and required and not (doc_type = any (core_doc_types()))
          and not (status = 'approved' and storage_path is not null)), '{}');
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
