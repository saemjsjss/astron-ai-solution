// The "Full Details" fields of each student on Hangeul's Master's list page, in page order.
// Read from the live page on 2026-12-08 (field names only). The import stops if one is missing or a new one appears.
export const EXPECTED_LABELS = [
  'Surname', 'Given Name', 'Full Name', 'DOB', 'Gender', 'Mobile', 'Email', 'Guardian WhatsApp', 'District', 'Address',
  'Father', 'Father Occupation', 'Mother', 'Study Status',
  'SSC Year', 'SSC GPA', 'SSC Group', 'SSC School', 'HSC Year', 'HSC GPA', 'HSC Group', 'HSC College',
  'University', 'Subject', 'Degree', 'CGPA',
  'Program', 'Preferred University', 'Final University', 'Intake', 'Field', 'Korean Level', 'IELTS/TOEFL',
  'Passport Status', 'Passport Expiry', 'Passport No', 'Applied to Korea Before', 'Visa Rejection History',
  'Sponsor', 'Sponsor Occupation', 'Bank Solvency', 'How Heard', 'Consultant', 'Payment Status', 'Payment Amount', 'Applied On'
];
export function checkLabels(found) {
  const f = new Set(found);
  const e = new Set(EXPECTED_LABELS);
  return { missing: EXPECTED_LABELS.filter((l) => !f.has(l)), extra: found.filter((l) => !e.has(l)) };
}
