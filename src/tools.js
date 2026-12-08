// Every tool: what it is, which pipeline steps use it, and the scenes of its demo video.
// kind: rows (status changes), chat, call, fields (form), files (before -> after), bars
// `goto` = the tool has its own section on the page with a working demo.
export const TOOL_GROUPS = [
  {
    title: 'Pipeline & students',
    icon: 'layers',
    tint: 'var(--color-iris)',
    tools: [
      {
        id: 'pipeline', name: '13-Step Agency Pipeline', note: 'Every file, from first inquiry to final fee', steps: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], goto: 'top',
        kind: 'rows', title: 'Staff finish a step; the file moves on',
        items: [['Farhan • Collect documents', 'Done'], ['Farhan • Revise documents', 'Done'], ['Farhan • Select university', 'Now here']],
        result: 'Everybody sees where each file is.'
      },
      {
        id: 'calendar', name: 'Agency Calendar', note: 'Every deadline of every student in one place', steps: [1, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13], goto: 'calendar',
        kind: 'rows', title: 'Enter one travel date; the steps get their dates',
        items: [['Collect documents', 'Date set'], ['DHL originals', 'Date set'], ['Embassy visit', 'Date set'], ['Final fee', 'Date set']],
        result: 'Late and coming dates are shown first.'
      },
      {
        id: 'profile', name: '360° Student Profile', note: 'Documents, chats, calls and payments together', steps: [2, 3, 10, 13],
        kind: 'rows', title: 'Open one student; everything is there',
        items: [['Documents', '6 files'], ['Chats', 'WhatsApp + FB'], ['Calls', '2 recordings'], ['Payments', 'Service charge due']],
        result: 'Staff stop searching in five places.'
      },
      {
        id: 'followup', name: 'Lead Followups', note: 'Who to call today, and who is overdue', steps: [1, 2],
        kind: 'rows', title: 'The morning list is ready',
        items: [['Mim Akter', 'Overdue'], ['Rafi Islam', 'Call today'], ['Tania Noor', 'Call tomorrow']],
        result: 'No lead is forgotten.'
      },
      {
        id: 'forms', name: 'Lead Capture Forms', note: 'Put a form on your own website', steps: [1],
        kind: 'fields', title: 'A student fills your website form',
        items: [['Name', 'Mim Akter'], ['Country', 'South Korea'], ['CGPA', '3.40'], ['Phone', '01•••••••••']],
        result: 'A new inquiry opens in step 1.'
      },
      {
        id: 'finder', name: 'Free Student Finder', note: 'Students check themselves, then reach you', steps: [1, 5], goto: 'student-portal',
        kind: 'fields', title: 'The student checks by CGPA',
        items: [['Country', 'South Korea'], ['CGPA', '3.50'], ['Documents', '4 of 4'], ['Result', 'Sample match found']],
        result: 'Their file comes to your agency.'
      },
      {
        id: 'doccheck', name: 'Document Checker & Fix Tracker', note: 'Finds wrong files and writes the fix message', steps: [3, 4], goto: 'doc-checker',
        kind: 'rows', title: 'The bot runs fixed rules on each file',
        items: [['Passport', 'Ready'], ['Transcript', 'Ready'], ['Bank certificate', 'Fix needed']],
        result: 'The student gets one clear fix message.'
      }
    ]
  },
  {
    title: 'Visa bots & paperwork',
    icon: 'bot',
    tint: 'var(--color-xd9251c)',
    tools: [
      {
        id: 'visaform', name: 'Korean Visa Form Bot', note: 'Types the form from Excel; staff submit', steps: [11], goto: 'videos',
        kind: 'fields', title: 'The bot types the form from your Excel sheet',
        items: [['Family name', 'AHMED'], ['Given name', 'RAHIM'], ['Passport No.', 'A1•••••90'], ['Submit', 'Waiting for staff']],
        result: 'Staff check, solve the CAPTCHA and submit.'
      },
      {
        id: 'visastatus', name: 'Visa Status Bot', note: 'Checks every student, makes an Excel report', steps: [11], goto: 'videos',
        kind: 'rows', title: 'The bot looks up each student',
        items: [['Rahim Ahmed', 'Permission'], ['Nusrat Jahan', 'Permission'], ['Tanvir Hasan', 'Under review']],
        result: 'The Excel report marks what changed.'
      },
      {
        id: 'dhl', name: 'DHL Originals Log', note: 'Tracking number on each student’s file', steps: [7, 9],
        kind: 'rows', title: 'Staff save the DHL number on the file',
        items: [['Originals packed', 'Done'], ['DHL number saved', 'AWB 48•• •••• 50'], ['University received', 'Marked by staff']],
        result: 'You know which originals arrived.'
      },
      {
        id: 'swift', name: 'Bank SWIFT Renamer', note: 'Renames slips as NAME_PASSPORT.pdf', steps: [8, 9],
        kind: 'files', title: 'One click gives every slip its proper name',
        items: [['SR14_100226.pdf', 'FARHAN SADIK_A0•••567.pdf'], ['MT103_0045821.pdf', 'NUSRAT JAHAN_B0•••321.pdf'], ['CBL-2211.pdf', 'RAHIM AHMED_A1•••090.pdf']],
        result: 'Slips are ready to send with the DHL invoice.'
      },
      {
        id: 'offer', name: 'Batch PDF Offer Editor', note: 'Works on many letters at once', steps: [10],
        kind: 'files', title: 'One batch PDF becomes one letter per student',
        items: [['offers_batch.pdf • page 1', 'Offer_Farhan_Sadik.pdf'], ['offers_batch.pdf • page 2', 'Offer_Nusrat_Jahan.pdf'], ['offers_batch.pdf • page 3', 'Offer_Rahim_Ahmed.pdf']],
        result: 'Each student gets only their own letter.'
      }
    ]
  },
  {
    title: 'Messages & calls',
    icon: 'headphones',
    tint: 'var(--color-x25a35a)',
    tools: [
      {
        id: 'inbox', name: 'Shared Inbox', note: 'WhatsApp, Facebook and Instagram in one place', steps: [1, 3, 4],
        kind: 'chat', title: 'All messages arrive in one inbox',
        items: [['them', 'WhatsApp: Vaiya, Korea te apply korte chai'], ['them', 'Facebook: IELTS chara hobe?'], ['us', 'Assigned to Sadia']],
        result: 'Each message has one owner.'
      },
      {
        id: 'callcenter', name: '096 Call Center & IVR', note: 'Your office line with call menu', steps: [1, 2],
        kind: 'call', title: 'A student calls your 096 number',
        items: [['', 'Press 1 for admission'], ['', 'Press 2 for visa'], ['', 'Connected to counselor']],
        result: 'Calls reach the right person.'
      },
      {
        id: 'recording', name: 'Call Recording & Whisper', note: 'Listen back, and guide staff during calls', steps: [1, 2],
        kind: 'call', title: 'The supervisor helps during the call',
        items: [['', 'Recording'], ['', 'Whisper to staff: ask for CGPA'], ['', 'Saved on the student file']],
        result: 'New staff learn on real calls.'
      },
      {
        id: 'wacall', name: 'WhatsApp Calling', note: 'Call students from the same screen', steps: [1, 4],
        kind: 'call', title: 'Staff call from the chat',
        items: [['', 'Open chat'], ['', 'Press call'], ['', 'Call noted on the file']],
        result: 'Chat and call stay together.'
      },
      {
        id: 'wabulk', name: 'WhatsApp Bulk & Scheduled', note: 'One message to many students, on time', steps: [3, 8, 12],
        kind: 'rows', title: 'Pick a group, write once, choose the time',
        items: [['Students with missing documents', '24 chosen'], ['Message', 'Written'], ['Send time', 'Tomorrow 10:00']],
        result: 'Reminders go out on time.'
      },
      {
        id: 'aichat', name: 'Bangla & Banglish AI Chat', note: 'Answers common student questions', steps: [1],
        kind: 'chat', title: 'A student asks at night',
        items: [['them', 'Korea te apply korte ki ki lage?'], ['us', 'Passport, certificate, transcript ar bank certificate lagbe.'], ['us', 'Counselor apnake call korben.']],
        result: 'Staff take over in the morning.'
      },
      {
        id: 'aivoice', name: 'AI Voice Agent', note: 'Calls students for you', steps: [1, 4],
        kind: 'call', title: 'The agent calls about a missing document',
        items: [['', 'Calling student'], ['', 'Asks for the bank certificate'], ['', 'Answer noted for staff']],
        result: 'Staff see the answer on the file.'
      }
    ]
  },
  {
    title: 'Money & daily work',
    icon: 'card',
    tint: 'var(--color-gold-deep)',
    tools: [
      {
        id: 'bkash', name: 'bKash & SSLCommerz Links', note: 'Send a payment link for your fee', steps: [13],
        kind: 'rows', title: 'Staff send a link for the service charge',
        items: [['Invoice made', 'Done'], ['Link sent', 'WhatsApp'], ['Payment', 'Received (sample)']],
        result: 'The file can be closed.'
      },
      {
        id: 'orders', name: 'Order & Enrollment Manager', note: 'Every enrolment and what is due', steps: [2, 13],
        kind: 'rows', title: 'See each enrolment and its balance',
        items: [['Farhan Sadik', 'Fee due'], ['Nusrat Jahan', 'Part paid'], ['Rahim Ahmed', 'Paid']],
        result: 'You know who owes what.'
      },
      {
        id: 'courier', name: 'Courier Booking', note: 'Pathao, Steadfast and RedX', steps: [3, 7, 10],
        kind: 'rows', title: 'Book a parcel from the student file',
        items: [['Choose courier', 'Steadfast'], ['Address filled', 'From the file'], ['Booking', 'Number saved']],
        result: 'The number stays on the file.'
      },
      {
        id: 'tickets', name: 'Tickets & Tasks', note: 'Give work to staff and see it done', steps: [3, 4, 6, 7, 11],
        kind: 'rows', title: 'Give a task with a date',
        items: [['Get new bank certificate', 'Sadia'], ['Pack originals', 'Rafi'], ['Check visa page 1', 'Done']],
        result: 'You see what is finished.'
      }
    ]
  },
  {
    title: 'Owner control',
    icon: 'bars',
    tint: 'var(--color-jade)',
    tools: [
      {
        id: 'kpi', name: 'Owner & Counselor KPIs', note: 'See each person’s work', steps: [1, 2, 10, 13],
        kind: 'bars', title: 'Files moved this week (sample)',
        items: [['Sadia', 80], ['Rafi', 55], ['Tania', 65]],
        result: 'You know who needs help.'
      },
      {
        id: 'branch', name: 'Multi-Branch Permissions', note: 'Each branch sees only its own files', steps: [2, 3, 13],
        kind: 'rows', title: 'Set what each branch can see',
        items: [['Dhanmondi staff', 'Own files'], ['Uttara staff', 'Own files'], ['Owner', 'All files']],
        result: 'Student data stays with the right team.'
      },
      {
        id: 'ads', name: 'Meta Ads Tracking', note: 'See which ads bring students', steps: [1],
        kind: 'bars', title: 'Inquiries by advertisement (sample)',
        items: [['Korea video', 75], ['IELTS post', 40], ['Seminar ad', 55]],
        result: 'Spend on ads that bring students.'
      },
      {
        id: 'affinity', name: 'Affinity Intelligence', note: 'Shows which inquiries look most interested', steps: [1, 2],
        kind: 'bars', title: 'Interest by inquiry (sample)',
        items: [['Mim: 5 replies', 85], ['Rafi: 2 replies', 45], ['Tania: 1 reply', 25]],
        result: 'Call the most interested student first.'
      }
    ]
  }
];

export const TOOLS = TOOL_GROUPS.flatMap((g) => g.tools.map((t) => ({ ...t, tint: g.tint })));
export const toolById = (id) => TOOLS.find((t) => t.id === id) || TOOLS[0];
export const toolsForStep = (n) => TOOLS.filter((t) => t.id !== 'pipeline' && t.steps.includes(n));
