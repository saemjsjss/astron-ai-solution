// Read-only extractor for Hangeul's student list page (students.php?prog=...).
// It only reads text already on the page: it never clicks, submits, or sends anything.
// Layout (2026-12-08): table.stu-tbl; each student is a 9-cell row followed by a 1-cell details row.
// The details row holds a hidden "Full Details" grid (.det-grid inside #fullNNN) of label/span pairs.
(() => {
  const text = (el) => (el ? el.textContent.trim().replace(/\s+/g, ' ') : '');
  const rows = [...document.querySelectorAll('table.stu-tbl tbody > tr')];
  const students = [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (r.children.length !== 9) continue;
    const d = rows[i + 1] && rows[i + 1].children.length === 1 ? rows[i + 1] : null;
    const detail = {};
    const full = d ? d.querySelector('[id^="full"] .det-grid') || d.querySelectorAll('.det-grid')[1] : null;
    if (full) for (const item of full.querySelectorAll('.det-item')) detail[text(item.querySelector('label'))] = text(item.querySelector('span'));
    // Applications are the pills in the list's University cell: "Accepted: <university> · <program>".
    const applications = [...r.querySelectorAll('.c-uni .uni-pill')].map((p) => {
      const m = text(p).match(/^([^:]+):\s*(.+?)\s*·\s*(.+)$/);
      return m ? { status: m[1].trim().toLowerCase(), university: m[2].trim(), program: m[3].trim() } : { status: 'unknown', university: text(p), program: '' };
    });
    const chosenUniversity = text(r.querySelector('.c-uni .stu-uni'));
    const pf = (cls) => text(d && d.querySelector('.pay-facts .pf.' + cls));
    const progress = d ? [...d.querySelectorAll('.pq-list > *')].filter((x) => !x.classList.contains('pq-actions')).map((x) => text(x)).filter(Boolean) : [];
    students.push({
      list: {
        sl: text(r.querySelector('.c-sl')),
        student: text(r.querySelector('.stu-name')),
        studentId: text(r.querySelector('.stu-sid')),
        email: text(r.querySelector('.stu-mail')),
        university: text(r.querySelector('.c-uni')),
        programIntake: text(r.querySelector('.c-prog')),
        docs: text(r.querySelector('.c-docs')),
        payment: text(r.querySelector('.c-pay')),
        stage: text(r.querySelector('.c-stage .stg-l')),
        stageMeta: text(r.querySelector('.c-stage .stu-sub'))
      },
      detail,
      payment: { paid: pf('paid'), method: pf('method'), verified: pf('verified'), by: text(d && d.querySelector('.pf-by')), hasReceipt: !!(d && d.querySelector('.pay-facts .pf.receipt')), hasPassportCopy: !!(d && d.querySelector('.pp-box a[href*="view_doc"]')),
        passportFile: d && d.querySelector('.pp-box a[href*="view_doc"]') ? decodeURIComponent(d.querySelector('.pp-box a[href*="view_doc"]').getAttribute('href').split('f=')[1] || '') : null,
        receiptFile: d && d.querySelector('.pay-facts a.receipt') ? decodeURIComponent((d.querySelector('.pay-facts a.receipt').getAttribute('href') || '').split('f=')[1] || '') : null },
      progress,
      chosenUniversity,
      applications
    });
  }
  return { page: location.pathname + location.search, readAt: new Date().toISOString(), students };
})();
