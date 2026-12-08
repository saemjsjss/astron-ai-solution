create type staff_role as enum ('owner', 'ceo', 'consultant', 'accounts');
create type stage_key as enum ('lead','enrolled','documents','file_ready','applied','offer_tuition','vin','visa_filed','visa_decided','departure','completed');

create table agencies (id uuid primary key default gen_random_uuid(), name text not null, created_at timestamptz default now(), updated_at timestamptz default now());

create table staff (
  id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid,
  user_id uuid unique references auth.users, full_name text not null, role staff_role not null, active boolean not null default true,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table universities (
  id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid,
  name text not null, aliases text[] not null default '{}', created_at timestamptz default now(), updated_at timestamptz default now(),
  unique (agency_id, name)
);

create table students (
  id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid,
  hangeul_student_id text unique, consultant_id uuid references staff,
  full_name text not null, surname text, date_of_birth date, gender text, mobile text, email text, guardian_whatsapp text,
  district text, address text, father_name text, mother_name text, passport_number text,
  ssc_year int, ssc_gpa numeric(3,2), ssc_group text, ssc_school text,
  hsc_year int, hsc_gpa numeric(3,2), hsc_group text, hsc_college text,
  study_status text, bachelor_university text, bachelor_subject text, bachelor_degree text, bachelor_cgpa numeric(4,2),
  program text not null, intake text not null, chosen_university_id uuid references universities, field text,
  korean_level text, english_test_type text check (english_test_type in ('IELTS','TOEFL','TOPIK','CEFR','MOI','NONE')), english_test_score text,
  applied_korea_before text, visa_rejection_history text, sponsor_relation text, sponsor_occupation text, source text,
  stage stage_key not null default 'lead',
  created_at timestamptz default now(), updated_at timestamptz default now()
);
create index on students (agency_id); create index on students (consultant_id); create index on students (stage);

create table stage_checklist_items (id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid, stage stage_key not null, label text not null, position int not null, created_at timestamptz default now(), updated_at timestamptz default now());
create table student_checklist (id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid, student_id uuid not null references students on delete cascade, item_id uuid not null references stage_checklist_items, done boolean not null default false, done_by uuid references staff, done_at timestamptz, proof_url text, created_at timestamptz default now(), updated_at timestamptz default now(), unique (student_id, item_id));
create table stage_events (id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid, student_id uuid not null references students on delete cascade, from_stage stage_key, to_stage stage_key not null, by_staff uuid references staff, reason text, skipped boolean not null default false, proof_missing boolean not null default false, created_at timestamptz default now(), updated_at timestamptz default now());
create table flags (id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid, student_id uuid not null references students on delete cascade, kind text not null check (kind in ('needs_action','waiting_on_student','stage_skipped','payment_rejected','moved_intake','withdrawn')), note text, opened_by uuid references staff, closed_at timestamptz, created_at timestamptz default now(), updated_at timestamptz default now());
create table documents (id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid, student_id uuid not null references students on delete cascade, doc_type text not null, required boolean not null default false, status text not null check (status in ('missing','checking','failed','waiting_staff','approved','rejected','resubmitted')), reason text, portal_url text, created_at timestamptz default now(), updated_at timestamptz default now());
create table applications (id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid, student_id uuid not null references students on delete cascade, university_id uuid not null references universities, program text not null, status text not null check (status in ('applied','accepted','rejected')), created_at timestamptz default now(), updated_at timestamptz default now());
create table payments (id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid, student_id uuid not null references students on delete cascade, kind text not null, amount numeric(12,2), method text, status text not null check (status in ('pending','verified','rejected')), verified_by text, verified_at date, created_at timestamptz default now(), updated_at timestamptz default now());
create table visa_cases (id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid, student_id uuid not null unique references students on delete cascade, vin_status text, embassy_date date, result text check (result in ('pending','granted','refused')), created_at timestamptz default now(), updated_at timestamptz default now());
create table notes (id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid, student_id uuid not null references students on delete cascade, by_staff uuid references staff, body text not null, created_at timestamptz default now(), updated_at timestamptz default now());
create table activity_log (id uuid primary key default gen_random_uuid(), agency_id uuid not null, branch_id uuid, actor uuid, table_name text not null, row_id uuid, action text not null, at timestamptz not null default now(), created_at timestamptz default now(), updated_at timestamptz default now());
create table view_log (id uuid primary key default gen_random_uuid(), agency_id uuid not null, branch_id uuid, actor uuid not null, student_id uuid not null, what text not null check (what in ('details','passport')), at timestamptz not null default now(), created_at timestamptz default now(), updated_at timestamptz default now());
create table import_runs (id uuid primary key default gen_random_uuid(), agency_id uuid not null references agencies, branch_id uuid, source text not null, counts jsonb not null, checks_passed boolean not null, created_at timestamptz default now(), updated_at timestamptz default now());
