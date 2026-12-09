-- Document review: who checked a document and when, and a rejection always says why.
alter table documents add column reviewed_by uuid references staff on delete set null;
alter table documents add column reviewed_at timestamptz;
create index documents_to_check on documents (agency_id, status) where status in ('checking', 'resubmitted', 'waiting_staff');

create or replace function guard_document_review() returns trigger language plpgsql set search_path = public as $$
begin
  if new.status is distinct from old.status then
    if new.status = 'approved' then
      new.reviewed_by := app_staff_id(); new.reviewed_at := now(); new.reason := null;
    elsif new.status = 'rejected' then
      -- Staff must tell the student what to fix (imports keep whatever Hangeul had).
      if app_role() is not null and coalesce(btrim(new.reason), '') = '' then
        raise exception 'Give a reason so the student knows what to fix' using errcode = '23514';
      end if;
      new.reviewed_by := app_staff_id(); new.reviewed_at := now();
    else
      -- Sent again, or a review undone: it waits for a new check.
      new.reviewed_by := null; new.reviewed_at := null;
    end if;
  end if;
  return new;
end $$;
create trigger documents_review before update on documents for each row execute function guard_document_review();
