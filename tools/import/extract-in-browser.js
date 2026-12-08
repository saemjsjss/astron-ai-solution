(() => {
  const rows = [...document.querySelectorAll('table tbody tr')];
  const text = (el) => (el ? el.innerText.trim().replace(/\s+/g, ' ') : '');
  const students = [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (r.children.length !== 9) continue;
    const detailRow = rows[i + 1] && rows[i + 1].children.length === 1 ? rows[i + 1] : null;
    const detail = {};
    // Fill detail[label] = value using the label/value layout recorded in Step 1 (read innerText only).
    const uniCell = r.children[3];
    const applications = [...uniCell.innerText.matchAll(/(Applied|Accepted): ([^·\n]+)·/g)].map((m) => ({ status: m[1].toLowerCase(), university: m[2].trim() }));
    students.push({ list: { student: text(r.children[2]), university: text(uniCell), programIntake: text(r.children[4]), docs: text(r.children[5]), payment: text(r.children[6]), stage: text(r.children[7]) }, detail, applications });
  }
  return { page: location.pathname + location.search, readAt: new Date().toISOString(), students };
})();
