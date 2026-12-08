-- Keep everything Hangeul has, as Hangeul has it (owner, 2026-12-08).
-- hangeul_record holds the student's Full Details, the export row and the page's progress text, untouched.
alter table students add column hangeul_record jsonb;
alter table students add column english_test_raw text;
alter table students add column passport_expiry date;
alter table students add column passport_status text;
alter table students add column given_name text;
alter table students add column father_occupation text;
alter table students add column bank_solvency text;
alter table students add column preferred_university text;
alter table students add column final_university text;
alter table students add column applied_on text;

alter table applications drop constraint applications_status_check;
alter table applications add constraint applications_status_check check (status in ('pending', 'applied', 'accepted', 'rejected'));

alter table payments add column hangeul_verified_by text;
