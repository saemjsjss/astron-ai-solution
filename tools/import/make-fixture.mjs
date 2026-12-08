// Generates 44 INVENTED Master's students in the exact shape of the real import file
// (saved list page + export CSV). Every value is invented.
// Run: node tools/import/make-fixture.mjs > tools/import/fixtures/masters-invented.json
import { EXPECTED_LABELS } from './labels.js';

const pad = (n, w = 2) => String(n).padStart(w, '0');
const stages = [
  ...Array(8).fill('Payment Verified'), ...Array(2).fill('Documents Under Review'), ...Array(3).fill('Documents Verified'),
  ...Array(7).fill('University Applied'), ...Array(24).fill('Admission & Tuition')
];
const unis = ['Invented University A', 'Invented University B', 'Invented University C', 'Invented University D'];
const english = ['IELTS 6.5', '7', 'MOI', 'CEFR C1', 'IELTS-6'];
const methods = ['Bank Transfer', 'Cash', 'bKash', ''];

const students = stages.map((stage, i) => {
  const n = i + 1, id = `INV-2026-${pad(n, 3)}`, first = unis[i % unis.length];
  let docs = '100% Sent 01 Oct 2026';
  if (stage === 'Payment Verified') docs = 'All Missing';
  else if (stage === 'Documents Under Review' || n === 15) docs = '100% Sent 01 Oct 2026 1 rejected';
  let applications = [];
  if (stage === 'Admission & Tuition') applications = n <= 40 ? [{ status: 'accepted', university: unis[(i + 1) % unis.length], program: "Master's Degree" }] : [{ status: 'applied', university: first, program: "Master's Degree" }];
  if (stage === 'University Applied') applications = [{ status: 'applied', university: first, program: "Master's Degree" }];
  const detail = {};
  for (const l of EXPECTED_LABELS) detail[l] = `INVENTED ${l.toUpperCase()} ${pad(n)}`;
  Object.assign(detail, {
    'Full Name': `INVENTED STUDENT ${pad(n)}`, Surname: 'INVENTED', 'Given Name': `STUDENT ${pad(n)}`,
    DOB: '2000-01-' + pad((n % 28) + 1), Gender: n % 2 ? 'MALE' : 'FEMALE', Mobile: `INV-PHONE-${pad(n)}`,
    Email: `student${pad(n)}@invented.test`, 'Guardian WhatsApp': `INV-PHONE-G${pad(n)}`,
    'Father Occupation': '—', 'Final University': '—',
    'SSC Year': '2015', 'SSC GPA': '5.00', 'HSC Year': '2017', 'HSC GPA': '4.50', CGPA: '3.40',
    Program: "MASTER'S DEGREE", Intake: 'MARCH 2027', 'IELTS/TOEFL': english[i % english.length],
    'Passport Status': 'YES — VALID', 'Passport Expiry': '2034-01-01', 'Passport No': `INV-${pad(n, 4)}`,
    Consultant: `INVENTED CONSULTANT ${(i % 4) + 1}`, 'Payment Status': 'verified', 'Payment Amount': '8,000.00 BDT', 'Applied On': '01 Oct 2026, 10:00'
  });
  return {
    list: { sl: String(n), student: detail['Full Name'], studentId: id, email: detail.Email, university: first, programIntake: "MASTER'S DEGREE MARCH 2027", docs, payment: 'Verified', stage, stageMeta: 'Verified 01 Oct 2026' },
    detail,
    payment: { paid: 'Paid: 8,000.00 BDT', method: methods[i % 4], verified: 'Verified income: 8,000.00 BDT', by: 'Payment verified by INVENTED STAFF · 01 Oct, 10:00', hasReceipt: true, hasPassportCopy: n !== 3 },
    progress: [`${stage} Done`],
    chosenUniversity: first,
    applications,
    export: { 'Student ID': id, 'Payment Method': methods[i % 4], 'Verified By': 'INVENTED STAFF', 'VIN Status': 'Not Started', 'Visa Result': 'Pending' }
  };
});
console.log(JSON.stringify({ page: '/admin/students.php (invented)', readAt: '2026-12-08', students }, null, 2));
