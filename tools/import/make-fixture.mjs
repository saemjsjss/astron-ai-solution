// Generates 44 INVENTED Master's students shaped like the extractor output.
// Every value is invented. Run: node tools/import/make-fixture.mjs > tools/import/fixtures/masters-invented.json
import { EXPECTED_LABELS } from './labels.js';

const pad = (n) => String(n).padStart(2, '0');
const stages = [
  ...Array(24).fill('Admission & Tuition'), ...Array(8).fill('Payment Verified'),
  ...Array(7).fill('University Applied'), ...Array(3).fill('Documents Under Review'), ...Array(2).fill('Documents Verified')
];
const unis = ['Invented University A', 'Invented University B', 'Invented University C', 'Invented University D'];
const english = ['IELTS 6.5', 'NOT YET', 'MOI', 'IELTS 6.0', 'TOEFL 80'];

const students = stages.map((stage, i) => {
  const n = i + 1;
  const first = unis[i % unis.length];
  // docs: Payment Verified students are All Missing; 3 rejected and 1 resubmitted among Documents Under Review / University Applied
  let docs;
  if (stage === 'Payment Verified') docs = 'All Missing';
  else if (stage === 'Documents Under Review') docs = `${50 + n}% 1 rejected`;
  else if (n === 40) docs = '70% 1 rejected';
  else if (n === 39) docs = '80% Resubmitted';
  else docs = `${60 + (n % 40)}%`;
  // applications: Admission & Tuition students 1-20 accepted, 21-24 only applied (to exercise the evidence check)
  let applications = [];
  if (stage === 'Admission & Tuition') applications = n <= 20 ? [{ status: 'applied', university: first }, { status: 'accepted', university: unis[(i + 1) % unis.length] }] : [{ status: 'applied', university: first }];
  if (stage === 'University Applied') applications = [{ status: 'applied', university: first }];
  const uniCell = first + applications.map((a) => ` ${a.status === 'accepted' ? 'Accepted' : 'Applied'}: ${a.university} ·`).join('');
  const detail = {};
  for (const l of EXPECTED_LABELS) detail[l] = `Invented ${l} ${pad(n)}`;
  Object.assign(detail, {
    DOB: '2000-01-' + pad((n % 28) + 1), Gender: n % 2 ? 'Male' : 'Female', Mobile: `INV-PHONE-${pad(n)}`,
    Email: `student${pad(n)}@invented.test`, 'Guardian WhatsApp': `INV-PHONE-G${pad(n)}`, Passport: `INV-${String(n).padStart(4, '0')}`,
    'SSC Year': '2015', 'SSC GPA': '5.00', 'HSC Year': '2017', 'HSC GPA': '4.50', CGPA: '3.40',
    Program: "MASTER'S DEGREE", Intake: 'MARCH 2027', 'IELTS/TOEFL': english[i % english.length],
    'Applied to Korea Before': 'No', 'Visa Rejection History': 'None', Consultant: `Invented Consultant ${(i % 4) + 1}`
  });
  return {
    list: { student: `Invented Student ${pad(n)} HG-INV-${String(n).padStart(3, '0')}`, university: uniCell, programIntake: "MASTER'S DEGREE MARCH 2027", docs, payment: 'Verified', stage },
    detail, applications
  };
});
console.log(JSON.stringify({ page: '/admin/students.php (invented)', readAt: '2026-12-08T00:00:00.000Z', students }, null, 2));
