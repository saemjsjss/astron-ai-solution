// Seen on 2026-12-08; Step 1 corrects this list to the live page before commit.
export const EXPECTED_LABELS = ['DOB', 'Gender', 'Mobile', 'District', 'Address', 'Father', 'Mother', 'SSC', 'HSC', 'College', 'Passport', 'Surname', 'Email', 'Guardian WhatsApp', 'SSC Year', 'SSC GPA', 'SSC Group', 'SSC School', 'HSC Year', 'HSC GPA', 'HSC Group', 'HSC College', 'University', 'Subject', 'Degree', 'CGPA', 'Program', 'Intake', 'Field', 'IELTS/TOEFL', 'Applied to Korea Before', 'Visa Rejection History', 'Sponsor', 'Consultant'];
export function checkLabels(found) {
  const f = new Set(found);
  const e = new Set(EXPECTED_LABELS);
  return { missing: EXPECTED_LABELS.filter((l) => !f.has(l)), extra: found.filter((l) => !e.has(l)) };
}
