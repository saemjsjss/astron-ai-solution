-- Each document as Hangeul's portal has it, and its file in ASTRON's own private storage.
alter table documents add column label text;
alter table documents add column uploaded_at text;
alter table documents add column hangeul_file text;     -- the file's name on Hangeul's portal
alter table documents add column storage_path text;     -- <student id>/<file name> in the student-files bucket
alter table documents add column previous_reason text;  -- why it was rejected before it was re-uploaded
alter table documents add column source text not null default 'astron' check (source in ('astron', 'hangeul'));

-- Private bucket: files open only through a short-lived link, and only for staff who can see that student.
insert into storage.buckets (id, name, public) values ('student-files', 'student-files', false)
  on conflict (id) do nothing;

create policy student_files_read on storage.objects for select to authenticated
  using (bucket_id = 'student-files' and exists (select 1 from public.students s where s.id::text = split_part(name, '/', 1)));
create policy student_files_add on storage.objects for insert to authenticated
  with check (bucket_id = 'student-files' and exists (select 1 from public.students s where s.id::text = split_part(name, '/', 1)));
