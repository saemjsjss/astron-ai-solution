// verifiers: "NAME:10,NAME2" = NAME verified the first 10 payments in the portal's list order, NAME2 the rest.
export function parseVerifiers(spec) {
  const parts = String(spec || '').split(',').map((x) => x.trim()).filter(Boolean);
  return parts.map((p, i) => { const [name, n] = p.split(':'); return { name: name.trim(), upTo: n ? Number(n) : (i === parts.length - 1 ? Infinity : NaN) }; });
}

export function verifierFor(order, verifiers) {
  let start = 0;
  for (const v of verifiers) { const end = v.upTo === Infinity ? Infinity : start + v.upTo; if (order > start && order <= end) return v.name; start = end; }
  return null;
}

async function ensureStaff(c, agencyId, names, role = 'accounts') {
  const ids = {};
  for (const name of names) {
    const { data: found } = await c.from('staff').select('id').eq('agency_id', agencyId).eq('full_name', name).maybeSingle();
    if (found) { ids[name] = found.id; continue; }
    const { data, error } = await c.from('staff').insert({ agency_id: agencyId, full_name: name, role }).select('id').single();
    if (error) throw error; ids[name] = data.id;
  }
  return ids;
}

export async function load(c, agencyId, out, { verifiers = [] } = {}) {
  const uniNames = [...new Set([...out.students.map((s) => s.chosen_university_name), ...out.applications.map((a) => a.university)].filter(Boolean))];
  const { data: unis, error: ue } = await c.from('universities').upsert(uniNames.map((name) => ({ agency_id: agencyId, name })), { onConflict: 'agency_id,name' }).select();
  if (ue) throw ue;
  const uniId = Object.fromEntries(unis.map((u) => [u.name, u.id]));
  const consultantIds = await ensureStaff(c, agencyId, [...new Set(out.students.map((s) => s.consultant_name).filter(Boolean))], 'consultant');
  const rows = out.students.map(({ consultant_name, chosen_university_name, hangeul_stage, ...s }) => ({ ...s, agency_id: agencyId, chosen_university_id: uniId[chosen_university_name] ?? null, consultant_id: consultantIds[consultant_name] ?? null }));
  const { data: studs, error: se } = await c.from('students').upsert(rows, { onConflict: 'hangeul_student_id' }).select('id, hangeul_student_id');
  if (se) throw se;
  const sid = Object.fromEntries(studs.map((s) => [s.hangeul_student_id, s.id]));
  const ids = Object.values(sid);
  await c.from('applications').delete().in('student_id', ids);
  const apps = out.applications.map((a) => ({ agency_id: agencyId, student_id: sid[a.hangeulId], university_id: uniId[a.university], program: a.program || "MASTER'S DEGREE", status: a.status }));
  if (apps.length) { const { error } = await c.from('applications').insert(apps); if (error) throw error; }
  await c.from('flags').delete().in('student_id', ids).is('closed_at', null).like('note', 'import%');
  const flags = out.flags.map((f) => ({ agency_id: agencyId, student_id: sid[f.hangeulId], kind: f.kind, note: f.note || 'import' }));
  if (flags.length) { const { error } = await c.from('flags').insert(flags); if (error) throw error; }
  const staffIds = await ensureStaff(c, agencyId, verifiers.map((v) => v.name));
  await c.from('payments').delete().in('student_id', ids).eq('kind', 'import');
  const pays = (out.payments || []).map((p) => {
    const who = p.status === 'verified' ? verifierFor(p.listOrder, verifiers) : null;
    return { agency_id: agencyId, student_id: sid[p.hangeulId], kind: 'import', status: p.status, amount: p.amount ?? null, method: p.method ?? null,
      hangeul_verified_by: p.hangeulVerifiedBy ?? null, verified_by: who, verified_by_staff: who ? staffIds[who] : null };
  });
  if (pays.length) { const { error } = await c.from('payments').insert(pays); if (error) throw error; }
  await c.from('documents').delete().in('student_id', ids).eq('source', 'hangeul');
  const docs = (out.documents || []).map((d) => ({ agency_id: agencyId, student_id: sid[d.hangeulId], doc_type: d.doc_type, label: d.label ?? null, status: d.status,
    reason: d.reason ?? null, previous_reason: d.previous_reason ?? null, uploaded_at: d.uploaded_at ?? null, hangeul_file: d.hangeul_file ?? null, source: 'hangeul' }));
  if (docs.length) { const { error } = await c.from('documents').insert(docs); if (error) throw error; }
  // ASTRON lists key documents as "not sent yet" before Hangeul has them. Once Hangeul has that document, drop
  // the empty ASTRON row so the student is not asked twice (rows a student or staff already used stay).
  for (const d of docs) {
    const { error } = await c.from('documents').delete().eq('student_id', d.student_id).eq('doc_type', d.doc_type)
      .eq('source', 'astron').eq('status', 'missing').is('storage_path', null);
    if (error) throw error;
  }
  const visa = (out.visa || []).map((x) => ({ agency_id: agencyId, student_id: sid[x.hangeulId], vin_status: x.vin_status, result: x.result }));
  if (visa.length) { const { error } = await c.from('visa_cases').upsert(visa, { onConflict: 'student_id' }); if (error) throw error; }
  await c.from('stage_events').delete().in('student_id', ids).eq('reason', 'import');
  // History from Lead up to the imported stage, one step per stage, a second apart so the order is kept.
  const t0 = Date.now() - 60_000;
  const evs = (out.history || []).flatMap((h) => h.path.map((st, i) => ({ agency_id: agencyId, student_id: sid[h.hangeulId], from_stage: i ? h.path[i - 1] : null, to_stage: st, reason: 'import', created_at: new Date(t0 + i * 1000).toISOString() })));
  if (evs.length) { const { error } = await c.from('stage_events').insert(evs); if (error) throw error; }
  return { students: studs.length, applications: apps.length, flags: flags.length, payments: pays.length, documents: docs.length, visa: visa.length };
}
