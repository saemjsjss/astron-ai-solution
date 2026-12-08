export async function load(c, agencyId, out) {
  const uniNames = [...new Set([...out.students.map((s) => s.chosen_university_name), ...out.applications.map((a) => a.university)].filter(Boolean))];
  const { data: unis, error: ue } = await c.from('universities').upsert(uniNames.map((name) => ({ agency_id: agencyId, name })), { onConflict: 'agency_id,name' }).select();
  if (ue) throw ue;
  const uniId = Object.fromEntries(unis.map((u) => [u.name, u.id]));
  const rows = out.students.map(({ consultant_name, chosen_university_name, ...s }) => ({ ...s, agency_id: agencyId, chosen_university_id: uniId[chosen_university_name] ?? null }));
  const { data: studs, error: se } = await c.from('students').upsert(rows, { onConflict: 'hangeul_student_id' }).select('id, hangeul_student_id');
  if (se) throw se;
  const sid = Object.fromEntries(studs.map((s) => [s.hangeul_student_id, s.id]));
  const ids = Object.values(sid);
  await c.from('applications').delete().in('student_id', ids);
  const apps = out.applications.map((a) => ({ agency_id: agencyId, student_id: sid[a.hangeulId], university_id: uniId[a.university], program: "MASTER'S DEGREE", status: a.status }));
  if (apps.length) { const { error } = await c.from('applications').insert(apps); if (error) throw error; }
  await c.from('flags').delete().in('student_id', ids).is('closed_at', null).eq('note', 'import');
  const flags = out.flags.map((f) => ({ agency_id: agencyId, student_id: sid[f.hangeulId], kind: f.kind, note: 'import' }));
  if (flags.length) { const { error } = await c.from('flags').insert(flags); if (error) throw error; }
  return { students: studs.length, applications: apps.length, flags: flags.length };
}
