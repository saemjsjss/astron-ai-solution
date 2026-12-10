-- A signed-in student may see the name of their own consultant (and nothing else about staff).
create or replace function public.my_consultant()
returns text language sql stable security definer set search_path = public as $$
  select st.full_name from students s join staff st on st.id = s.consultant_id
  where s.id = app_student_id() and st.active
$$;
revoke all on function public.my_consultant() from public, anon;
grant execute on function public.my_consultant() to authenticated;
