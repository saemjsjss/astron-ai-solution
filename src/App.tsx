import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Play,
  Pause,
  PhoneCall,
  MessageSquare,
  CheckCircle2,
  ShieldCheck,
  GraduationCap,
  FileCheck,
  Sparkles,
  Building2,
  BarChart3,
  X,
  Truck,
  Check,
  Menu,
  Calendar,
  Search,
  Layers,
  Plus,
  Minus,
  Lock,
  Zap
} from 'lucide-react';

/* =============================================================================
   DESIGN TOKENS
   Ink navy + brand gold, cool paper (not cream), one signal teal for "done".
   Display: Bricolage Grotesque (tight, slightly characterful at large sizes)
   Text:    Geist (quiet, precise)
============================================================================= */
const T = {
  ink: '#0A1430',
  ink2: '#101D40',
  deep: '#060C1F',
  paper: '#F4F6FA',
  line: '#E2E6EE',
  gold: '#D4AF37',
  goldSoft: '#F0DC9A',
  muted: '#5A6478',
  teal: '#1FA88E'
};

// Some previews ship only Tailwind's standard classes, so custom values like bg-[#05091A] are missing
// and the page turns white. If that's detected, load Tailwind's runtime, which builds them on the fly.
const useTailwindSafetyNet = () => {
  useEffect(() => {
    const probe = document.createElement('div');
    probe.className = 'bg-[#05091A]';
    probe.style.display = 'none';
    document.body.appendChild(probe);
    const ok = getComputedStyle(probe).backgroundColor === 'rgb(5, 9, 26)';
    probe.remove();
    if (ok || document.getElementById('ax-tw-runtime')) return;
    const sc = document.createElement('script');
    sc.id = 'ax-tw-runtime';
    sc.src = 'https://cdn.tailwindcss.com';
    document.head.appendChild(sc);
  }, []);
};

const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&family=Geist:wght@400..700&display=swap');
    .ax-root { background: #F4F6FA; color: #0A1430; }
    #top, #workspace { background-color: #05091A; }
    .ax-root { font-family: 'Geist Variable', 'Geist', ui-sans-serif, system-ui, sans-serif; font-feature-settings: 'ss01', 'cv11'; }
    .ax-display { font-family: 'Bricolage Grotesque Variable', 'Bricolage Grotesque', 'Geist', sans-serif; font-variation-settings: 'wdth' 88, 'opsz' 96; letter-spacing: -0.035em; }
    .ax-display-sm { font-family: 'Bricolage Grotesque Variable', 'Bricolage Grotesque', 'Geist', sans-serif; font-variation-settings: 'wdth' 92, 'opsz' 32; letter-spacing: -0.02em; }
    .ax-num { font-variant-numeric: tabular-nums; }
    .ax-grain::after { content: ''; position: absolute; inset: 0; pointer-events: none; opacity: .07; mix-blend-mode: overlay;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
    .ax-root :focus-visible { outline: 2px solid ${T.gold}; outline-offset: 3px; border-radius: 10px; }
    @keyframes ax-rise { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: none; } }
    @keyframes ax-arrive { 0% { opacity: 0; transform: translateY(-14px) scale(.97); } 100% { opacity: 1; transform: none; } }
    @keyframes ax-pulse { 0%,100% { opacity: .35 } 50% { opacity: 1 } }
    .ax-rise { opacity: 0; animation: ax-rise .9s cubic-bezier(.2,.7,.1,1) forwards; }
    .ax-arrive { animation: ax-arrive .7s cubic-bezier(.2,.7,.1,1) both; }
    .ax-live { animation: ax-pulse 1.6s ease-in-out infinite; }
    input[type=range].ax-range { -webkit-appearance: none; appearance: none; height: 4px; border-radius: 99px; background: linear-gradient(to right, ${T.ink} var(--p), ${T.line} var(--p)); }
    input[type=range].ax-range::-webkit-slider-thumb { -webkit-appearance: none; width: 22px; height: 22px; border-radius: 50%; background: #fff; border: 6px solid ${T.ink}; box-shadow: 0 2px 8px rgba(10,20,48,.25); cursor: pointer; }
    input[type=range].ax-range::-moz-range-thumb { width: 12px; height: 12px; border-radius: 50%; background: #fff; border: 6px solid ${T.ink}; cursor: pointer; }
    @keyframes ax-fadein { from { opacity: 0 } to { opacity: 1 } }
    .ax-fade { animation: ax-fadein .25s ease-out both; }
    @keyframes ax-bar { 0%,100% { transform: scaleY(.45) } 50% { transform: scaleY(1) } }
    .ax-bar { transform-origin: bottom; animation: ax-bar 1.1s ease-in-out infinite; }
    @keyframes ax-marquee { to { transform: translateX(-50%) } }
    .ax-marquee { animation: ax-marquee 38s linear infinite; }
    .ax-marquee-wrap:hover .ax-marquee { animation-play-state: paused; }
    .ax-spot { --x: 50%; --y: 50%; }
    .ax-spot:hover { background-image: radial-gradient(420px circle at var(--x) var(--y), rgba(212,175,55,.13), transparent 45%); }
    /* word-by-word heading reveal (like the video titles settling in) */
    .ax-w { display: inline-block; overflow: hidden; vertical-align: top; padding-bottom: .1em; margin-bottom: -.1em; }
    .ax-w > span { display: inline-block; transform: translateY(108%); transition: transform .85s cubic-bezier(.2,.7,.1,1); transition-delay: calc(var(--i) * 45ms); }
    .ax-in .ax-w > span { transform: none; }
    /* drop-in cards with a springy settle (Students film) */
    @keyframes ax-drop { 0% { opacity: 0; transform: translateY(-26px) rotate(-1.5deg); } 70% { opacity: 1; transform: translateY(3px) rotate(.3deg); } 100% { opacity: 1; transform: none; } }
    .ax-drop { opacity: 0; }
    .ax-in .ax-drop { animation: ax-drop .7s cubic-bezier(.2,.7,.1,1) both; animation-delay: calc(var(--i) * 120ms + .15s); }
    @keyframes ax-pop { 0% { transform: scale(0) rotate(-14deg); } 70% { transform: scale(1.15) rotate(-4deg); } 100% { transform: scale(1) rotate(-3deg); } }
    .ax-sticker { display: inline-flex; transform: rotate(-3deg); }
    .ax-in .ax-sticker { animation: ax-pop .5s cubic-bezier(.3,1.5,.5,1) both; animation-delay: calc(var(--i) * 120ms + .55s); }
    /* inbox converge scene (Online stores film) */
    .ax-chip { transition: transform .9s cubic-bezier(.25,1.25,.4,1), opacity .6s ease; }
    .ax-fadeup { transition: opacity .5s ease, transform .6s cubic-bezier(.2,.7,.1,1); }
    /* drifting glows */
    @keyframes ax-drift { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(6%, -8%) scale(1.12); } }
    .ax-blob { position: absolute; border-radius: 9999px; filter: blur(70px); pointer-events: none; animation: ax-drift 16s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) {
      .ax-w > span { transform: none !important; transition: none; }
      .ax-drop { opacity: 1; }
      .ax-in .ax-drop, .ax-in .ax-sticker, .ax-blob { animation: none; }
      .ax-chip, .ax-fadeup { transition: none; }
      .ax-fade, .ax-bar, .ax-marquee { animation: none; }
      .ax-rise, .ax-arrive { animation: none; opacity: 1; }
      .ax-live { animation: none; }
      html { scroll-behavior: auto; }
    }
  `}</style>
);

// Custom Geometric ASTRON Wordmark (unchanged brand mark)
const AstronLogo = ({ darkText = false, size = 'md' }) => {
  const textColor = darkText ? T.ink : '#F8FAFC';
  const height = size === 'sm' ? 22 : size === 'lg' ? 36 : 26;
  return (
    <div className="inline-flex items-center select-none">
      <svg height={height} viewBox="0 0 218 36" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-auto" aria-label="ASTRON">
        <path d="M4 32L17.2 4H22.8L36 32H29.4L20 11.4L10.6 32H4Z" fill={textColor} />
        <path d="M20 20.5L24.5 29H15.5L20 20.5Z" fill={T.gold} />
        <path d="M44.5 25.4C46.8 27.1 50.1 28 53.5 28C57.4 28 59.6 26.6 59.6 24.4C59.6 22.3 57.7 21.4 52.8 20.6C46.3 19.6 42.4 17.5 42.4 12.2C42.4 6.9 47.1 3.6 53.8 3.6C58.3 3.6 62.1 4.8 64.9 6.8L61.8 11.2C59.5 9.6 56.7 8.7 53.7 8.7C50.2 8.7 48.3 10.1 48.3 12C48.3 14 50.1 14.8 55.1 15.6C61.7 16.7 65.6 18.8 65.6 24.1C65.6 29.8 60.7 33.1 53.4 33.1C48.2 33.1 43.9 31.7 41.2 29.5L44.5 25.4Z" fill={textColor} />
        <path d="M80.5 9.2H71.2V4H95.8V9.2H86.5V32.5H80.5V9.2Z" fill={textColor} />
        <path d="M103.5 4H117.2C123.8 4 127.8 7.5 127.8 13.1C127.8 17.4 125.3 20.5 121.2 21.6L128.6 32.5H121.6L115.1 22.4H109.5V32.5H103.5V4ZM116.7 17.4C120.1 17.4 121.9 15.8 121.9 13.1C121.9 10.4 120.1 9 116.7 9H109.5V17.4H116.7Z" fill={textColor} />
        <path d="M150.2 3.5C159.1 3.5 165.4 9.7 165.4 18.2C165.4 26.8 159.1 33 150.2 33C141.3 33 135 26.8 135 18.2C135 9.7 141.3 3.5 150.2 3.5ZM150.2 27.6C155.6 27.6 159.3 23.7 159.3 18.2C159.3 12.8 155.6 8.9 150.2 8.9C144.8 8.9 141.1 12.8 141.1 18.2C141.1 23.7 144.8 27.6 150.2 27.6Z" fill={textColor} />
        <path d="M174.5 4H180.2L194.8 22.8V4H200.6V32.5H195.3L180.3 13.2V32.5H174.5V4Z" fill={textColor} />
        <rect x="207" y="26.5" width="6" height="6" rx="1" fill={T.gold} />
      </svg>
    </div>
  );
};

/* =============================================================================
   DATA (unchanged content)
============================================================================= */
const UNIVERSITY_DATABASE = {
  'South Korea': [
    { name: 'Hanyang University (Seoul / ERICA)', tier: 'Match', minCgpa: 3.3, tuitionBdt: '৳4.8L – ৳6.5L / yr', tuitionUsd: '$4,000 – $5,400 / yr', intake: 'Spring (Mar) / Fall (Sep)', scholarship: '30%–70% Global Merit Waiver' },
    { name: 'Korea University (Seoul)', tier: 'Reach', minCgpa: 3.65, tuitionBdt: '৳5.5L – ৳7.8L / yr', tuitionUsd: '$4,500 – $6,400 / yr', intake: 'Fall 2027', scholarship: 'Up to 50% Tuition Grant' },
    { name: 'Woosong University (SolBridge)', tier: 'Safe', minCgpa: 2.8, tuitionBdt: '৳3.9L – ৳5.2L / yr', tuitionUsd: '$3,200 – $4,300 / yr', intake: 'Rolling (Spring / Fall)', scholarship: '40%–100% Entry Scholarship' }
  ],
  'United Kingdom': [
    { name: 'Queen Mary University of London', tier: 'Reach', minCgpa: 3.55, tuitionBdt: '৳28.5L – ৳34.0L / yr', tuitionUsd: '$23,500 – $28,000 / yr', intake: 'September 2027', scholarship: '£3,000 Regional Bursary' },
    { name: 'University of Portsmouth', tier: 'Match', minCgpa: 3.0, tuitionBdt: '৳21.0L – ৳24.5L / yr', tuitionUsd: '$17,200 – $20,100 / yr', intake: 'Sep / Jan Intakes', scholarship: '£2,500 Vice-Chancellor Award' },
    { name: 'University of Hertfordshire', tier: 'Safe', minCgpa: 2.75, tuitionBdt: '৳18.8L – ৳21.5L / yr', tuitionUsd: '$15,400 – $17,600 / yr', intake: 'Sep / Jan / May', scholarship: '£2,000 Early Payment Discount' }
  ],
  Canada: [
    { name: 'University of Alberta', tier: 'Reach', minCgpa: 3.6, tuitionBdt: '৳26.0L – ৳32.0L / yr', tuitionUsd: '$21,300 – $26,200 / yr', intake: 'September 2027', scholarship: 'CAD $5,000 Entrance Award' },
    { name: 'Memorial University of Newfoundland', tier: 'Match', minCgpa: 3.1, tuitionBdt: '৳14.5L – ৳18.0L / yr', tuitionUsd: '$11,900 – $14,800 / yr', intake: 'Sep / Jan Intakes', scholarship: 'Affordable Public Tuition' },
    { name: 'University of Windsor', tier: 'Safe', minCgpa: 2.85, tuitionBdt: '৳17.5L – ৳21.0L / yr', tuitionUsd: '$14,300 – $17,200 / yr', intake: 'Sep / Jan / May', scholarship: 'CAD $2,500 International Grant' }
  ],
  Australia: [
    { name: 'Monash University', tier: 'Reach', minCgpa: 3.55, tuitionBdt: '৳31.0L – ৳36.5L / yr', tuitionUsd: '$25,400 – $29,900 / yr', intake: 'Feb / Jul Intakes', scholarship: 'AUD $10,000 Study Grant' },
    { name: 'Deakin University', tier: 'Match', minCgpa: 3.05, tuitionBdt: '৳24.0L – ৳28.5L / yr', tuitionUsd: '$19,700 – $23,400 / yr', intake: 'Mar / Jul / Nov', scholarship: '20%–25% STEM Bursary' },
    { name: 'Torrens University Australia', tier: 'Safe', minCgpa: 2.75, tuitionBdt: '৳18.5L – ৳22.0L / yr', tuitionUsd: '$15,200 – $18,000 / yr', intake: 'Rolling Trimesters', scholarship: '30% South Asia Merit Waiver' }
  ],
  Malaysia: [
    { name: 'University of Malaya (UM)', tier: 'Reach', minCgpa: 3.5, tuitionBdt: '৳5.8L – ৳7.5L / yr', tuitionUsd: '$4,800 – $6,200 / yr', intake: 'Oct / Mar Intakes', scholarship: 'Top-Ranked Public Research' },
    { name: 'Taylor’s University', tier: 'Match', minCgpa: 3.0, tuitionBdt: '৳7.2L – ৳9.5L / yr', tuitionUsd: '$5,900 – $7,800 / yr', intake: 'Feb / Apr / Sep', scholarship: 'Up to RM 8,000 Merit Award' },
    { name: 'Asia Pacific University (APU)', tier: 'Safe', minCgpa: 2.65, tuitionBdt: '৳5.2L – ৳6.8L / yr', tuitionUsd: '$4,300 – $5,600 / yr', intake: 'Monthly Intakes', scholarship: '20%–30% Tuition Rebate' }
  ]
};

const DOCUMENT_CHECKLIST_ITEMS = [
  { id: 'transcripts', label: 'Academic transcripts & certificates (SSC / HSC / Bachelors)', weight: 22, note: 'Board attested or apostille ready' },
  { id: 'passport', label: 'Machine-readable or e-passport, 18+ months validity', weight: 20, note: 'Clear bio-page scan verified' },
  { id: 'english', label: 'Language proof (IELTS, PTE, Duolingo, TOPIK or MOI)', weight: 18, note: 'Matches target university threshold' },
  { id: 'sop', label: 'Statement of purpose, study plan & academic CV', weight: 14, note: 'Tailored to chosen degree and intake' },
  { id: 'bank', label: 'Bank solvency certificate & 6-month sponsor statement', weight: 18, note: 'Meets embassy financial maintenance rules' },
  { id: 'police', label: 'Police clearance & medical / TB screening', weight: 8, note: 'Required at the visa stage' }
];

const BUYER_SOLUTIONS = {
  agencies: {
    label: 'Agencies',
    audience: 'for study-abroad agencies',
    icon: GraduationCap,
    title: 'Stop losing high-intent students to slow WhatsApp replies and messy Excel sheets.',
    summary:
      'Built from real Dhaka consultancy operations. Facebook and WhatsApp inquiries, 096 counselor calls, document checklists and verified leads from Astron’s free Student Portal, all in one place.',
    painPoints: [
      'Counselors reply hours late to Meta ads while students message five competing agencies.',
      'Passports, transcripts and bank statements get lost across personal WhatsApp chats.',
      'No visibility into follow-up speed, installment collections or refund approvals.'
    ],
    outcomes: [
      { icon: Sparkles, title: 'A feed of verified students', desc: 'Pre-qualified students from the free University Finder arrive with CGPA, budget and a Document Readiness Score already attached.' },
      { icon: Zap, title: '15-minute counselor response, enforced', desc: 'Leads auto-assign to counselors with WhatsApp and 096 click-to-call. Supervisors are alerted the moment an inquiry sits idle.' },
      { icon: ShieldCheck, title: 'Audit-ready visa and refund records', desc: 'Per-country document checklists, tuition receipts and a transparent trail for every refund approval.' }
    ],
    statValue: '3.2×',
    statLabel: 'faster from first inquiry to opened file'
  },
  universities: {
    label: 'Universities',
    audience: 'for universities',
    icon: Building2,
    title: 'Modern admissions, multi-campus counseling and applicant verification.',
    summary:
      'Replace rigid admissions portals with a calm, high-trust system that follows every applicant from open-day inquiry to verification, offer letter and enrollment.',
    painPoints: [
      'Admissions officers drown in repetitive calls and unverified applicant documents.',
      'Department heads and branch campuses can’t see intake conversion in one view.',
      'Manual fee reconciliation and scattered communication delay offer letters.'
    ],
    outcomes: [
      { icon: Layers, title: 'One admissions pipeline, start to finish', desc: 'Inquiry, counseling, academic verification, offer letter and tuition paid, with a full audit log at every step.' },
      { icon: FileCheck, title: 'Documents scored before anyone reviews them', desc: 'Transcripts, MOI / IELTS and identity documents are pre-screened so officers spend time only on complete files.' },
      { icon: Lock, title: 'Permissions by branch and faculty', desc: 'Granular access for admissions teams, finance offices and regional recruitment partners.' }
    ],
    statValue: '65%',
    statLabel: 'fewer hours spent on manual admissions triage'
  },
  smes: {
    label: 'SMEs',
    audience: 'for online stores and SMEs',
    icon: Truck,
    title: 'Turn social messages and 096 calls into confirmed orders and booked appointments.',
    summary:
      'WhatsApp and Messenger inbox, 096 cloud call center, Bangla and Banglish AI replies and one-click Pathao or Steadfast dispatch, in a single workspace.',
    painPoints: [
      'Agents juggle six browser tabs to confirm orders, book couriers and answer calls.',
      'Night-time and peak-hour messages go unanswered, wasting ad spend.',
      'No way to tell which Facebook campaign produced delivered, paid orders.'
    ],
    outcomes: [
      { icon: Sparkles, title: 'An AI sales assistant that speaks Banglish', desc: 'Answers product, pricing and delivery questions in under a second, and hands complex cases to a person with full context.' },
      { icon: Truck, title: 'Couriers and payment links inside the chat', desc: 'Book Steadfast, Pathao or RedX and send SSLCommerz or bKash links without leaving the conversation.' },
      { icon: BarChart3, title: 'Ads that optimize for real buyers', desc: 'Confirmed orders flow back to Meta through the Conversions API, so campaigns learn from purchases, not clicks.' }
    ],
    statValue: '0.8s',
    statLabel: 'average AI first reply, in Bangla or English'
  }
};

const FAQ_ITEMS = [
  { q: 'How does the free Student Portal send leads to agencies?', a: 'Students across Bangladesh use Astron’s free University Finder and Document Readiness Checker to check eligibility and prepare their files. When a student chooses to connect with an advisor, their structured profile (target country, CGPA, English / MOI status and readiness score) goes straight into a partner agency’s Astron Admit pipeline.' },
  { q: 'Do we need our own BTRC licence for 096 calling?', a: 'No. Astron partners with BTRC-licensed IPTSPs. We provision your 096 number, SIP trunks, IVR and browser dialer during onboarding, so your team can make and record calls from day one.' },
  { q: 'Does the AI really understand Bangla and Banglish?', a: 'Yes. It is tuned on Bangladeshi customer conversations: native Bangla script, Romanized Banglish (for example, “vaiya IELTS chara Korea jawa jabe?”) and English, with a clean handoff to a counselor whenever needed.' },
  { q: 'Can we start with just the inbox and CRM?', a: 'Yes. Start on Starter (৳4,500/mo) for the WhatsApp / Messenger inbox and CRM, then move to Growth whenever you want 096 calling, AI replies and priority Student Portal leads.' },
  { q: 'How is our data kept separate and secure?', a: 'Every workspace is isolated with PostgreSQL row-level security, encrypted document storage and role-based access. Student records, call recordings and customer lists are never visible to another organization.' }
];

const INTEGRATIONS = ['WhatsApp Cloud API', 'Messenger', 'Instagram', 'Pathao', 'Steadfast', 'RedX', 'bKash', 'SSLCommerz', 'Meta CAPI', 'BTRC 096 voice'];

const ROLE_TABS = [
  { id: 'agencies', label: 'Agency' },
  { id: 'universities', label: 'University' },
  { id: 'smes', label: 'Online store' }
];

// The three hero films made with HyperFrames. Put the MP4s in /public/videos/ (or change these paths).
const HERO_VIDEOS = [
  { id: 'agency', label: 'Agencies', title: 'The live lead', desc: 'A portal lead answered inside the 15-minute window.', src: '/videos/astron-hero-agency.mp4', role: 'agencies', icon: GraduationCap },
  { id: 'store', label: 'Online stores', title: 'Every channel, one inbox', desc: 'WhatsApp, Messenger and 096 calls, answered by Bangla AI.', src: '/videos/astron-hero-store.mp4', role: 'smes', icon: MessageSquare },
  { id: 'student', label: 'Students', title: 'Find your university, free', desc: 'CGPA to shortlist to a 94% readiness score.', src: '/videos/astron-hero-student.mp4', role: 'agencies', icon: Search }
];

// One screen, three tabs. Plays muted, advances when a film ends, has a pause control,
// and does not autoplay for people who ask their device to reduce motion.
const HeroVideoStage = ({ onExplore }) => {
  const videoRef = useRef(null);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState({});
  const [playing, setPlaying] = useState(() =>
    typeof window === 'undefined' || !window.matchMedia ? true : !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const v = HERO_VIDEOS[active];

  // When a film is missing, advance on a 6-second timer so the tabs still move
  useEffect(() => {
    if (!failed[v.id] || !playing) return;
    const start = performance.now();
    const t = setInterval(() => {
      const p = Math.min(1, (performance.now() - start) / 6000);
      setProgress(p);
      if (p >= 1) setActive((i) => (i + 1) % HERO_VIDEOS.length);
    }, 100);
    return () => clearInterval(t);
  }, [failed, active, playing]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    setProgress(0);
    el.currentTime = 0;
    if (playing) el.play().catch((err) => { if (err && err.name === 'NotAllowedError') setPlaying(false); });
  }, [active]);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) { el.play().catch(() => {}); setPlaying(true); }
    else { el.pause(); setPlaying(false); }
  };

  return (
    <div>
      <div className="relative rounded-[28px] p-[1px] bg-gradient-to-b from-white/25 via-white/10 to-white/[.02] shadow-[0_40px_120px_-30px_rgba(212,175,55,.35)]">
        <div className="relative rounded-[27px] overflow-hidden bg-[#0B1533] aspect-video">
          <video
            key={v.id}
            ref={videoRef}
            src={v.src}
            className="absolute inset-0 w-full h-full object-cover"
            muted
            playsInline
            autoPlay={playing}
            preload="auto"
            aria-label={`${v.title}: ${v.desc}`}
            onTimeUpdate={(e) => { const el = e.currentTarget; if (el.duration) setProgress(el.currentTime / el.duration); }}
            onEnded={() => setActive((i) => (i + 1) % HERO_VIDEOS.length)}
            onError={() => setFailed((f) => ({ ...f, [v.id]: true }))}
          />
          {failed[v.id] && (
            <div className="absolute inset-0 grid place-items-center text-center px-6" style={{ background: 'radial-gradient(60% 60% at 50% 40%, rgba(212,175,55,.18), transparent 70%), #0B1533' }}>
              <div key={v.id} className="ax-arrive">
                <v.icon className="w-8 h-8 mx-auto text-[#D4AF37]" />
                <div className="ax-display text-[32px] sm:text-[52px] leading-[1.05] text-white mt-4">{v.title}</div>
                <p className="mt-3 text-[15px] sm:text-[17px] text-slate-300 max-w-[460px] mx-auto">{v.desc}</p>
              </div>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#05091A]/80 to-transparent pointer-events-none" />
          <div className="absolute left-4 right-4 bottom-4 sm:left-6 sm:right-6 sm:bottom-5 flex items-end justify-between gap-4 text-left">
            <div className="hidden sm:block">
              <div className="text-[12px] text-[#F0DC9A]">{v.label}</div>
              <div className="ax-display-sm text-[20px] text-white">{v.title}</div>
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <button onClick={() => onExplore(v.role)} className="h-10 px-4 rounded-full bg-white/10 backdrop-blur-md ring-1 ring-white/20 text-[13px] font-medium text-white hover:bg-white/20 transition-colors inline-flex items-center gap-1.5">
                Try it live <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button onClick={togglePlay} aria-label={playing ? 'Pause video' : 'Play video'} className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md ring-1 ring-white/20 grid place-items-center text-white hover:bg-white/20 transition-colors">
                {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 translate-x-[1px]" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div role="tablist" aria-label="Choose a film" className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
        {HERO_VIDEOS.map((item, i) => {
          const on = i === active;
          return (
            <button
              key={item.id}
              role="tab"
              aria-selected={on}
              onClick={() => setActive(i)}
              className={`group relative text-left rounded-2xl px-3 py-3 sm:px-5 sm:py-4 overflow-hidden ring-1 transition-colors ${
                on ? 'bg-white/[.07] ring-white/20' : 'bg-white/[.02] ring-white/[.08] hover:bg-white/[.05]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <item.icon className={`w-4 h-4 shrink-0 ${on ? 'text-[#D4AF37]' : 'text-slate-500'}`} />
                <span className={`text-[13px] sm:text-[14px] font-semibold ${on ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`}>{item.label}</span>
              </div>
              <p className={`hidden md:block mt-1.5 text-[12.5px] leading-snug ${on ? 'text-slate-300' : 'text-slate-500'}`}>{item.desc}</p>
              <span className="absolute left-0 bottom-0 h-[2px] w-full bg-white/[.06]" />
              <span className="absolute left-0 bottom-0 h-[2px] bg-[#D4AF37]" style={{ width: on ? `${progress * 100}%` : '0%' }} />
            </button>
          );
        })}
      </div>
    </div>
  );
};

// Becomes true the first time the element scrolls into view
const useInView = (threshold = 0.25) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { setInView(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, inView];
};

// Heading whose words rise into place when it reaches the screen
const Reveal = ({ text, className = '', as: Tag = 'h2' }) => {
  const [ref, inView] = useInView(0.35);
  const words = text.split(' ');
  return (
    <Tag ref={ref} className={`${className} ${inView ? 'ax-in' : ''}`} aria-label={text}>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <span className="ax-w" aria-hidden="true" style={{ '--i': i }}><span>{w}</span></span>
          {i < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </Tag>
  );
};

// Messages fly in from every channel, gather into one inbox, get an AI reply, then a courier booking. Loops while visible.
const INBOX_CHIPS = [
  { ch: 'WhatsApp', msg: 'Korea e jete koto lagbe?', t: '1m', color: '#25D366', from: 'translate(-60px,-70px) rotate(-8deg)' },
  { ch: 'Messenger', msg: 'Is the Jan intake still open?', t: '4m', color: '#3B82F6', from: 'translate(70px,-30px) rotate(6deg)' },
  { ch: 'Instagram', msg: 'Order #7790 kobe ashbe?', t: '9m', color: '#E1306C', from: 'translate(-50px,40px) rotate(5deg)' },
  { ch: '096 call', msg: 'Incoming call, Astron line', t: 'now', color: '#D4AF37', from: 'translate(60px,80px) rotate(-6deg)' }
];
const InboxScene = () => {
  const [ref, inView] = useInView(0.3);
  const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [step, setStep] = useState(reduce ? 3 : 0);
  useEffect(() => {
    if (!inView || reduce) return;
    const first = setTimeout(() => setStep(1), 300);
    const loop = setInterval(() => setStep((s) => (s + 1) % 5), 2000);
    return () => { clearTimeout(first); clearInterval(loop); };
  }, [inView]);
  const gathered = step >= 1;
  return (
    <div ref={ref} className="flex-1 w-full self-center min-h-[330px] flex flex-col justify-center gap-2">
      {INBOX_CHIPS.map((c, i) => (
        <div
          key={c.ch}
          className={`ax-chip flex items-center gap-3 px-4 h-[52px] rounded-2xl ring-1 backdrop-blur ${i === 0 && step >= 2 ? 'bg-white/[.10] ring-[#D4AF37]/40' : 'bg-white/[.04] ring-white/10'}`}
          style={{ transform: gathered ? 'none' : c.from, opacity: gathered ? 1 : 0.55, transitionDelay: `${i * 70}ms` }}
        >
          <span className="w-8 h-8 rounded-full grid place-items-center text-[11px] font-semibold text-white" style={{ background: c.color }}>{c.ch[0]}</span>
          <div className="flex-1 min-w-0">
            <div className="text-[11.5px] text-slate-500">{c.ch}</div>
            <div className="text-[13.5px] text-slate-200 truncate">{c.msg}</div>
          </div>
          {c.ch === '096 call' ? (
            <span className="flex items-end gap-[2px] h-4" aria-hidden="true">
              {[50, 90, 60, 100, 70].map((h, k) => <span key={k} className="w-[3px] rounded-full bg-[#D4AF37] ax-bar" style={{ height: `${h}%`, animationDelay: `${k * 0.1}s` }} />)}
            </span>
          ) : (
            <span className="ax-num text-[11.5px] text-slate-500">{c.t}</span>
          )}
        </div>
      ))}
      <div className="ax-fadeup ml-6 px-4 py-3 rounded-2xl rounded-tl-md bg-[#D4AF37]/[.12] ring-1 ring-[#D4AF37]/25 text-[13px] text-slate-100" style={{ opacity: step >= 2 ? 1 : 0, transform: step >= 2 ? 'none' : 'translateY(10px)' }}>
        <span className="block text-[11px] text-[#F0DC9A] mb-0.5">Astron AI replied in 0.8s</span>
        Korea Bachelors e tuition ৳3.9L theke shuru. Ekta free consultation book kori?
      </div>
      <div className="ax-fadeup ml-6 self-start inline-flex items-center gap-2 px-3.5 h-9 rounded-full bg-[#1FA88E]/15 text-[#7FE0CB] text-[12.5px] font-medium" style={{ opacity: step >= 3 ? 1 : 0, transform: step >= 3 ? 'none' : 'translateY(10px)' }}>
        <Check className="w-3.5 h-3.5" /> Consultation booked with Sadia, 11:30 AM
      </div>
    </div>
  );
};

// Counts a stat up from zero the first time it scrolls into view
const CountUp = ({ value }) => {
  const ref = useRef(null);
  const m = String(value).match(/^([^\d]*)([\d.,]+)(.*)$/);
  const raw = m ? m[2].replace(/,/g, '') : '0';
  const target = parseFloat(raw);
  const commas = !!(m && m[2].includes(','));
  const decimals = raw.includes('.') ? raw.split('.')[1].length : 0;
  const fmt = (n) => (commas ? Math.round(n).toLocaleString('en-IN') : n.toFixed(decimals));
  const [shown, setShown] = useState(m ? fmt(0) : value);
  useEffect(() => {
    if (!m) return;
    const el = ref.current;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) { setShown(fmt(target)); return; }
    let raf;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / 1400);
        const eased = 1 - Math.pow(1 - t, 3);
        setShown(fmt(target * eased));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return <span ref={ref}>{m ? `${m[1]}${shown}${m[3]}` : value}</span>;
};

const onSpotMove = (e) => {
  const card = e.target.closest && e.target.closest('.ax-spot');
  if (!card) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty('--x', `${e.clientX - r.left}px`);
  card.style.setProperty('--y', `${e.clientY - r.top}px`);
};

/* =============================================================================
   SMALL BUILDING BLOCKS
============================================================================= */
const btnBase =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-[background,color,box-shadow,transform] duration-200 active:scale-[.98] disabled:opacity-50';
const btnGold = `${btnBase} bg-[#D4AF37] text-[#0A1430] hover:bg-[#E2C25A] shadow-[0_10px_30px_-10px_rgba(212,175,55,.7),inset_0_1px_0_rgba(255,255,255,.45)]`;
const btnGhostDark = `${btnBase} text-white ring-1 ring-inset ring-white/15 hover:ring-white/35 hover:bg-white/[.04]`;
const btnInk = `${btnBase} bg-[#0A1430] text-white hover:bg-[#16244D]`;
const btnOutline = `${btnBase} text-[#0A1430] ring-1 ring-inset ring-[#0A1430]/15 hover:ring-[#0A1430]/40 bg-white`;

const fieldDark =
  'w-full h-11 px-3.5 rounded-xl bg-white/[.04] ring-1 ring-inset ring-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-[#D4AF37]/70 transition';
const fieldLight =
  'w-full h-11 px-3.5 rounded-xl bg-white ring-1 ring-inset ring-[#E2E6EE] text-sm font-medium text-[#0A1430] focus:outline-none focus:ring-[#0A1430]/50 transition';

const TIER_STYLE = {
  Reach: 'bg-amber-50 text-amber-800 ring-amber-200',
  Match: 'bg-indigo-50 text-indigo-800 ring-indigo-200',
  Safe: 'bg-emerald-50 text-emerald-800 ring-emerald-200'
};

const ScoreRing = ({ value }) => {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 120 120" className="w-36 h-36 -rotate-90" aria-hidden="true">
      <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="8" />
      <circle
        cx="60" cy="60" r={r} fill="none" stroke={T.gold} strokeWidth="8" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c - (c * value) / 100}
        style={{ transition: 'stroke-dashoffset .6s cubic-bezier(.2,.7,.1,1)' }}
      />
    </svg>
  );
};

/* =============================================================================
   APP
============================================================================= */
export default function App() {
  useTailwindSafetyNet();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [selectedDemoPlan, setSelectedDemoPlan] = useState('Growth / Agency Pro (৳11,500/mo)');
  const [legalModal, setLegalModal] = useState(null);

  const [heroRole, setHeroRole] = useState('agencies');
  const [heroActionDone, setHeroActionDone] = useState(false);
  const [slaSeconds, setSlaSeconds] = useState(252);

  const [portalTab, setPortalTab] = useState('finder');
  const [studentDest, setStudentDest] = useState('South Korea');
  const [studentDegree, setStudentDegree] = useState('Bachelors');
  const [studentCgpa, setStudentCgpa] = useState(3.45);
  const [studentEnglish, setStudentEnglish] = useState('IELTS 6.5 / TOPIK 4');
  const [checkedDocs, setCheckedDocs] = useState({ transcripts: true, passport: true, english: true, sop: false, bank: true, police: false });
  const [profileSentPreview, setProfileSentPreview] = useState(false);
  const [portalRef, portalIn] = useInView(0.2);
  const cgpaTouched = useRef(false);

  // When the portal first scrolls into view, slide the CGPA from 2.50 to 3.45 (as in the Students film)
  useEffect(() => {
    if (!portalIn || cgpaTouched.current) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf;
    const start = performance.now();
    setStudentCgpa(2.5);
    const tick = (now) => {
      if (cgpaTouched.current) return;
      const t = Math.min(1, (now - start) / 1600);
      const eased = 1 - Math.pow(1 - t, 3);
      setStudentCgpa(Math.round((2.5 + 0.95 * eased) * 20) / 20);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [portalIn]);

  const [solutionTab, setSolutionTab] = useState('agencies');
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const [demoForm, setDemoForm] = useState({
    name: '',
    organization: '',
    buyerType: 'Study-Abroad Agency',
    teamSize: '4 – 10 Staff',
    phoneOrEmail: '',
    preferredSlot: 'Tomorrow, 11:30 AM (Dhaka time)'
  });
  const [demoSubmitted, setDemoSubmitted] = useState(false);

  // Live SLA countdown in the hero lead card
  useEffect(() => {
    if (heroActionDone) return;
    const t = setInterval(() => setSlaSeconds((s) => (s <= 1 ? 252 : s - 1)), 1000);
    return () => clearInterval(t);
  }, [heroActionDone]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen || demoModalOpen || legalModal ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileMenuOpen, demoModalOpen, legalModal]);

  // Close modals on Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setDemoModalOpen(false);
        setLegalModal(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const readinessScore = DOCUMENT_CHECKLIST_ITEMS.reduce((total, item) => (checkedDocs[item.id] ? total + item.weight : total), 0);

  const toggleDocItem = (id) => {
    setProfileSentPreview(false);
    setCheckedDocs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const openDemoWithContext = (planOrContext = 'Growth / Agency Pro (৳11,500/mo)', buyerType = 'Study-Abroad Agency') => {
    setSelectedDemoPlan(planOrContext);
    setDemoForm((prev) => ({ ...prev, buyerType }));
    setDemoSubmitted(false);
    setDemoModalOpen(true);
  };

  const handleDemoSubmit = (e) => {
    e.preventDefault();
    if (!demoForm.name.trim() || !demoForm.phoneOrEmail.trim()) return;
    setDemoSubmitted(true);
  };

  const formatPlanPrice = (monthlyBdt) => {
    const finalPrice = billingCycle === 'annual' ? Math.round(monthlyBdt * 0.8) : monthlyBdt;
    return '৳' + finalPrice.toLocaleString('en-IN');
  };

  const sla = `${String(Math.floor(slaSeconds / 60)).padStart(2, '0')}:${String(slaSeconds % 60).padStart(2, '0')}`;
  const sol = BUYER_SOLUTIONS[solutionTab];
  const cgpaPct = ((studentCgpa - 2.5) / 1.5) * 100;

  const navLinks = [
    { id: 'student-portal', label: 'Student Portal' },
    { id: 'solutions', label: 'Solutions' },
    { id: 'capabilities', label: 'Platform' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'faq', label: 'FAQ' }
  ];

  return (
    <div className="ax-root min-h-screen bg-[#F4F6FA] text-[#0A1430] antialiased selection:bg-[#D4AF37] selection:text-[#0A1430]">
      <GlobalStyles />

      {/* ===================================================================
          NAVIGATION — floating pill, slide-up link hover, full-screen mobile menu
      =================================================================== */}
      <header className="fixed inset-x-0 top-0 z-40 px-4 sm:px-6 pt-4">
        <nav
          aria-label="Main"
          className={`mx-auto max-w-[1180px] h-[60px] pl-5 pr-2 flex items-center justify-between rounded-full border text-white transition-[background,border-color,box-shadow] duration-300 ${
            scrolled ? 'bg-[#070D22]/90 backdrop-blur-xl border-white/10 shadow-[0_10px_40px_-12px_rgba(0,0,0,.6)]' : 'bg-white/[.02] backdrop-blur-sm border-white/[.09]'
          }`}
        >
          <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} aria-label="Astron home">
            <AstronLogo size="sm" />
          </a>

          <div className="hidden lg:flex items-center gap-8 text-[14px] text-slate-300">
            {navLinks.map((l) => (
              <button key={l.id} onClick={() => scrollToSection(l.id)} className="group relative h-5 overflow-hidden">
                <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-full">{l.label}</span>
                <span aria-hidden="true" className="absolute inset-0 translate-y-full text-[#F0DC9A] transition-transform duration-300 ease-out group-hover:translate-y-0">{l.label}</span>
              </button>
            ))}
          </div>

          <div className="hidden sm:flex items-center gap-2 lg:ml-0 ml-auto">
            <button onClick={() => scrollToSection('student-portal')} className="hidden md:block px-4 h-10 rounded-full text-[14px] text-slate-200 hover:bg-white/[.06] transition-colors">
              Try the portal
            </button>
            <button onClick={() => openDemoWithContext()} className={`${btnGold} h-11 px-5 text-[14px]`}>
              Book a demo
            </button>
          </div>

          <button
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden ml-2 w-11 h-11 grid place-items-center rounded-full bg-white/[.06]"
            aria-label="Open menu"
            aria-expanded={mobileMenuOpen}
          >
            <Menu className="w-5 h-5" />
          </button>
        </nav>
      </header>

      {mobileMenuOpen && (
        <div className="ax-fade fixed inset-0 z-50 bg-[#05091A]/95 backdrop-blur-xl text-white flex flex-col lg:hidden" role="dialog" aria-modal="true">
          <div className="px-6 pt-7 flex items-center justify-between">
            <AstronLogo size="sm" />
            <button onClick={() => setMobileMenuOpen(false)} className="w-11 h-11 grid place-items-center rounded-full bg-white/[.06]" aria-label="Close menu">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 flex flex-col justify-center px-8 gap-2">
            {navLinks.map((l, i) => (
              <button
                key={l.id}
                onClick={() => scrollToSection(l.id)}
                className="ax-rise text-left ax-display text-[40px] leading-[1.2] text-white/90 hover:text-[#F0DC9A]"
                style={{ animationDelay: `${0.05 + i * 0.05}s` }}
              >
                {l.label}
              </button>
            ))}
          </div>
          <div className="p-6">
            <button onClick={() => { setMobileMenuOpen(false); openDemoWithContext(); }} className={`${btnGold} w-full h-14 text-[16px]`}>
              Book a 15-minute demo
            </button>
          </div>
        </div>
      )}

      {/* ===================================================================
          HERO — centered: badge, gradient headline, two pills, video stage
      =================================================================== */}
      <section id="top" className="relative overflow-hidden bg-[#05091A] text-white ax-grain">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(55% 45% at 50% 0%, rgba(212,175,55,.20), transparent 70%), radial-gradient(40% 40% at 15% 70%, rgba(48,74,160,.28), transparent 70%), radial-gradient(40% 40% at 85% 75%, rgba(31,168,142,.14), transparent 70%)'
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none opacity-60"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
            maskImage: 'radial-gradient(ellipse 60% 50% at 50% 30%, black, transparent)',
            WebkitMaskImage: 'radial-gradient(ellipse 60% 50% at 50% 30%, black, transparent)'
          }}
        />

        <div className="relative min-h-[100svh] max-w-[1240px] mx-auto px-5 sm:px-8 pt-36 sm:pt-40 pb-16 flex flex-col items-center text-center">
          {/* badge */}
          <button
            onClick={() => scrollToSection('student-portal')}
            className="ax-rise group inline-flex items-center gap-3 pl-1.5 pr-4 h-9 rounded-full border border-white/[.12] bg-white/[.03] text-[13px] text-slate-300 hover:border-[#D4AF37]/50 transition-colors"
            style={{ animationDelay: '.05s' }}
          >
            <span className="px-2.5 h-6 inline-flex items-center rounded-full bg-[#D4AF37] text-[#0A1430] text-[12px] font-semibold">New</span>
            <span className="hidden sm:inline">Free Student Portal is live for Bangladeshi students</span>
            <span className="sm:hidden">Free Student Portal is live</span>
            <span className="inline-flex items-center gap-1 text-white">
              Try it <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>

          <h1
            className="ax-display ax-rise mt-8 max-w-[1000px] text-[42px] leading-[1.03] sm:text-[64px] lg:text-[80px] font-[650] bg-gradient-to-b from-white via-white to-slate-400 bg-clip-text text-transparent pb-2"
            style={{ animationDelay: '.15s' }}
          >
            Every inquiry, call and application, turned into revenue you can measure.
          </h1>

          <p className="ax-rise mt-6 max-w-[640px] text-[17px] sm:text-[19px] leading-[1.6] text-slate-400" style={{ animationDelay: '.25s' }}>
            WhatsApp, Messenger, 096 cloud calling, Bangla AI and your admissions or order pipeline in one calm workspace, built in Dhaka.
          </p>

          <div className="ax-rise mt-9 flex flex-wrap justify-center gap-3" style={{ animationDelay: '.35s' }}>
            <button onClick={() => openDemoWithContext()} className={`${btnGold} h-[52px] px-7 text-[15px]`}>
              Book a live demo
            </button>
            <button onClick={() => scrollToSection('workspace')} className={`${btnGhostDark} h-[52px] pl-6 pr-5 text-[15px] bg-white/[.04] backdrop-blur`}>
              See it in action <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* video stage — the three HyperFrames hero films, one per audience */}
          <div className="ax-rise mt-14 sm:mt-16 w-full max-w-[1080px]" style={{ animationDelay: '.5s' }}>
            <HeroVideoStage onExplore={(role) => { setHeroRole(role); setHeroActionDone(false); scrollToSection('workspace'); }} />
          </div>
        </div>
      </section>

      {/* ===================================================================
          LIVE WORKSPACE
      =================================================================== */}
      <section id="workspace" className="relative bg-[#05091A] text-white scroll-mt-20">
        <div className="relative max-w-[1240px] mx-auto px-5 sm:px-8 pt-10">
          <div className="text-center">
            <h2 className="ax-display text-[32px] sm:text-[44px] leading-[1.08] font-[620] bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent">Click around. It works.</h2>
            <p className="mt-3 text-[16px] text-slate-400">Pick your business and try the buttons in the workspace.</p>
          </div>
          <div className="relative mt-8">
            <div className="flex justify-center mb-5">
              <div role="tablist" aria-label="Preview workspace for" className="relative inline-flex p-1 rounded-full bg-white/[.05] ring-1 ring-white/10 backdrop-blur">
                <span
                  aria-hidden="true"
                  className="absolute top-1 bottom-1 rounded-full bg-white shadow transition-[left] duration-300 ease-out"
                  style={{ width: 'calc((100% - 8px) / 3)', left: `calc(4px + ${ROLE_TABS.findIndex((t) => t.id === heroRole)} * (100% - 8px) / 3)` }}
                />
                {ROLE_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={heroRole === tab.id}
                    onClick={() => { setHeroRole(tab.id); setHeroActionDone(false); }}
                    className={`relative z-10 w-[104px] sm:w-[120px] h-9 rounded-full text-[13px] font-medium transition-colors ${heroRole === tab.id ? 'text-[#0A1430]' : 'text-slate-300 hover:text-white'}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="relative rounded-t-[22px] p-[1px] bg-gradient-to-b from-white/25 via-white/10 to-transparent">
              <div className="rounded-t-[21px] bg-[#0B1533]/95 backdrop-blur-xl overflow-hidden shadow-[0_-30px_120px_-20px_rgba(212,175,55,.25)]">
                {/* window chrome */}
                <div className="h-11 px-4 flex items-center gap-3 border-b border-white/[.06]">
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                    <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                    <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                  </div>
                  <div className="mx-auto px-3 h-6 rounded-md bg-white/[.04] text-[11px] text-slate-400 flex items-center gap-1.5">
                    <Lock className="w-3 h-3" /> workspace.astron.systems
                  </div>
                  <div className="w-12" />
                </div>

                <div className="grid lg:grid-cols-[220px_1fr]">
                  {/* sidebar */}
                  <aside className="hidden lg:block border-r border-white/[.06] p-4 space-y-1 text-[13px] text-slate-400">
                    {[
                      { icon: MessageSquare, label: 'Inbox', count: 14 },
                      { icon: Layers, label: heroRole === 'smes' ? 'Orders' : 'Pipeline', active: true },
                      { icon: PhoneCall, label: '096 Calls', count: 3 },
                      { icon: Sparkles, label: 'AI replies' },
                      { icon: BarChart3, label: 'Reports' }
                    ].map((item) => (
                      <div key={item.label} className={`flex items-center gap-2.5 px-2.5 h-9 rounded-lg ${item.active ? 'bg-white/[.06] text-white' : ''}`}>
                        <item.icon className="w-4 h-4" />
                        <span className="flex-1">{item.label}</span>
                        {item.count && <span className="ax-num text-[11px] text-slate-500">{item.count}</span>}
                      </div>
                    ))}
                  </aside>

                  <div className="p-5 sm:p-8 min-h-[360px]">
                    {/* ---------- AGENCIES ---------- */}
                    {heroRole === 'agencies' && (
                      <div key="ag" className="grid xl:grid-cols-[1.25fr_1fr] gap-5">
                        <div className="ax-arrive rounded-2xl bg-gradient-to-b from-white/[.07] to-white/[.02] ring-1 ring-white/10 p-5 sm:p-6">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#F0DC9A] to-[#D4AF37] text-[#0A1430] grid place-items-center font-semibold">FS</div>
                              <div>
                                <div className="text-[15px] font-semibold text-white">Farhan Sadik</div>
                                <div className="text-[12.5px] text-slate-400">BSc Computer Science, Fall 2027</div>
                              </div>
                            </div>
                            <span className="shrink-0 px-2.5 h-6 inline-flex items-center rounded-full bg-[#D4AF37]/15 text-[#F0DC9A] text-[11.5px] font-medium">New from portal</span>
                          </div>

                          <dl className="mt-6 grid grid-cols-3 gap-px rounded-xl overflow-hidden bg-white/[.06]">
                            {[
                              ['CGPA', '3.68'],
                              ['IELTS', '6.5'],
                              ['Readiness', '94%']
                            ].map(([k, v]) => (
                              <div key={k} className="bg-[#0B1533] px-3 py-3">
                                <dt className="text-[11px] text-slate-500">{k}</dt>
                                <dd className="ax-num ax-display-sm text-[22px] text-white mt-0.5">{v}</dd>
                              </div>
                            ))}
                          </dl>

                          <div className="mt-4 text-[12.5px] text-slate-400 leading-relaxed">
                            Shortlisted Hanyang University, South Korea. Bank solvency verified at ৳18.5L.
                          </div>

                          <div className="mt-5 flex flex-wrap gap-2">
                            <button onClick={() => setHeroActionDone(true)} className={`${btnBase} h-9 px-4 text-[13px] ${heroActionDone ? 'bg-[#1FA88E]/20 text-[#7FE0CB]' : 'bg-[#1FA88E] text-white hover:bg-[#23BFA2]'}`}>
                              {heroActionDone ? <Check className="w-3.5 h-3.5" /> : <MessageSquare className="w-3.5 h-3.5" />}
                              {heroActionDone ? 'WhatsApp intro sent' : 'Send WhatsApp intro'}
                            </button>
                            <button onClick={() => setHeroActionDone(true)} className={`${btnGhostDark} h-9 px-4 text-[13px]`}>
                              <PhoneCall className="w-3.5 h-3.5 text-[#D4AF37]" />
                              Call on 096
                            </button>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="rounded-2xl ring-1 ring-white/10 p-5">
                            <div className="text-[12px] text-slate-400">Response deadline</div>
                            <div className={`ax-num ax-display mt-1 text-[48px] leading-none ${heroActionDone ? 'text-[#7FE0CB]' : 'text-white'}`}>
                              {heroActionDone ? 'Met' : sla}
                            </div>
                            <div className="mt-3 h-1 rounded-full bg-white/[.06] overflow-hidden">
                              <div className="h-full bg-[#D4AF37] transition-[width] duration-1000 ease-linear" style={{ width: heroActionDone ? '100%' : `${(slaSeconds / 900) * 100}%` }} />
                            </div>
                            <div className="mt-3 text-[12px] text-slate-500">Assigned to Sadia Rahman. Supervisor alerted at 0:00.</div>
                          </div>
                          <div className="rounded-2xl ring-1 ring-white/10 p-5 text-[12.5px] text-slate-400 space-y-2.5">
                            {['Lead captured from University Finder', 'Profile matched to your Korea desk', heroActionDone ? 'Contacted, call auto-logged' : 'Waiting for first contact'].map((s, i) => (
                              <div key={s} className="flex items-center gap-2.5">
                                <span className={`w-1.5 h-1.5 rounded-full ${i < 2 || heroActionDone ? 'bg-[#1FA88E]' : 'bg-white/20'}`} />
                                {s}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ---------- UNIVERSITIES ---------- */}
                    {heroRole === 'universities' && (
                      <div key="un" className="ax-arrive space-y-5">
                        <div className="flex flex-wrap items-end justify-between gap-3">
                          <div>
                            <div className="text-[12px] text-slate-400">Fall 2027 intake</div>
                            <div className="ax-display-sm text-[22px] text-white">Admissions funnel, 3 campuses</div>
                          </div>
                          <span className="text-[12px] text-[#7FE0CB] inline-flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-[#1FA88E]" />Synced</span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {[
                            { stage: 'Inquiries', count: '1,240', w: 100 },
                            { stage: 'Docs verified', count: '618', w: 50, active: true },
                            { stage: 'Offers issued', count: '412', w: 33 },
                            { stage: 'Tuition paid', count: '329', w: 27 }
                          ].map((st) => (
                            <div key={st.stage} className={`rounded-2xl p-4 ring-1 ${st.active ? 'ring-[#D4AF37]/60 bg-[#D4AF37]/[.08]' : 'ring-white/10'}`}>
                              <div className="text-[12px] text-slate-400">{st.stage}</div>
                              <div className="ax-num ax-display text-[34px] text-white mt-1">{st.count}</div>
                              <div className="mt-3 h-1 rounded-full bg-white/[.06]"><div className="h-full rounded-full bg-[#D4AF37]" style={{ width: `${st.w}%` }} /></div>
                            </div>
                          ))}
                        </div>
                        <div className="rounded-2xl ring-1 ring-white/10 p-5 flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <div className="text-[14px] font-semibold text-white">Nusrat Jahan, BBA Honours</div>
                            <div className="text-[12.5px] text-slate-400 mt-0.5">Dhanmondi campus. Officer M. Karim, average response 9 minutes.</div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-[12.5px] text-[#7FE0CB] inline-flex items-center gap-1"><Check className="w-3.5 h-3.5" />Transcripts verified</span>
                            <button onClick={() => setHeroActionDone(true)} className={`${heroActionDone ? `${btnBase} bg-[#1FA88E]/20 text-[#7FE0CB]` : btnGold} h-9 px-4 text-[13px]`}>
                              {heroActionDone ? 'Offer letter sent' : 'Send offer letter'}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ---------- SMES ---------- */}
                    {heroRole === 'smes' && (
                      <div key="sm" className="ax-arrive grid xl:grid-cols-[1.3fr_1fr] gap-5">
                        <div className="rounded-2xl ring-1 ring-white/10 p-5 space-y-3 text-[13.5px]">
                          <div className="flex items-center justify-between text-[12px] text-slate-400">
                            <span>WhatsApp, Uttara customer</span>
                            <span className="inline-flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-[#1FA88E]" />096-11-880210 live</span>
                          </div>
                          <div className="bg-white/[.06] text-slate-200 px-4 py-3 rounded-2xl rounded-tl-md max-w-[85%]">
                            Vaiya, Uttara te ajke delivery hobe? Cash on delivery dite chai.
                          </div>
                          <div className="ml-auto max-w-[88%] bg-[#D4AF37]/[.12] ring-1 ring-[#D4AF37]/25 text-slate-100 px-4 py-3 rounded-2xl rounded-tr-md">
                            <div className="text-[11px] text-[#F0DC9A] mb-1">Astron AI replied in 0.8s</div>
                            Ji sir! Uttara te next-day COD delivery available (৳60). Apnar order #7812 confirm kore Steadfast-e book korchi.
                          </div>
                        </div>
                        <div className="rounded-2xl ring-1 ring-white/10 p-5 flex flex-col justify-between gap-5">
                          <div>
                            <div className="text-[12px] text-slate-400">Order #7812</div>
                            <div className="ax-num ax-display text-[44px] leading-none text-white mt-1">৳3,200</div>
                            <div className="text-[12.5px] text-slate-400 mt-2">Cash on delivery. Linked to the Meta ad that brought this customer.</div>
                          </div>
                          <button onClick={() => setHeroActionDone(true)} className={`${heroActionDone ? `${btnBase} bg-[#1FA88E]/20 text-[#7FE0CB]` : btnGold} h-11 px-5 text-[13.5px] w-full`}>
                            <Truck className="w-4 h-4" />
                            {heroActionDone ? 'Booked, Steadfast #SF-4092' : 'Book with Steadfast'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          INTEGRATIONS + PROOF
      =================================================================== */}
      <section className="bg-white border-b border-[#E2E6EE]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-10 flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-12">
          <p className="text-[14px] text-[#5A6478] shrink-0 max-w-[220px]">Works with the tools Bangladeshi teams already use</p>
          <div className="ax-marquee-wrap relative flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
            <div className="ax-marquee flex w-max gap-12 text-[17px] font-semibold text-[#0A1430]/70 ax-display-sm">
              {[...INTEGRATIONS, ...INTEGRATIONS].map((n, i) => (
                <span key={i} aria-hidden={i >= INTEGRATIONS.length} className="whitespace-nowrap hover:text-[#0A1430] transition-colors">{n}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 grid sm:grid-cols-3 border-t border-[#E2E6EE]">
          {Object.values(BUYER_SOLUTIONS).map((s, i) => (
            <div key={s.label} className={`py-10 sm:py-14 ${i > 0 ? 'sm:pl-10 sm:border-l border-t sm:border-t-0 border-[#E2E6EE]' : ''}`}>
              <div className="ax-display ax-num text-[56px] sm:text-[64px] leading-none text-[#0A1430]"><CountUp value={s.statValue} /></div>
              <div className="mt-3 text-[15px] text-[#5A6478] max-w-[260px]">{s.statLabel}, {s.audience}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ===================================================================
          STUDENT PORTAL
      =================================================================== */}
      <section id="student-portal" className="py-24 lg:py-32 scroll-mt-16">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="grid lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-20 items-end">
            <Reveal className="ax-display text-[38px] sm:text-[54px] leading-[1.04] font-[620]" text="A free portal for students. A steady stream of ready applicants for you." />
            <p className="text-[17px] leading-[1.65] text-[#5A6478] max-w-[520px]">
              Students shortlist universities abroad and check their documents at no cost. When they ask for help, partner agencies and universities receive the full profile, already scored, inside Astron. Try both tools below.
            </p>
          </div>

          <div ref={portalRef} className={`mt-14 rounded-[28px] bg-white ring-1 ring-[#E2E6EE] shadow-[0_40px_80px_-40px_rgba(10,20,48,.25)] overflow-hidden ${portalIn ? 'ax-in' : ''}`}>
            <div className="px-5 sm:px-8 pt-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E6EE]">
              <div role="tablist" className="flex gap-6 -mb-px">
                {[
                  { id: 'finder', label: 'University Finder', short: 'Finder', icon: Search },
                  { id: 'checker', label: 'Document Readiness', short: 'Documents', icon: FileCheck }
                ].map((t) => (
                  <button
                    key={t.id}
                    role="tab"
                    aria-selected={portalTab === t.id}
                    onClick={() => setPortalTab(t.id)}
                    className={`pb-4 inline-flex items-center gap-2 whitespace-nowrap text-[15px] font-medium border-b-2 transition-colors ${
                      portalTab === t.id ? 'border-[#0A1430] text-[#0A1430]' : 'border-transparent text-[#5A6478] hover:text-[#0A1430]'
                    }`}
                  >
                    <t.icon className="w-4 h-4" />
                    <span className="sm:hidden">{t.short}</span>
                    <span className="hidden sm:inline">{t.label}</span>
                    {t.id === 'checker' && <span className="ax-num text-[12px] px-2 py-0.5 rounded-full bg-[#F4F6FA]">{readinessScore}%</span>}
                  </button>
                ))}
              </div>
              <span className="hidden sm:block pb-4 text-[13px] text-[#5A6478]">Free for students, always</span>
            </div>

            {/* FINDER */}
            {portalTab === 'finder' && (
              <div className="grid lg:grid-cols-[380px_1fr]">
                <div className="p-6 sm:p-8 bg-[#F4F6FA]/60 lg:border-r border-[#E2E6EE] space-y-6">
                  <div>
                    <label htmlFor="dest" className="block text-[13px] text-[#5A6478] mb-2">Where do you want to study?</label>
                    <select id="dest" value={studentDest} onChange={(e) => setStudentDest(e.target.value)} className={fieldLight}>
                      {Object.keys(UNIVERSITY_DATABASE).map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-[1fr_1.3fr] gap-3">
                    <div>
                      <label htmlFor="deg" className="block text-[13px] text-[#5A6478] mb-2">Degree</label>
                      <select id="deg" value={studentDegree} onChange={(e) => setStudentDegree(e.target.value)} className={fieldLight}>
                        <option value="Bachelors">Bachelors</option>
                        <option value="Masters">Masters / MBA</option>
                        <option value="Language / Pathway">Language / Foundation</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="eng" className="block text-[13px] text-[#5A6478] mb-2">Language test</label>
                      <select id="eng" value={studentEnglish} onChange={(e) => setStudentEnglish(e.target.value)} className={fieldLight}>
                        <option value="IELTS 6.5 / TOPIK 4">IELTS 6.5 / TOPIK 4</option>
                        <option value="IELTS 6.0 / PTE 55">IELTS 6.0 / PTE 55</option>
                        <option value="MOI Certificate">MOI certificate</option>
                        <option value="Test Pending">Test pending</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-baseline justify-between mb-3">
                      <label htmlFor="cgpa" className="text-[13px] text-[#5A6478]">Your CGPA</label>
                      <span className="ax-num ax-display-sm text-[26px] text-[#0A1430]">{studentCgpa.toFixed(2)}<span className="text-[14px] text-[#5A6478]"> / 4.00</span></span>
                    </div>
                    <input
                      id="cgpa" type="range" min="2.50" max="4.00" step="0.05" value={studentCgpa}
                      onChange={(e) => { cgpaTouched.current = true; setStudentCgpa(parseFloat(e.target.value)); }}
                      className="ax-range w-full" style={{ '--p': `${cgpaPct}%` }}
                    />
                    <div className="ax-num flex justify-between text-[11.5px] text-[#5A6478] mt-2"><span>2.50</span><span>3.25</span><span>4.00</span></div>
                  </div>
                  <button onClick={() => setPortalTab('checker')} className={`${btnInk} w-full h-12 text-[14px]`}>
                    Check my documents next
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="ax-display-sm text-[22px]">Your matches in {studentDest}</h3>
                    <p className="text-[13px] text-[#5A6478]">{studentDegree}, CGPA {studentCgpa.toFixed(2)}, {studentEnglish}</p>
                  </div>
                  <ul className="mt-6 divide-y divide-[#E2E6EE] border-y border-[#E2E6EE]">
                    {UNIVERSITY_DATABASE[studentDest].map((uni, idx) => {
                      const eligible = studentCgpa >= uni.minCgpa;
                      return (
                        <li key={`${studentDest}-${uni.name}`} className="ax-drop py-5 grid sm:grid-cols-[1fr_auto] gap-3 sm:gap-8" style={{ '--i': idx }}>
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h4 className="text-[16px] font-semibold">{uni.name}</h4>
                              <span className={`ax-sticker px-2.5 h-6 items-center rounded-md text-[12px] font-semibold ring-1 ring-inset ${TIER_STYLE[uni.tier]}`} style={{ '--i': idx }}>{uni.tier}</span>
                            </div>
                            <div className="mt-1.5 text-[13px] text-[#5A6478]">
                              {uni.intake}. <span className="text-[#0A1430]">{uni.scholarship}</span>
                            </div>
                            <div className={`mt-2 text-[13px] inline-flex items-center gap-1.5 ${eligible ? 'text-[#13836E]' : 'text-amber-700'}`}>
                              {eligible ? <CheckCircle2 className="w-3.5 h-3.5" /> : <span className="w-3.5 h-3.5 rounded-full ring-1 ring-current" />}
                              {eligible ? `Meets the ${uni.minCgpa.toFixed(2)} minimum CGPA` : `Needs ${uni.minCgpa.toFixed(2)} CGPA, consider a pathway`}
                            </div>
                          </div>
                          <div className="sm:text-right">
                            <div className="ax-num text-[15px] font-semibold">{uni.tuitionBdt}</div>
                            <div className="ax-num text-[12.5px] text-[#5A6478]">{uni.tuitionUsd}</div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="mt-4 text-[12.5px] text-[#5A6478]">Guidance based on typical admission thresholds. The university makes the final decision.</p>
                </div>
              </div>
            )}

            {/* CHECKER */}
            {portalTab === 'checker' && (
              <div className="grid lg:grid-cols-[1fr_400px]">
                <div className="p-6 sm:p-8">
                  <h3 className="ax-display-sm text-[22px]">Documents for {studentDest}, {studentDegree}</h3>
                  <p className="text-[13.5px] text-[#5A6478] mt-1">Tick what you already have. Your score updates instantly.</p>
                  <div className="mt-6 space-y-2">
                    {DOCUMENT_CHECKLIST_ITEMS.map((doc) => {
                      const on = !!checkedDocs[doc.id];
                      return (
                        <button
                          key={doc.id} type="button" role="checkbox" aria-checked={on}
                          onClick={() => toggleDocItem(doc.id)}
                          className={`w-full text-left px-4 py-3.5 rounded-2xl flex items-center gap-4 ring-1 ring-inset transition-colors ${
                            on ? 'bg-[#1FA88E]/[.06] ring-[#1FA88E]/30' : 'bg-white ring-[#E2E6EE] hover:ring-[#0A1430]/25'
                          }`}
                        >
                          <span className={`w-6 h-6 rounded-lg grid place-items-center shrink-0 transition-colors ${on ? 'bg-[#1FA88E] text-white' : 'ring-1 ring-inset ring-[#C9D0DC]'}`}>
                            {on && <Check className="w-4 h-4" />}
                          </span>
                          <span className="flex-1 min-w-0">
                            <span className="block text-[14.5px] font-medium">{doc.label}</span>
                            <span className="block text-[12.5px] text-[#5A6478] mt-0.5">{doc.note}</span>
                          </span>
                          <span className="ax-num text-[13px] text-[#5A6478] shrink-0">+{doc.weight}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="relative bg-[#0A1430] text-white p-6 sm:p-8 flex flex-col ax-grain overflow-hidden">
                  <div className="relative flex items-center gap-6">
                    <div className="relative">
                      <ScoreRing value={readinessScore} />
                      <div className="absolute inset-0 grid place-items-center">
                        <span className="ax-num ax-display text-[40px]">{readinessScore}<span className="text-[18px] text-slate-400">%</span></span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[13px] text-slate-400">Readiness</div>
                      <div className={`ax-display-sm text-[22px] mt-1 ${readinessScore >= 80 ? 'text-[#7FE0CB]' : 'text-[#F0DC9A]'}`}>
                        {readinessScore >= 80 ? 'Ready to apply' : 'A few documents to go'}
                      </div>
                    </div>
                  </div>

                  <p className="relative mt-8 text-[14px] leading-[1.65] text-slate-300">
                    When a student asks for help, Astron sends their {studentDest} shortlist, CGPA {studentCgpa.toFixed(2)} and {readinessScore}% readiness score straight to a verified partner agency’s queue.
                  </p>

                  <div className="relative mt-auto pt-8 space-y-3">
                    <button onClick={() => setProfileSentPreview(true)} className={`${profileSentPreview ? `${btnBase} bg-[#1FA88E]/20 text-[#7FE0CB]` : btnGold} w-full h-12 text-[14px]`}>
                      {profileSentPreview ? <><Check className="w-4 h-4" />Sent to partner agency</> : 'Preview the agency handoff'}
                    </button>
                    {profileSentPreview && (
                      <p className="ax-arrive text-[13px] text-slate-300 text-center">
                        Run an agency?{' '}
                        <button onClick={() => openDemoWithContext()} className="text-white underline underline-offset-4 decoration-[#D4AF37]">Book a demo</button>{' '}
                        to receive leads like this.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===================================================================
          SOLUTIONS
      =================================================================== */}
      <section id="solutions" className="py-24 lg:py-32 bg-white border-y border-[#E2E6EE] scroll-mt-16">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <Reveal className="ax-display text-[38px] sm:text-[54px] leading-[1.04] font-[620] max-w-[720px]" text="One platform, shaped around how your team actually works." />
            <div role="tablist" className="inline-flex p-1 rounded-full bg-[#F4F6FA] ring-1 ring-[#E2E6EE] self-start lg:self-auto">
              {Object.entries(BUYER_SOLUTIONS).map(([id, s]) => (
                <button
                  key={id} role="tab" aria-selected={solutionTab === id}
                  onClick={() => setSolutionTab(id)}
                  className={`px-4 h-10 rounded-full text-[14px] font-medium whitespace-nowrap inline-flex items-center gap-2 transition-all ${
                    solutionTab === id ? 'bg-[#0A1430] text-white shadow' : 'text-[#5A6478] hover:text-[#0A1430]'
                  }`}
                >
                  <s.icon className="w-4 h-4" />
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div key={solutionTab} className="ax-arrive mt-14 grid lg:grid-cols-[1fr_1.15fr] gap-12 lg:gap-20">
            <div>
              <h3 className="ax-display-sm text-[28px] sm:text-[32px] leading-[1.18]">{sol.title}</h3>
              <p className="mt-5 text-[16px] leading-[1.7] text-[#5A6478]">{sol.summary}</p>

              <div className="mt-10">
                <div className="text-[14px] font-semibold">What goes away</div>
                <ul className="mt-4 space-y-3">
                  {sol.painPoints.map((p) => (
                    <li key={p} className="flex gap-3 text-[15px] text-[#5A6478] leading-[1.6]">
                      <X className="w-4 h-4 mt-1 shrink-0 text-rose-400" />
                      <span className="line-through decoration-rose-300/60 decoration-1">{p}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-6">
                <div>
                  <div className="ax-display ax-num text-[52px] leading-none text-[#0A1430]">{sol.statValue}</div>
                  <div className="text-[13.5px] text-[#5A6478] mt-1">{sol.statLabel}</div>
                </div>
                <button
                  onClick={() =>
                    openDemoWithContext(
                      solutionTab === 'universities' ? 'Enterprise / University (৳22,000+/mo)' : 'Growth / Agency Pro (৳11,500/mo)',
                      solutionTab === 'agencies' ? 'Study-Abroad Agency' : solutionTab === 'universities' ? 'University / Institution' : 'SME / E-Commerce'
                    )
                  }
                  className={`${btnInk} h-12 px-6 text-[14px]`}
                >
                  See it with your workflow
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {sol.outcomes.map((o) => (
                <div key={o.title} className="group p-6 sm:p-7 rounded-[22px] bg-[#F4F6FA] ring-1 ring-inset ring-[#E2E6EE] flex gap-5">
                  <div className="w-11 h-11 rounded-2xl bg-white ring-1 ring-[#E2E6EE] grid place-items-center shrink-0 text-[#0A1430]">
                    <o.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-[18px] font-semibold">{o.title}</h4>
                    <p className="mt-2 text-[15px] leading-[1.65] text-[#5A6478]">{o.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          CAPABILITIES — bento, sizes follow importance
      =================================================================== */}
      <section id="capabilities" className="relative py-24 lg:py-32 bg-[#060C1F] text-white overflow-hidden ax-grain scroll-mt-16">
        <div className="ax-blob w-[520px] h-[520px] -left-40 top-20 bg-[#2A4BA8]/30" aria-hidden="true" />
        <div className="ax-blob w-[460px] h-[460px] right-[-120px] bottom-10 bg-[#D4AF37]/20" style={{ animationDelay: '-6s' }} aria-hidden="true" />
        <div className="relative max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="grid lg:grid-cols-[1.1fr_1fr] gap-8 lg:gap-20 items-end">
            <Reveal className="ax-display text-[38px] sm:text-[54px] leading-[1.04] font-[620]" text="Five subscriptions, replaced by one calm workspace." />
            <p className="text-[17px] leading-[1.65] text-slate-400 max-w-[500px]">
              Messaging, cloud calling, AI replies and local Bangladeshi integrations work together out of the box. No stitching tools together.
            </p>
          </div>

          <div className="mt-14 grid md:grid-cols-6 gap-4" onMouseMove={onSpotMove}>
            {/* Inbox — large */}
            <div className="md:col-span-4 ax-spot rounded-[24px] ring-1 ring-white/10 transition-[box-shadow] hover:ring-white/20 bg-gradient-to-br from-white/[.06] to-white/[.01] p-7 sm:p-9 flex flex-col lg:flex-row gap-8">
              <div className="lg:max-w-[300px]">
                <MessageSquare className="w-5 h-5 text-[#D4AF37]" />
                <h3 className="ax-display-sm text-[24px] mt-5">One shared inbox</h3>
                <p className="mt-3 text-[15px] leading-[1.65] text-slate-400">WhatsApp Cloud API, Messenger, Instagram and website inquiries in one team inbox, with collision detection so two agents never reply to the same person.</p>
              </div>
              <InboxScene />
            </div>

            {/* Calls */}
            <div className="md:col-span-2 ax-spot rounded-[24px] ring-1 ring-white/10 transition-[box-shadow] hover:ring-white/20 p-7 sm:p-9 flex flex-col">
              <PhoneCall className="w-5 h-5 text-[#D4AF37]" />
              <h3 className="ax-display-sm text-[24px] mt-5">096 call center in the browser</h3>
              <p className="mt-3 text-[15px] leading-[1.65] text-slate-400">IVR greetings, call queues and automatic recording. No desk phones.</p>
              <div className="mt-auto pt-8 flex items-end gap-[3px] h-14" aria-hidden="true">
                {[30, 55, 40, 75, 50, 90, 60, 35, 70, 45, 85, 55, 30, 65, 40, 20].map((h, i) => (
                  <span key={i} className="flex-1 rounded-full bg-[#D4AF37]/70 ax-bar" style={{ height: `${Math.round(h * 0.56)}px`, animationDelay: `${(i % 8) * 0.11}s` }} />
                ))}
              </div>
            </div>

            {[
              { icon: Sparkles, title: 'Bangla and Banglish AI', desc: 'Trained on your FAQs, university criteria or catalog. Replies instantly and hands hard cases to staff.' },
              { icon: Layers, title: 'Pipelines for any process', desc: 'Kanban or table views for visa stages, applications, appointments or orders.' },
              { icon: Truck, title: 'Couriers and payments', desc: 'Pathao, Steadfast and RedX with live tracking. bKash and SSLCommerz links in chat.' }
            ].map((f) => (
              <div key={f.title} className="md:col-span-2 ax-spot rounded-[24px] ring-1 ring-white/10 transition-[box-shadow] hover:ring-white/20 p-7 sm:p-8">
                <f.icon className="w-5 h-5 text-[#D4AF37]" />
                <h3 className="ax-display-sm text-[21px] mt-5">{f.title}</h3>
                <p className="mt-3 text-[14.5px] leading-[1.65] text-slate-400">{f.desc}</p>
              </div>
            ))}

            {/* Analytics — wide */}
            <div className="md:col-span-6 ax-spot rounded-[24px] ring-1 ring-white/10 transition-[box-shadow] hover:ring-white/20 p-7 sm:p-9 grid lg:grid-cols-[1fr_1.4fr] gap-8 items-center">
              <div>
                <BarChart3 className="w-5 h-5 text-[#D4AF37]" />
                <h3 className="ax-display-sm text-[24px] mt-5">Know which ad paid for itself</h3>
                <p className="mt-3 text-[15px] leading-[1.65] text-slate-400 max-w-[440px]">Every enrolled student or delivered order is traced back to the Facebook campaign that started it, alongside agent response times and call KPIs.</p>
              </div>
              <div className="grid grid-cols-3 gap-px rounded-2xl overflow-hidden bg-white/[.07]">
                {[
                  ['Cost per enrolment', '৳1,840'],
                  ['Median first reply', '3m 10s'],
                  ['Calls answered', '96%']
                ].map(([k, v]) => (
                  <div key={k} className="bg-[#060C1F] p-5">
                    <div className="text-[12px] text-slate-500">{k}</div>
                    <div className="ax-num ax-display text-[28px] sm:text-[34px] mt-1"><CountUp value={v} /></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          PRICING
      =================================================================== */}
      <section id="pricing" className="py-24 lg:py-32 scroll-mt-16">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div>
              <Reveal className="ax-display text-[38px] sm:text-[54px] leading-[1.04] font-[620] max-w-[780px]" text="Clear prices in taka. No platform surprises." />
              <p className="mt-5 text-[17px] text-[#5A6478] max-w-[520px] leading-[1.65]">Start lean, then add seats, 096 lines and AI capacity as your volume grows.</p>
            </div>
            <div className="inline-flex p-1 rounded-full bg-white ring-1 ring-[#E2E6EE] self-start lg:self-auto">
              <button onClick={() => setBillingCycle('monthly')} className={`px-5 h-10 rounded-full text-[14px] font-medium transition-all ${billingCycle === 'monthly' ? 'bg-[#0A1430] text-white' : 'text-[#5A6478]'}`}>Monthly</button>
              <button onClick={() => setBillingCycle('annual')} className={`px-5 h-10 rounded-full text-[14px] font-medium transition-all inline-flex items-center gap-2 ${billingCycle === 'annual' ? 'bg-[#0A1430] text-white' : 'text-[#5A6478]'}`}>
                Annual <span className={`text-[12px] ${billingCycle === 'annual' ? 'text-[#F0DC9A]' : 'text-[#13836E]'}`}>save 20%</span>
              </button>
            </div>
          </div>

          <div className="mt-14 grid lg:grid-cols-3 gap-5 items-stretch">
            {[
              {
                name: 'Starter', for: 'Small agencies and new online stores', price: 4500, setup: '+ ৳10,000 one-time setup and staff training',
                features: ['Up to 3 team seats', '3 connected channels (WhatsApp, Facebook, Instagram)', 'Lead and order CRM with customer profiles', 'One-click Steadfast and Pathao booking'],
                cta: 'Start with Starter', onClick: () => openDemoWithContext(`Starter (${formatPlanPrice(4500)}/mo)`, 'SME / E-Commerce')
              },
              {
                name: 'Growth', for: 'Agencies and scaling teams', price: 11500, setup: '+ ৳15,000 onboarding, IVR and CRM migration', featured: true,
                features: ['Up to 10 seats with supervisor KPI views', '096 call center, browser dialer and recording', 'Priority Student Portal leads', 'Bangla and Banglish AI replies with human handoff', 'Meta Conversions API, SSLCommerz and bKash links'],
                cta: 'Book a Growth demo', onClick: () => openDemoWithContext(`Growth / Agency Pro (${formatPlanPrice(11500)}/mo)`, 'Study-Abroad Agency')
              },
              {
                name: 'Enterprise', for: 'Universities and multi-branch groups', price: 22000, plus: true, setup: '+ custom deployment and ERP / portal integration',
                features: ['20+ seats with branch-level permissions', 'Full Astron Admit admissions and document matrix', 'University portal, ERP and accounting webhooks', 'Dedicated account engineer, 99.9% uptime SLA'],
                cta: 'Request a proposal', onClick: () => openDemoWithContext(`Enterprise / University (${formatPlanPrice(22000)}+/mo)`, 'University / Institution')
              }
            ].map((p) => (
              <div
                key={p.name}
                className={`relative rounded-[26px] p-8 flex flex-col ${
                  p.featured ? 'bg-[#0A1430] text-white shadow-[0_40px_80px_-30px_rgba(10,20,48,.55)] ax-grain overflow-hidden' : 'bg-white ring-1 ring-[#E2E6EE]'
                }`}
              >
                {p.featured && <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />}
                <div className="relative flex items-center justify-between">
                  <h3 className="ax-display-sm text-[22px]">{p.name}</h3>
                  {p.featured && <span className="text-[12px] px-2.5 h-6 inline-flex items-center rounded-full bg-[#D4AF37] text-[#0A1430] font-semibold">Most chosen</span>}
                </div>
                <p className={`relative mt-1 text-[14px] ${p.featured ? 'text-slate-400' : 'text-[#5A6478]'}`}>{p.for}</p>
                <div className="relative mt-8 flex items-baseline gap-1.5">
                  <span className="ax-num ax-display text-[52px] leading-none">{formatPlanPrice(p.price)}{p.plus && '+'}</span>
                  <span className={`text-[14px] ${p.featured ? 'text-slate-400' : 'text-[#5A6478]'}`}>/ month</span>
                </div>
                <p className={`relative mt-3 text-[13px] ${p.featured ? 'text-[#F0DC9A]' : 'text-[#5A6478]'}`}>{p.setup}</p>
                <ul className={`relative mt-8 pt-8 space-y-3.5 border-t text-[14.5px] flex-1 ${p.featured ? 'border-white/10 text-slate-200' : 'border-[#E2E6EE] text-[#0A1430]'}`}>
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-3">
                      <Check className={`w-4 h-4 mt-0.5 shrink-0 ${p.featured ? 'text-[#D4AF37]' : 'text-[#13836E]'}`} />
                      {f}
                    </li>
                  ))}
                </ul>
                <button onClick={p.onClick} className={`relative mt-10 w-full h-12 text-[14px] ${p.featured ? btnGold : btnOutline}`}>{p.cta}</button>
              </div>
            ))}
          </div>

          <div className="mt-6 px-6 py-5 rounded-2xl bg-white ring-1 ring-[#E2E6EE] flex gap-4 text-[14px] text-[#5A6478] leading-[1.6]">
            <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 text-[#0A1430]" />
            <p>
              <span className="text-[#0A1430] font-medium">Usage is billed at cost, with a live wallet.</span> Outgoing 096 calls run about ৳0.45–0.55 per minute, masking SMS about ৳0.40–0.70 each, plus Meta’s official WhatsApp conversation fees.
            </p>
          </div>
        </div>
      </section>

      {/* ===================================================================
          FAQ
      =================================================================== */}
      <section id="faq" className="py-24 lg:py-32 bg-white border-t border-[#E2E6EE] scroll-mt-16">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 grid lg:grid-cols-[1fr_1.5fr] gap-12 lg:gap-20">
          <div className="lg:sticky lg:top-28 self-start">
            <Reveal className="ax-display text-[38px] sm:text-[48px] leading-[1.05] font-[620]" text="Questions owners ask before switching." />
            <p className="mt-5 text-[16px] text-[#5A6478] leading-[1.65]">
              Something else on your mind?{' '}
              <a href="mailto:rahmansaem@gmail.com" className="text-[#0A1430] underline underline-offset-4 decoration-[#D4AF37]">Email the team</a>.
            </p>
          </div>
          <div className="divide-y divide-[#E2E6EE] border-y border-[#E2E6EE]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.q}>
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-6 text-left flex items-center justify-between gap-6"
                  >
                    <span className="text-[17px] sm:text-[18px] font-medium">{item.q}</span>
                    <span className={`w-8 h-8 rounded-full grid place-items-center shrink-0 transition-colors ${isOpen ? 'bg-[#0A1430] text-white' : 'ring-1 ring-[#E2E6EE]'}`}>
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>
                  <div className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                    <div className="overflow-hidden">
                      <p className="pb-6 pr-12 text-[15.5px] leading-[1.7] text-[#5A6478]">{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================
          FINAL CTA
      =================================================================== */}
      <section className="px-5 sm:px-8 pb-6 bg-white">
        <div className="relative max-w-[1240px] mx-auto rounded-[32px] bg-[#060C1F] text-white overflow-hidden ax-grain px-6 sm:px-14 py-16 sm:py-24">
          <div className="absolute -right-40 -bottom-56 w-[640px] h-[640px] rounded-full pointer-events-none" style={{ background: 'radial-gradient(closest-side, rgba(212,175,55,.35), transparent)' }} />
          <div className="relative grid lg:grid-cols-[1.4fr_1fr] gap-10 items-end">
            <Reveal className="ax-display text-[40px] sm:text-[64px] leading-[1.02] font-[640]" text="See your own inquiries, calls and admissions in one place." />
            <div>
              <p className="text-[16px] leading-[1.65] text-slate-300">A 15-minute walkthrough tailored to your agency, university or business. Or try the free Student Portal right now.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button onClick={() => openDemoWithContext()} className={`${btnGold} h-[52px] px-7 text-[15px]`}>
                  <Calendar className="w-4 h-4" /> Book a 15-minute demo
                </button>
                <button onClick={() => scrollToSection('student-portal')} className={`${btnGhostDark} h-[52px] px-6 text-[15px]`}>Open the portal</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          FOOTER
      =================================================================== */}
      <footer className="bg-white pt-16 pb-10 text-[14px] text-[#5A6478]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="grid md:grid-cols-[1.4fr_1fr_1fr] gap-10 pb-12 border-b border-[#E2E6EE]">
            <div>
              <AstronLogo darkText size="sm" />
              <p className="mt-4 max-w-[340px] leading-[1.65]">Messaging, 096 cloud calling, admissions CRM and a free student discovery portal. Built in Dhaka, Bangladesh.</p>
              <div className="mt-5 flex flex-wrap gap-2 text-[12.5px]">
                <span className="px-3 h-7 inline-flex items-center rounded-full ring-1 ring-[#E2E6EE]">Meta Cloud API</span>
                <span className="px-3 h-7 inline-flex items-center rounded-full ring-1 ring-[#E2E6EE]">BTRC-licensed IPTSP partner</span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="text-[#0A1430] font-medium">Products</div>
              <button onClick={() => scrollToSection('solutions')} className="block hover:text-[#0A1430]">Astron Admit, for agencies and universities</button>
              <button onClick={() => scrollToSection('solutions')} className="block hover:text-[#0A1430]">Astron Comm, for stores, clinics and SMEs</button>
              <button onClick={() => scrollToSection('student-portal')} className="block hover:text-[#0A1430]">Free Student Portal</button>
            </div>
            <div className="space-y-3">
              <div className="text-[#0A1430] font-medium">Dhaka office</div>
              <div>Dhanmondi, Dhaka 1209, Bangladesh</div>
              <a href="mailto:rahmansaem@gmail.com" className="block hover:text-[#0A1430]">rahmansaem@gmail.com</a>
              <div className="flex gap-5 pt-1">
                <button onClick={() => setLegalModal('privacy')} className="hover:text-[#0A1430]">Privacy</button>
                <button onClick={() => setLegalModal('terms')} className="hover:text-[#0A1430]">Terms</button>
              </div>
            </div>
          </div>
          <div className="pt-8 flex flex-col sm:flex-row justify-between gap-3 text-[13px]">
            <div>© {new Date().getFullYear()} ASTRON Systems. All rights reserved.</div>
            <div>Multi-tenant cloud software, made in Bangladesh</div>
          </div>
        </div>
      </footer>

      {/* ===================================================================
          DEMO MODAL
      =================================================================== */}
      {demoModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#060C1F]/70 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setDemoModalOpen(false)}>
          <div
            role="dialog" aria-modal="true" aria-labelledby="demo-title"
            onClick={(e) => e.stopPropagation()}
            className="ax-arrive w-full max-w-[520px] rounded-[26px] bg-[#0A1430] ring-1 ring-white/10 text-white p-7 sm:p-9 shadow-2xl max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="demo-title" className="ax-display-sm text-[26px]">Book a 15-minute demo</h3>
                <p className="text-[13.5px] text-slate-400 mt-1">Interested in {selectedDemoPlan}</p>
              </div>
              <button onClick={() => setDemoModalOpen(false)} className="w-9 h-9 grid place-items-center rounded-full ring-1 ring-white/10 text-slate-400 hover:text-white" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>

            {demoSubmitted ? (
              <div className="py-10 text-center">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#1FA88E]/15 text-[#7FE0CB] grid place-items-center"><Check className="w-7 h-7" /></div>
                <h4 className="ax-display-sm text-[24px] mt-5">Demo booked</h4>
                <p className="mt-3 text-[14.5px] text-slate-300 leading-[1.65]">
                  Thanks, {demoForm.name}. Your walkthrough for {demoForm.buyerType.toLowerCase()} is set for {demoForm.preferredSlot}. Details are on their way to {demoForm.phoneOrEmail}.
                </p>
                <button onClick={() => setDemoModalOpen(false)} className={`${btnGold} mt-7 h-11 px-6 text-[14px]`}>Done</button>
              </div>
            ) : (
              <form onSubmit={handleDemoSubmit} className="mt-7 space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="f-name" className="block text-[13px] text-slate-400 mb-1.5">Your name</label>
                    <input id="f-name" required placeholder="Mahbubul Alam" value={demoForm.name} onChange={(e) => setDemoForm({ ...demoForm, name: e.target.value })} className={fieldDark} />
                  </div>
                  <div>
                    <label htmlFor="f-org" className="block text-[13px] text-slate-400 mb-1.5">Organization</label>
                    <input id="f-org" placeholder="Global Scholars BD" value={demoForm.organization} onChange={(e) => setDemoForm({ ...demoForm, organization: e.target.value })} className={fieldDark} />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="f-type" className="block text-[13px] text-slate-400 mb-1.5">Type</label>
                    <select id="f-type" value={demoForm.buyerType} onChange={(e) => setDemoForm({ ...demoForm, buyerType: e.target.value })} className={`${fieldDark} [&>option]:text-[#0A1430]`}>
                      <option value="Study-Abroad Agency">Study-abroad agency</option>
                      <option value="University / Institution">University / institution</option>
                      <option value="SME / E-Commerce">SME, store or clinic</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="f-size" className="block text-[13px] text-slate-400 mb-1.5">Team size</label>
                    <select id="f-size" value={demoForm.teamSize} onChange={(e) => setDemoForm({ ...demoForm, teamSize: e.target.value })} className={`${fieldDark} [&>option]:text-[#0A1430]`}>
                      <option value="1 – 3 Staff">1–3 people</option>
                      <option value="4 – 10 Staff">4–10 people</option>
                      <option value="11 – 25 Staff">11–25 people</option>
                      <option value="25+ Multi-Branch">25+, multiple branches</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="f-contact" className="block text-[13px] text-slate-400 mb-1.5">WhatsApp number or work email</label>
                  <input id="f-contact" required placeholder="+880 1XXX-XXXXXX or name@company.com" value={demoForm.phoneOrEmail} onChange={(e) => setDemoForm({ ...demoForm, phoneOrEmail: e.target.value })} className={fieldDark} />
                </div>
                <div>
                  <label htmlFor="f-slot" className="block text-[13px] text-slate-400 mb-1.5">Preferred time</label>
                  <select id="f-slot" value={demoForm.preferredSlot} onChange={(e) => setDemoForm({ ...demoForm, preferredSlot: e.target.value })} className={`${fieldDark} [&>option]:text-[#0A1430]`}>
                    <option value="Tomorrow, 11:30 AM (Dhaka time)">Tomorrow, 11:30 AM (Dhaka time)</option>
                    <option value="Tomorrow, 4:00 PM (Dhaka time)">Tomorrow, 4:00 PM (Dhaka time)</option>
                    <option value="an evening online session this week">This week, evening online session</option>
                  </select>
                </div>
                <button type="submit" className={`${btnGold} w-full h-12 text-[14.5px] !mt-7`}>
                  <Calendar className="w-4 h-4" /> Book demo
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================
          LEGAL MODAL
      =================================================================== */}
      {legalModal && (
        <div className="fixed inset-0 z-50 bg-[#060C1F]/70 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setLegalModal(null)}>
          <div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()} className="ax-arrive w-full max-w-[640px] rounded-[26px] bg-white p-7 sm:p-9 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <h3 className="ax-display-sm text-[26px]">{legalModal === 'privacy' ? 'Privacy and data governance' : 'Terms of service'}</h3>
              <button onClick={() => setLegalModal(null)} className="w-9 h-9 grid place-items-center rounded-full ring-1 ring-[#E2E6EE] text-[#5A6478]" aria-label="Close"><X className="w-4 h-4" /></button>
            </div>
            <div className="mt-6 space-y-4 text-[15px] leading-[1.7] text-[#5A6478]">
              {(legalModal === 'privacy'
                ? [
                    ['Tenant isolation', 'Every agency, university and SME workspace is isolated with PostgreSQL row-level security. Student files, call recordings and conversations belong only to your organization.'],
                    ['Student Portal consent', 'Students using the University Finder and Document Readiness Checker control their profile. It is shared with a partner agency only when the student asks for a consultation.'],
                    ['Official APIs and telecom', 'WhatsApp Business Cloud API, Messenger, Instagram and 096 IPTSP telephony integrations follow Meta Platform Policies and BTRC regulations.']
                  ]
                : [
                    ['Service scope', 'Astron provides cloud communication, workflow automation and admissions / order CRM software on monthly or annual plans.'],
                    ['Student Portal guidance', 'University shortlists and readiness scores are guidance only, not a guarantee of admission or a visa.'],
                    ['Usage billing', 'Outgoing 096 minutes, masking SMS and Meta WhatsApp conversation charges are billed on actual monthly usage.']
                  ]
              ).map(([h, b]) => (
                <p key={h}><span className="text-[#0A1430] font-medium">{h}.</span> {b}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
