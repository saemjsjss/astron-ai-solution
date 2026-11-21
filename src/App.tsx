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
  Zap,
  Package,
  Plane,
  CreditCard,
  FileText,
  Users,
  FolderOpen,
  Mic,
  Download,
  Upload,
  Clock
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
    /* drop-in rows with a springy settle */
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
const BUYER_SOLUTIONS = {
  agencies: {
    label: 'Agencies',
    audience: 'for study-abroad agencies',
    icon: GraduationCap,
    title: 'Stop running admissions from Excel sheets, WhatsApp groups and memory.',
    summary:
      'Built from real Dhaka consultancy operations. Every application, intake deadline, DHL shipment, visa date and payment sits on one board, next to your Facebook and WhatsApp inquiries and 096 counselor calls.',
    painPoints: [
      'Application status is scattered across Excel, Google Drive and five WhatsApp groups.',
      'Intake cut-offs, DHL pickups and embassy dates are missed because nobody was reminded.',
      'Owners can’t see which counselor is behind, or which installments are still unpaid.'
    ],
    outcomes: [
      { icon: Layers, title: 'Every application on one board', desc: 'Each student, each university, each stage, from documents collected to offer letter to visa granted.' },
      { icon: Calendar, title: 'Deadlines that remind you first', desc: 'Intake cut-offs, DHL pickups, visa interviews and tuition deposits alert the right counselor 14, 7, 3 and 1 day before.' },
      { icon: ShieldCheck, title: 'Audit-ready files and payments', desc: 'Per-country document checklists, installment receipts and a clear trail for every refund approval.' }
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
  { q: 'Can Astron track DHL shipments and application deadlines?', a: 'Yes. Every DHL or courier shipment is logged on the student’s file with its AWB number, pickup cut-off and delivery status, and every intake deadline, visa appointment and payment due date sits on one calendar. Counselors get reminders 14, 7, 3 and 1 day before, and owners see what is overdue at a glance.' },
  { q: 'Does the visa autopilot submit applications by itself?', a: 'No. It fills the Korea e-visa form from the student’s row in your Excel sheet, page by page. Your counselor always reviews the form, solves the CAPTCHA and presses submit, so nothing goes to the embassy without a person checking it.' },
  { q: 'Do the SWIFT renamer and PDF editor upload our files anywhere?', a: 'No. The SWIFT renamer runs on your office PC and works offline, and the batch PDF editor runs inside your browser. Payment copies and letters never leave your computer, and originals are never changed.' },
  { q: 'Do we need our own BTRC licence for 096 calling?', a: 'No. Astron partners with BTRC-licensed IPTSPs. We provision your 096 number, SIP trunks, IVR and browser dialer during onboarding, so your team can make and record calls from day one.' },
  { q: 'Does the AI really understand Bangla and Banglish?', a: 'Yes. It is tuned on Bangladeshi customer conversations: native Bangla script, Romanized Banglish (for example, “vaiya IELTS chara Korea jawa jabe?”) and English, with a clean handoff to a counselor whenever needed.' },
  { q: 'Can we start with just the inbox and CRM?', a: 'Yes. Start on Starter (৳4,500/mo) for the WhatsApp / Messenger inbox and CRM, then move to Growth whenever you want 096 calling, AI replies and the deadline board with DHL and visa reminders.' },
  { q: 'How is our data kept separate and secure?', a: 'Every workspace is isolated with PostgreSQL row-level security, encrypted document storage and role-based access. Student records, call recordings and customer lists are never visible to another organization.' }
];

const INTEGRATIONS = ['WhatsApp Cloud API', 'Messenger', 'Instagram', 'Pathao', 'Steadfast', 'RedX', 'bKash', 'SSLCommerz', 'Meta CAPI', 'BTRC 096 voice'];

// ---------------------------------------------------------------------------
// Admissions calendar (modelled on how agencies plan intakes): application windows as
// coloured bars per university, DHL / interview / follow-up events, reminders with
// "% of window elapsed", and windows closing within 7 days ending in red.
// Sample data is placed relative to today so the demo always looks current.
// ---------------------------------------------------------------------------
const CAL_TYPES = {
  application: { label: 'Application period', color: '#6C7BF2', icon: FileText },
  dhl: { label: 'DHL to send', color: '#8B5CF6', icon: Truck },
  interview: { label: 'Interview', color: '#1FA88E', icon: Users },
  followup: { label: 'Follow-up', color: '#E39B2D', icon: MessageSquare },
  other: { label: 'Other', color: '#8A94A6', icon: Calendar }
};
const CAL_EVENTS = [
  { id: 1, title: 'Hanyang University', type: 'application', start: -12, end: 3, color: '#E5689F' },
  { id: 2, title: 'Korea University, 2nd round', type: 'application', start: -2, end: 9, color: '#6C7BF2' },
  { id: 3, title: 'Gachon University', type: 'application', start: 4, end: 17, color: '#1FA88E' },
  { id: 4, title: 'Sejong University', type: 'application', start: -22, end: -7, color: '#E39B2D' },
  { id: 5, title: 'DHL: Dankook University originals', type: 'dhl', start: 1, end: 2 },
  { id: 6, title: 'DHL: Hansung University originals', type: 'dhl', start: 8, end: 9 },
  { id: 7, title: 'Korea University online interview', type: 'interview', start: 5, end: 5 },
  { id: 8, title: 'Follow up: 4 students missing bank solvency', type: 'followup', start: 0, end: 0 },
  { id: 9, title: 'Korean Embassy visa interviews', type: 'interview', start: 11, end: 11 },
  { id: 10, title: 'Partner meeting, Dhanmondi branch', type: 'other', start: 14, end: 14 }
];
const DAY = 86400000;
const midnight = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const fmtShort = (d) => d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });

const AdmissionsCalendar = () => {
  const today = midnight(new Date());
  const events = CAL_EVENTS.map((e) => ({
    ...e,
    s: new Date(today.getTime() + e.start * DAY),
    e: new Date(today.getTime() + e.end * DAY),
    c: e.color || CAL_TYPES[e.type].color
  }));
  const [monthOffset, setMonthOffset] = useState(0);
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(today.getTime());
  const [done, setDone] = useState({ 4: true });

  const first = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0);
  const gridStart = new Date(first.getTime() - first.getDay() * DAY);
  const weeks = [];
  for (let w = new Date(gridStart); w <= last; w = new Date(w.getTime() + 7 * DAY)) weeks.push(new Date(w));

  const shown = events.filter((e) => filter === 'all' || e.type === filter);
  const daysLeft = (e) => Math.round((e.e - today) / DAY);
  const isOpen = (e) => e.s <= today && e.e >= today;
  const closingSoon = (e) => !done[e.id] && daysLeft(e) >= 0 && daysLeft(e) <= 7;

  const openNow = events.filter((e) => e.type === 'application' && isOpen(e) && !done[e.id]).length;
  const closing7 = events.filter((e) => e.type === 'application' && closingSoon(e) && isOpen(e)).length;
  const dhl7 = events.filter((e) => e.type === 'dhl' && !done[e.id] && daysLeft(e) >= 0 && (e.s - today) / DAY <= 7).length;
  const int7 = events.filter((e) => e.type === 'interview' && !done[e.id] && daysLeft(e) >= 0 && (e.s - today) / DAY <= 7).length;

  const reminders = events.filter((e) => isOpen(e) || (e.start === 0 && e.end === 0)).filter((e) => e.type !== 'other');
  const sel = new Date(selected);
  const onSelected = events.filter((e) => e.s <= sel && e.e >= sel);

  return (
    <div className="grid xl:grid-cols-[1fr_330px] rounded-[28px] bg-white ring-1 ring-[#E2E6EE] shadow-[0_40px_80px_-40px_rgba(10,20,48,.25)] overflow-hidden">
      <div className="p-4 sm:p-7 min-w-0">
        {/* header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button onClick={() => setMonthOffset((m) => m - 1)} aria-label="Previous month" className="w-9 h-9 rounded-full ring-1 ring-[#E2E6EE] grid place-items-center hover:bg-[#F4F6FA]"><ChevronRight className="w-4 h-4 rotate-180" /></button>
            <div className="ax-display-sm text-[22px] w-[190px] text-center">{first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</div>
            <button onClick={() => setMonthOffset((m) => m + 1)} aria-label="Next month" className="w-9 h-9 rounded-full ring-1 ring-[#E2E6EE] grid place-items-center hover:bg-[#F4F6FA]"><ChevronRight className="w-4 h-4" /></button>
            {monthOffset !== 0 && <button onClick={() => { setMonthOffset(0); setSelected(today.getTime()); }} className="ml-1 h-9 px-3 rounded-full text-[13px] bg-[#F4F6FA] hover:bg-[#E9ECF2]">Today</button>}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[['all', 'All', events.length], ...Object.entries(CAL_TYPES).map(([k, v]) => [k, v.label, events.filter((e) => e.type === k).length])].map(([k, label, n]) => (
              <button
                key={k}
                onClick={() => setFilter(k)}
                aria-pressed={filter === k}
                className={`h-8 px-3 rounded-full text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors ${filter === k ? 'bg-[#0A1430] text-white' : 'bg-[#F4F6FA] text-[#5A6478] hover:text-[#0A1430]'}`}
              >
                {k !== 'all' && <span className="w-2 h-2 rounded-full" style={{ background: CAL_TYPES[k].color }} />}
                {label} <span className={`ax-num text-[11px] ${filter === k ? 'text-slate-300' : 'text-[#8A94A6]'}`}>{n}</span>
              </button>
            ))}
          </div>
        </div>

        {/* month grid */}
        <div className="mt-5 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="min-w-[640px] rounded-2xl ring-1 ring-[#E2E6EE] overflow-hidden">
            <div className="grid grid-cols-7 bg-[#F4F6FA] text-[11.5px] text-[#5A6478]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className="px-2.5 py-2">{d}</div>)}
            </div>
            {weeks.map((ws) => {
              const we = new Date(ws.getTime() + 6 * DAY);
              const segs = shown
                .filter((e) => e.s <= we && e.e >= ws)
                .sort((a, b) => a.s - b.s || b.e - a.e)
                .map((e) => ({ e, c0: Math.max(0, Math.round((e.s - ws) / DAY)), c1: Math.min(6, Math.round((e.e - ws) / DAY)) }));
              const lanes = [];
              segs.forEach((sg) => {
                let li = lanes.findIndex((end) => end < sg.c0);
                if (li === -1) { li = lanes.length; lanes.push(sg.c1); } else lanes[li] = sg.c1;
                sg.lane = li;
              });
              const visibleSegs = segs.filter((sg) => sg.lane < 3);
              const hidden = segs.length - visibleSegs.length;
              return (
                <div key={ws.getTime()} className="relative border-t border-[#E2E6EE]">
                  <div className="grid grid-cols-7">
                    {Array.from({ length: 7 }).map((_, i) => {
                      const d = new Date(ws.getTime() + i * DAY);
                      const inMonth = d.getMonth() === first.getMonth();
                      const isToday = d.getTime() === today.getTime();
                      const isSel = d.getTime() === selected;
                      return (
                        <button
                          key={i}
                          onClick={() => setSelected(d.getTime())}
                          aria-label={`Show events on ${d.toDateString()}`}
                          className={`h-[112px] flex flex-col items-start justify-start text-left px-2 pt-1.5 border-l first:border-l-0 border-[#EEF1F5] transition-colors ${isSel ? 'bg-[#D4AF37]/[.08]' : 'hover:bg-[#F8F9FB]'}`}
                        >
                          <span className={`ax-num inline-grid place-items-center w-6 h-6 rounded-full text-[12px] ${isToday ? 'bg-[#0A1430] text-white font-semibold' : inMonth ? 'text-[#0A1430]' : 'text-[#C2C8D2]'}`}>{d.getDate()}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="absolute inset-x-0 top-9 grid grid-cols-7 gap-y-1 px-1 pointer-events-none" style={{ gridAutoRows: '20px' }}>
                    {visibleSegs.map((sg) => {
                      const { e } = sg;
                      const isDone = !!done[e.id];
                      const endsHere = e.e <= we;
                      const red = endsHere && closingSoon(e) && e.type === 'application';
                      return (
                        <div
                          key={e.id}
                          className={`h-5 mx-0.5 rounded-md text-[11px] font-semibold px-1.5 flex items-center truncate ${isDone ? 'line-through opacity-50' : ''}`}
                          style={{
                            gridColumn: `${sg.c0 + 1} / ${sg.c1 + 2}`,
                            gridRow: sg.lane + 1,
                            background: `${e.c}22`,
                            color: '#0A1430',
                            borderLeft: e.s >= ws ? `3px solid ${e.c}` : 'none',
                            borderRight: red ? '3px solid #E11D48' : 'none'
                          }}
                          title={`${e.title}, ${fmtShort(e.s)}–${fmtShort(e.e)}`}
                        >
                          {e.title}
                        </div>
                      );
                    })}
                  </div>
                  {hidden > 0 && <span className="absolute right-2 bottom-1 text-[11px] text-[#5A6478] bg-white px-1.5 rounded">+{hidden} more</span>}
                </div>
              );
            })}
          </div>
        </div>
        <p className="mt-3 text-[12.5px] text-[#5A6478]">Click a day to see everything on it. Windows closing within 7 days end in red. Each university keeps its own colour.</p>

        {/* selected day */}
        <div className="mt-5 rounded-2xl bg-[#F4F6FA] p-4">
          <div className="text-[13px] font-semibold">{sel.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          {onSelected.length ? (
            <ul className="mt-2 space-y-1.5">
              {onSelected.map((e) => (
                <li key={e.id} className="flex items-center gap-2.5 text-[13.5px]">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: e.c }} />
                  <span className="flex-1">{e.title}</span>
                  <span className="text-[12px] text-[#5A6478]">{CAL_TYPES[e.type].label}, {fmtShort(e.s)}{e.end !== e.start ? `–${fmtShort(e.e)}` : ''}</span>
                </li>
              ))}
            </ul>
          ) : <p className="mt-1 text-[13px] text-[#5A6478]">Nothing scheduled. A free day for follow-ups.</p>}
        </div>
      </div>

      {/* sidebar */}
      <aside className="relative bg-[#0A1430] text-white p-5 sm:p-7 flex flex-col gap-6 ax-grain overflow-hidden">
        <div className="relative">
          <div className="text-[13px] text-slate-400">At a glance</div>
          <div className="mt-2 grid grid-cols-2 gap-px rounded-2xl overflow-hidden bg-white/[.08]">
            {[
              ['Open now', openNow, 'text-white'],
              ['Closing in 7 days', closing7, closing7 ? 'text-rose-300' : 'text-white'],
              ['DHL to send', dhl7, dhl7 ? 'text-[#C4B5FD]' : 'text-white'],
              ['Interviews, 7 days', int7, 'text-white']
            ].map(([k, v, cls]) => (
              <div key={k} className="bg-[#0A1430] p-3.5">
                <div className="text-[11.5px] text-slate-400">{k}</div>
                <div className={`ax-num ax-display text-[30px] leading-none mt-1 ${cls}`}>{v}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="text-[13px] text-slate-400">Reminders for today</div>
          <ul className="mt-2 space-y-2.5">
            {reminders.map((e) => {
              const span = Math.max(1, Math.round((e.e - e.s) / DAY));
              const pct = Math.min(100, Math.max(0, Math.round(((today - e.s) / DAY / span) * 100)));
              const left = daysLeft(e);
              const isDone = !!done[e.id];
              return (
                <li key={e.id} className={`rounded-2xl p-3.5 ring-1 transition-colors ${isDone ? 'bg-white/[.02] ring-white/[.06]' : 'bg-white/[.05] ring-white/10'}`}>
                  <div className="flex items-start gap-2.5">
                    <span className="mt-1 w-2.5 h-2.5 rounded-full shrink-0" style={{ background: e.c }} />
                    <div className="flex-1 min-w-0">
                      <div className={`text-[13.5px] font-semibold ${isDone ? 'line-through text-slate-500' : ''}`}>{e.title}</div>
                      <div className="text-[12px] text-slate-400">{CAL_TYPES[e.type].label}, {fmtShort(e.s)}{e.end !== e.start ? `–${fmtShort(e.e)}` : ''}</div>
                    </div>
                    <button
                      onClick={() => setDone((d) => ({ ...d, [e.id]: !d[e.id] }))}
                      className={`shrink-0 h-7 px-2.5 rounded-full text-[11.5px] font-semibold transition-colors ${isDone ? 'bg-white/[.06] text-slate-300' : 'bg-[#1FA88E] text-white hover:bg-[#23BFA2]'}`}
                    >
                      {isDone ? 'Undo' : 'Complete'}
                    </button>
                  </div>
                  {e.end !== e.start && !isDone && (
                    <div className="mt-2.5">
                      <div className="h-1 rounded-full bg-white/[.08] overflow-hidden"><div className="h-full rounded-full" style={{ width: `${pct}%`, background: left <= 7 ? '#F43F5E' : e.c }} /></div>
                      <div className="mt-1 text-[11.5px] text-slate-400">{pct}% of window elapsed, {left} day{left === 1 ? '' : 's'} left</div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="relative mt-auto">
          <div className="text-[13px] text-slate-400">Closing next</div>
          <ul className="mt-2 space-y-1.5 text-[13px]">
            {events.filter((e) => e.type === 'application' && daysLeft(e) >= 0 && !done[e.id]).sort((a, b) => a.e - b.e).slice(0, 3).map((e) => (
              <li key={e.id} className="flex justify-between gap-3">
                <span className="truncate">{e.title}</span>
                <span className={`ax-num shrink-0 ${daysLeft(e) <= 7 ? 'text-rose-300' : 'text-slate-400'}`}>{daysLeft(e)} days</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
};

// Sample items for the deadline board (dates are worked out from today, so the demo never goes stale)
const DEADLINE_ITEMS = [
  { id: 1, type: 'dhl', student: 'Nusrat Jahan', title: 'DHL pickup: original transcripts to Gachon University', detail: 'AWB 4829 1736 50, pickup cut-off 5:00 PM', days: 0, owner: 'SR' },
  { id: 2, type: 'application', student: 'Rakib Hossain', title: 'Offer acceptance form not signed', detail: 'Monash University, waiting for student signature', days: -1, owner: 'TA' },
  { id: 3, type: 'application', student: 'Farhan Sadik', title: 'Hanyang University application closes', detail: 'Spring 2027 intake, 2 documents still missing', days: 2, owner: 'SR' },
  { id: 4, type: 'visa', student: 'Mehedi Hasan', title: 'Korean Embassy visa interview', detail: 'Gulshan, 10:30 AM, bring bank solvency and passport', days: 3, owner: 'RK' },
  { id: 5, type: 'payment', student: 'Ayesha Khan', title: 'Tuition deposit due', detail: 'Deakin University, AUD 5,000, receipt to upload', days: 5, owner: 'TA' },
  { id: 6, type: 'document', student: 'Tanvir Ahmed', title: 'Bank solvency certificate expires', detail: 'Needed for UK CAS, sponsor must renew', days: 6, owner: 'RK' },
  { id: 7, type: 'dhl', student: 'Sumaiya Akter', title: 'DHL delivered to University of Portsmouth', detail: 'AWB 6610 2245 08, signed by admissions office', days: -2, owner: 'SR', done: true }
];

const DEADLINE_TYPES = {
  application: { label: 'Applications', icon: FileText },
  dhl: { label: 'DHL', icon: Package },
  visa: { label: 'Visa', icon: Plane },
  payment: { label: 'Payments', icon: CreditCard },
  document: { label: 'Documents', icon: FileCheck }
};

const AGENCY_PAINS = [
  { icon: Layers, task: 'Application status', before: '“Which stage is Farhan’s Hanyang file at?” gets asked in three WhatsApp groups.', after: 'Every student, every university, one pipeline from documents collected to visa granted.' },
  { icon: Calendar, task: 'Intake deadlines', before: 'Spring and Fall cut-offs live in one person’s Excel sheet.', after: 'One deadline calendar, with reminders 14, 7, 3 and 1 day before.' },
  { icon: Package, task: 'DHL shipments', before: 'AWB numbers get lost in chats and pickup cut-offs are missed.', after: 'Each shipment logged on the student’s file with AWB, cut-off reminder and delivery status.' },
  { icon: MessageSquare, task: 'Chasing documents', before: 'Counselors phone each student about the same missing papers.', after: 'Automatic WhatsApp reminders with each student’s own checklist.' },
  { icon: Plane, task: 'Visa appointments', before: 'Embassy dates sit on a wall calendar nobody updates.', after: 'Visa calendar with a prep checklist for the student and the counselor.' },
  { icon: CreditCard, task: 'Payments and refunds', before: 'Installments, tuition deposits and refunds tracked on paper.', after: 'Payment schedule with receipts, due-date alerts and refund approvals.' }
];

const dayLabel = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
};

const urgency = (item) => {
  if (item.done) return { text: 'Done', cls: 'bg-[#1FA88E]/10 text-[#13836E]' };
  if (item.days < 0) return { text: `Overdue ${-item.days} day${item.days === -1 ? '' : 's'}`, cls: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200' };
  if (item.days === 0) return { text: 'Today', cls: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200' };
  if (item.days === 1) return { text: 'Tomorrow', cls: 'bg-amber-50 text-amber-800' };
  return { text: `In ${item.days} days`, cls: 'bg-[#F4F6FA] text-[#5A6478]' };
};

// The key selling point: one board for every application, DHL shipment, visa date and payment.
const DeadlineBoard = () => {
  const [ref, inView] = useInView(0.05);
  const [filter, setFilter] = useState('all');
  const [items, setItems] = useState(DEADLINE_ITEMS);
  const [lastDone, setLastDone] = useState(null);

  const toggle = (id) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));
    const it = items.find((x) => x.id === id);
    setLastDone(it && !it.done ? it : null);
  };

  const visible = items
    .filter((it) => filter === 'all' || it.type === filter)
    .sort((a, b) => Number(!!a.done) - Number(!!b.done) || a.days - b.days);
  const open = items.filter((it) => !it.done);
  const overdue = open.filter((it) => it.days < 0).length;
  const today = open.filter((it) => it.days === 0).length;
  const week = open.filter((it) => it.days > 0 && it.days <= 7).length;
  const dhlPicked = !!(items.find((it) => it.id === 1) || {}).done;

  return (
    <div ref={ref} className={`grid lg:grid-cols-[1fr_340px] rounded-[28px] bg-white ring-1 ring-[#E2E6EE] shadow-[0_40px_80px_-40px_rgba(10,20,48,.25)] overflow-hidden ${inView ? 'ax-in' : ''}`}>
      <div className="p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[13px] text-[#5A6478]">Deadline board, Dhanmondi branch</div>
            <div className="ax-display-sm text-[22px]">{dayLabel(0)}</div>
          </div>
          <div role="tablist" aria-label="Filter deadlines" className="flex flex-wrap gap-1.5">
            {[['all', 'All', Layers], ...Object.entries(DEADLINE_TYPES).map(([k, v]) => [k, v.label, v.icon])].map(([k, label, Icon]) => (
              <button
                key={k}
                role="tab"
                aria-selected={filter === k}
                onClick={() => setFilter(k)}
                className={`h-9 px-3.5 rounded-full text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors ${
                  filter === k ? 'bg-[#0A1430] text-white' : 'bg-[#F4F6FA] text-[#5A6478] hover:text-[#0A1430]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {label}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-6 divide-y divide-[#E2E6EE] border-y border-[#E2E6EE]">
          {visible.map((it, idx) => {
            const T2 = DEADLINE_TYPES[it.type];
            const u = urgency(it);
            return (
              <li key={`${filter}-${it.id}`} className="ax-drop py-4 flex items-start gap-4" style={{ '--i': idx }}>
                <button
                  role="checkbox"
                  aria-checked={!!it.done}
                  aria-label={`Mark ${it.title} as done`}
                  onClick={() => toggle(it.id)}
                  className={`mt-0.5 w-6 h-6 rounded-lg grid place-items-center shrink-0 transition-colors ${it.done ? 'bg-[#1FA88E] text-white' : 'ring-1 ring-inset ring-[#C9D0DC] hover:ring-[#0A1430]/50'}`}
                >
                  {it.done && <Check className="w-4 h-4" />}
                </button>
                <span className={`hidden sm:grid w-9 h-9 rounded-xl place-items-center shrink-0 ${it.type === 'dhl' ? 'bg-[#FFCC00]/25 text-[#8A6A00]' : 'bg-[#F4F6FA] text-[#0A1430]'}`}>
                  <T2.icon className="w-4 h-4" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className={`text-[15px] font-semibold ${it.done ? 'line-through text-[#5A6478]' : ''}`}>{it.title}</div>
                  <div className="text-[13px] text-[#5A6478] mt-0.5">{it.student}. {it.detail}</div>
                </div>
                <div className="text-right shrink-0">
                  <span className={`inline-flex items-center h-6 px-2.5 rounded-full text-[12px] font-semibold whitespace-nowrap ${u.cls}`}>{u.text}</span>
                  <div className="ax-num text-[12px] text-[#5A6478] mt-1 whitespace-nowrap">{dayLabel(it.days)}</div>
                </div>
                <span className="hidden sm:grid w-8 h-8 rounded-full bg-[#0A1430] text-white text-[11px] font-semibold place-items-center shrink-0" title="Assigned counselor">{it.owner}</span>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-[12.5px] text-[#5A6478]">Sample students and shipments. Tick an item to mark it done.</p>
      </div>

      <aside className="relative bg-[#0A1430] text-white p-6 sm:p-8 flex flex-col gap-6 ax-grain overflow-hidden">
        <div className="relative grid grid-cols-3 gap-px rounded-2xl overflow-hidden bg-white/[.08]">
          {[
            ['Overdue', overdue, overdue ? 'text-rose-300' : 'text-white'],
            ['Today', today, today ? 'text-[#F0DC9A]' : 'text-white'],
            ['Next 7 days', week, 'text-white']
          ].map(([k, v, cls]) => (
            <div key={k} className="bg-[#0A1430] p-4">
              <div className="text-[11.5px] text-slate-400">{k}</div>
              <div className={`ax-num ax-display text-[34px] leading-none mt-1 ${cls}`}>{v}</div>
            </div>
          ))}
        </div>

        <div className="relative">
          <div className="text-[13px] text-slate-400">Reminder sent on WhatsApp</div>
          <div className="mt-2 px-4 py-3 rounded-2xl rounded-tl-md bg-white/[.06] ring-1 ring-white/10 text-[13.5px] leading-[1.55] text-slate-200">
            Farhan, your Hanyang application closes on {dayLabel(2)}. Please send your IELTS certificate and bank solvency today.
          </div>
        </div>

        <div className="relative">
          <div className="text-[13px] text-slate-400">DHL tracking</div>
          <div className="mt-2 space-y-2.5 text-[13px]">
            {[
              ['Booked, AWB 4829 1736 50', true],
              [dhlPicked ? 'Picked up by DHL, on the way to Korea' : 'Pickup today before 5:00 PM', dhlPicked],
              ['Delivered to Gachon admissions', false]
            ].map(([t, on]) => (
              <div key={t} className="flex items-center gap-2.5">
                <span className={`w-2 h-2 rounded-full ${on ? 'bg-[#1FA88E]' : 'bg-white/20'}`} />
                <span className={on ? 'text-white' : 'text-slate-400'}>{t}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-auto text-[13px] min-h-[40px]" aria-live="polite">
          {lastDone ? (
            <span key={lastDone.id} className="ax-arrive inline-flex items-center gap-2 text-[#7FE0CB]"><Check className="w-4 h-4" /> Done. {lastDone.student}’s file updated and the owner notified.</span>
          ) : (
            <span className="text-slate-400">Owners see this board for every branch and counselor.</span>
          )}
        </div>
      </aside>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Visa form autopilot: a student's Excel row fills the Korean e-visa form, page by page.
// Sample students only. The counselor still reviews, solves the CAPTCHA and submits.
// ---------------------------------------------------------------------------
const AUTOPILOT_STUDENTS = [
  {
    row: 10,
    name: 'Farhan Sadik',
    page1: [
      ['Surname', 'SADIK'], ['Given names', 'FARHAN'], ['Sex', 'Male'], ['Date of birth', '2003-05-14'],
      ['Nationality', 'Bangladesh'], ['Passport no.', 'A01234567'], ['Passport expiry', '2032-03-08'], ['Mobile', '+880 1712 000 000']
    ],
    page2: [
      ['Highest education', 'Bachelor’s'], ['Purpose of entry', 'Study (D-2)'], ['University', 'Hanyang University'],
      ['Intended entry', '2027-02-20'], ['Funds available', 'USD 20,000'], ['Sponsor', 'Father']
    ]
  },
  {
    row: 11,
    name: 'Sumaiya Akter',
    page1: [
      ['Surname', 'AKTER'], ['Given names', 'SUMAIYA'], ['Sex', 'Female'], ['Date of birth', '2004-02-09'],
      ['Nationality', 'Bangladesh'], ['Passport no.', 'A07654321'], ['Passport expiry', '2033-07-21'], ['Mobile', '+880 1811 000 000']
    ],
    page2: [
      ['Highest education', 'HSC'], ['Purpose of entry', 'Language study (D-4)'], ['University', 'Korea University, KLI'],
      ['Intended entry', '2027-03-02'], ['Funds available', 'USD 12,000'], ['Sponsor', 'Mother']
    ]
  }
];

const VisaAutopilot = () => {
  const [ref, inView] = useInView(0.15);
  const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [k, setK] = useState(0); // which student
  const [t, setT] = useState(reduce ? 999 : 0); // timeline tick
  const st = AUTOPILOT_STUDENTS[k];
  const P1 = st.page1.length;
  const P2 = st.page2.length;
  // timeline: 0-3 pick row, 4-6 typing row number, then page 1 fields, a page turn, page 2 fields, review hold
  const START = 7;
  const TURN = START + P1;
  const P2START = TURN + 3;
  const REVIEW = P2START + P2;
  const END = REVIEW + 12;

  useEffect(() => {
    if (!inView || reduce) return;
    const id = setInterval(() => {
      setT((x) => {
        if (x >= END) { setK((y) => (y + 1) % AUTOPILOT_STUDENTS.length); return 0; }
        return x + 1;
      });
    }, 330);
    return () => clearInterval(id);
  }, [inView, END]);

  const onPage2 = t >= TURN + 2;
  const filled1 = Math.max(0, Math.min(P1, t - START + 1));
  const filled2 = Math.max(0, Math.min(P2, t - P2START + 1));
  const total = P1 + P2;
  const done = filled1 + filled2;
  const reviewing = t >= REVIEW;
  const typed = t >= 4 ? String(st.row).slice(0, Math.min(String(st.row).length, t - 3)) : '';
  const fields = onPage2 ? st.page2 : st.page1;
  const filled = onPage2 ? filled2 : filled1;

  const log = [
    ...st.page1.slice(0, filled1).map(([a, b]) => `ok | ${a} = ${b}`),
    ...(onPage2 ? ['-- page 2 --'] : []),
    ...st.page2.slice(0, filled2).map(([a, b]) => `ok | ${a} = ${b}`),
    ...(reviewing ? ['>> Review page 2, solve the CAPTCHA, submit. Enter = next student'] : [])
  ].slice(-7);

  return (
    <div ref={ref} className="relative rounded-[28px] bg-[#0A1430] text-white overflow-hidden ax-grain ring-1 ring-white/10 shadow-[0_40px_90px_-40px_rgba(10,20,48,.6)]">
      <div className="ax-blob w-[420px] h-[420px] -right-24 -top-24 bg-[#D4AF37]/20" aria-hidden="true" />
      <div className="relative grid lg:grid-cols-[360px_1fr]">
        {/* left: Excel + terminal */}
        <div className="p-5 sm:p-7 border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col gap-5">
          <div>
            <div className="flex items-center justify-between text-[12px] text-slate-400">
              <span>Students.xlsx</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-[#1FA88E] ax-live" /> Autopilot on</span>
            </div>
            <div className="mt-2 rounded-xl overflow-hidden ring-1 ring-white/10 text-[12.5px]">
              {[9, 10, 11, 12].map((r) => {
                const on = r === st.row && t >= 1;
                const names = { 9: 'Rakib Hossain', 10: 'Farhan Sadik', 11: 'Sumaiya Akter', 12: 'Mehedi Hasan' };
                return (
                  <div key={r} className={`grid grid-cols-[34px_1fr_auto] items-center gap-3 px-3 h-9 border-b last:border-b-0 border-white/[.06] transition-colors duration-300 ${on ? 'bg-[#D4AF37]/20' : 'bg-white/[.02]'}`}>
                    <span className="ax-num text-slate-500">{r}</span>
                    <span className={on ? 'text-white font-medium' : 'text-slate-300'}>{names[r]}</span>
                    <span className="text-slate-500">Korea</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex-1 rounded-xl bg-black/40 ring-1 ring-white/10 p-3.5 font-mono text-[11.5px] leading-[1.7] min-h-[210px]" aria-hidden="true">
            <div className="text-slate-400">Type the student’s row number: <span className="text-white">{typed}</span>{t < 7 && <span className="ax-live text-[#D4AF37]">▍</span>}</div>
            {log.map((line, i) => (
              <div key={`${k}-${line}-${i}`} className={`ax-fadeup ${line.startsWith('>>') ? '' : 'truncate'} ${line.startsWith('ok') ? 'text-[#7FE0CB]' : line.startsWith('>>') ? 'text-[#F0DC9A]' : 'text-slate-500'}`}>{line}</div>
            ))}
          </div>
        </div>

        {/* right: the e-visa form filling itself */}
        <div className="p-5 sm:p-7">
          <div className="rounded-2xl bg-white text-[#0A1430] overflow-hidden ring-1 ring-black/5">
            <div className="h-10 px-4 flex items-center gap-3 bg-[#F4F6FA] border-b border-[#E2E6EE]">
              <div className="flex gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#E2E6EE]" /><span className="w-2.5 h-2.5 rounded-full bg-[#E2E6EE]" /><span className="w-2.5 h-2.5 rounded-full bg-[#E2E6EE]" /></div>
              <div className="flex-1 h-6 rounded-md bg-white ring-1 ring-[#E2E6EE] text-[11.5px] text-[#5A6478] flex items-center px-2.5 gap-1.5"><Lock className="w-3 h-3" /> Korea e-visa application</div>
            </div>
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="text-[12px] text-[#5A6478]">{st.name}, Excel row {st.row}</div>
                  <div key={onPage2 ? 'p2' : 'p1'} className="ax-arrive ax-display-sm text-[22px]">{onPage2 ? 'Visa application, step 2 of 2' : 'Visa application, step 1 of 2'}</div>
                </div>
                <div className="text-right">
                  <div className="ax-num text-[13px] font-semibold">{done} / {total} fields</div>
                  <div className="mt-1.5 w-40 h-1.5 rounded-full bg-[#E2E6EE] overflow-hidden"><div className="h-full bg-[#D4AF37] transition-[width] duration-300" style={{ width: `${(done / total) * 100}%` }} /></div>
                </div>
              </div>

              <div className="mt-5 grid sm:grid-cols-2 gap-x-5 gap-y-3 content-start min-h-[584px] sm:min-h-[292px]">
                {fields.map(([label, value], i) => {
                  const isOn = i < filled;
                  const justNow = i === filled - 1 && !reviewing;
                  return (
                    <div key={`${k}-${onPage2}-${label}`}>
                      <div className="text-[11.5px] text-[#5A6478] mb-1">{label}</div>
                      <div className={`h-10 px-3 rounded-lg flex items-center justify-between text-[13.5px] ring-1 ring-inset transition-colors duration-300 ${justNow ? 'bg-[#D4AF37]/15 ring-[#D4AF37]' : isOn ? 'bg-white ring-[#E2E6EE]' : 'bg-[#F4F6FA] ring-transparent'}`}>
                        <span className={isOn ? 'font-medium' : 'text-transparent'}>{isOn ? value : '.'}</span>
                        {isOn && <Check className="w-3.5 h-3.5 text-[#13836E] shrink-0" />}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className={`mt-5 rounded-xl px-4 py-3 text-[13.5px] flex items-center gap-3 transition-colors duration-300 ${reviewing ? 'bg-[#0A1430] text-white' : 'bg-[#F4F6FA] text-[#5A6478]'}`}>
                <ShieldCheck className={`w-4 h-4 shrink-0 ${reviewing ? 'text-[#D4AF37]' : ''}`} />
                {reviewing ? 'All fields filled. Counselor reviews, solves the CAPTCHA and submits.' : 'Filling from the student’s row. Nothing is submitted without your review.'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// University application autopilot: one profile, filled into each university's online form
// ---------------------------------------------------------------------------
const UNI_APPS = [
  { uni: 'Hanyang University', program: 'BBA, Spring 2027' },
  { uni: 'Korea University', program: 'Business Administration, Spring 2027' },
  { uni: 'Gachon University', program: 'MBA, Spring 2027' }
];
const UNI_SECTIONS = ['Personal details', 'Education', 'Documents uploaded', 'Study plan'];

const UniversityAutopilot = () => {
  const [ref, inView] = useInView(0.15);
  const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [t, setT] = useState(reduce ? 999 : 0);
  const SPAN = 10;
  const END = 2 * 4 + SPAN + 14;
  useEffect(() => {
    if (!inView || reduce) return;
    const id = setInterval(() => setT((x) => (x >= END ? 0 : x + 1)), 300);
    return () => clearInterval(id);
  }, [inView]);
  const prog = (i) => Math.max(0, Math.min(1, (t - 2 - i * 4) / SPAN));
  const ready = UNI_APPS.filter((_, i) => prog(i) >= 1).length;

  return (
    <div ref={ref} className="relative rounded-[28px] bg-[#0A1430] text-white overflow-hidden ax-grain ring-1 ring-white/10">
      <div className="ax-blob w-[380px] h-[380px] -left-20 -bottom-24 bg-[#2A4BA8]/30" aria-hidden="true" />
      <div className="relative grid lg:grid-cols-[320px_1fr] gap-0">
        <div className="p-5 sm:p-7 border-b lg:border-b-0 lg:border-r border-white/10">
          <div className="text-[12px] text-slate-400">Student profile, entered once</div>
          <div className="mt-3 flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#F0DC9A] to-[#D4AF37] text-[#0A1430] grid place-items-center font-semibold">FS</div>
            <div>
              <div className="text-[15px] font-semibold">Farhan Sadik</div>
              <div className="text-[12.5px] text-slate-400">CGPA 3.68, IELTS 6.5</div>
            </div>
          </div>
          <div className="mt-5 space-y-2">
            {['Passport.pdf', 'Transcripts.pdf', 'Photo.jpg', 'Study plan.docx'].map((f, i) => (
              <div key={f} className="flex items-center gap-2.5 px-3 h-10 rounded-xl bg-white/[.05] ring-1 ring-white/10 text-[13px]">
                <FileText className="w-4 h-4 text-[#D4AF37]" />
                <span className="flex-1">{f}</span>
                <Check className="w-3.5 h-3.5 text-[#7FE0CB]" />
              </div>
            ))}
          </div>
          <div className="mt-5 rounded-xl bg-white/[.04] ring-1 ring-white/10 p-4">
            <div className="text-[12px] text-slate-400">Applications ready</div>
            <div className="ax-num ax-display text-[40px] leading-none mt-1">{ready}<span className="text-[18px] text-slate-500"> / {UNI_APPS.length}</span></div>
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-3">
          {UNI_APPS.map((a, i) => {
            const p = prog(i);
            const done = p >= 1;
            return (
              <div key={a.uni} className={`rounded-2xl p-4 sm:p-5 ring-1 transition-colors duration-500 ${done ? 'bg-[#1FA88E]/[.08] ring-[#1FA88E]/30' : p > 0 ? 'bg-white/[.06] ring-[#D4AF37]/40' : 'bg-white/[.02] ring-white/10'}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[15px] font-semibold">{a.uni}</div>
                    <div className="text-[12.5px] text-slate-400">{a.program}, online application</div>
                  </div>
                  <span className={`text-[12px] font-semibold px-2.5 h-6 inline-flex items-center rounded-full ${done ? 'bg-[#1FA88E]/20 text-[#7FE0CB]' : p > 0 ? 'bg-[#D4AF37]/20 text-[#F0DC9A]' : 'bg-white/[.06] text-slate-400'}`}>
                    {done ? 'Ready to pay and submit' : p > 0 ? 'Filling' : 'Queued'}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {UNI_SECTIONS.map((sec, j) => {
                    const on = p * UNI_SECTIONS.length > j + 0.5 || done;
                    return (
                      <div key={sec} className={`flex items-center gap-1.5 text-[12px] px-2.5 h-8 rounded-lg transition-colors duration-300 ${on ? 'bg-white/[.08] text-white' : 'bg-white/[.02] text-slate-500'}`}>
                        {on ? <Check className="w-3.5 h-3.5 text-[#7FE0CB] shrink-0" /> : <span className="w-3.5 h-3.5 rounded-full ring-1 ring-white/20 shrink-0" />}
                        <span className="truncate">{sec}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-3 h-1 rounded-full bg-white/[.06] overflow-hidden"><div className="h-full bg-[#D4AF37] transition-[width] duration-300" style={{ width: `${p * 100}%` }} /></div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// SWIFT Renamer: payment-copy PDFs renamed to STUDENT NAME_PASSPORT, unclear scans set aside
// ---------------------------------------------------------------------------
const SWIFT_FILES = [
  { from: 'SR14 100226 6000.pdf', to: 'RAHIM UDDIN_A10000000.pdf', bank: 'MTB' },
  { from: 'MT103_0045821.pdf', to: 'NUSRAT JAHAN_A20000000.pdf', bank: 'BRAC Bank' },
  { from: 'CBL-SWIFT-2211.pdf', to: 'FARHAN SADIK_A01234567.pdf', bank: 'City Bank' },
  { from: 'scan_0012.pdf', to: null, bank: 'Scanned copy' },
  { from: 'pacs008_7731.pdf', to: 'AYESHA KHAN_A30000000.pdf', bank: 'ISO 20022' }
];

const SwiftRenamerDemo = () => {
  const [ref, inView] = useInView(0.15);
  const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [t, setT] = useState(reduce ? 999 : 0);
  const START = 6;
  const END = START + SWIFT_FILES.length * 2 + 14;
  useEffect(() => {
    if (!inView || reduce) return;
    const id = setInterval(() => setT((x) => (x >= END ? 0 : x + 1)), 320);
    return () => clearInterval(id);
  }, [inView]);
  const doneCount = Math.max(0, Math.min(SWIFT_FILES.length, Math.floor((t - START) / 2) + 1));
  const listening = t >= 2 && t < START;
  const finished = doneCount >= SWIFT_FILES.length;
  const renamed = SWIFT_FILES.slice(0, doneCount).filter((f) => f.to).length;
  const checks = SWIFT_FILES.slice(0, doneCount).filter((f) => !f.to).length;

  return (
    <div ref={ref} className="relative rounded-[28px] bg-[#0A1430] text-white overflow-hidden ax-grain ring-1 ring-white/10">
      <div className="ax-blob w-[380px] h-[380px] -right-20 -top-24 bg-[#D4AF37]/20" aria-hidden="true" />
      <div className="relative p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-[13px] text-slate-300">
            <FolderOpen className="w-4 h-4 text-[#D4AF37]" /> Tuition payments, November
          </div>
          <div className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-full text-[13px] transition-colors ${listening ? 'bg-[#D4AF37] text-[#0A1430] font-semibold' : t >= START ? 'bg-[#1FA88E]/15 text-[#7FE0CB]' : 'bg-white/[.06] text-slate-400'}`}>
            <Mic className={`w-4 h-4 ${listening ? 'ax-live' : ''}`} />
            {listening ? 'Say “Bismillah” to confirm' : t >= START ? 'Confirmed by voice' : 'Ready to rename'}
          </div>
        </div>

        <div className="mt-5 rounded-2xl overflow-hidden ring-1 ring-white/10">
          <div className="hidden sm:grid grid-cols-[1fr_24px_1.2fr_110px] gap-3 px-4 h-10 items-center bg-white/[.04] text-[12px] text-slate-400">
            <span>Original file</span><span /><span>Saved as</span><span>Bank</span>
          </div>
          {SWIFT_FILES.map((f, i) => {
            const on = i < doneCount;
            return (
              <div key={f.from} className={`grid sm:grid-cols-[1fr_24px_1.2fr_110px] gap-1 sm:gap-3 px-4 py-3 items-center border-t border-white/[.06] text-[13px] transition-colors duration-300 ${on && i === doneCount - 1 && !finished ? 'bg-[#D4AF37]/[.10]' : ''}`}>
                <span className="font-mono text-[12px] text-slate-400 truncate">{f.from}</span>
                <ArrowRight className={`hidden sm:block w-4 h-4 ${on ? 'text-[#D4AF37]' : 'text-slate-600'}`} />
                <span className={`truncate transition-opacity duration-300 ${on ? 'opacity-100' : 'opacity-0'}`}>
                  {f.to ? <span className="font-semibold text-white">{f.to}</span> : <span className="text-amber-300">Moved to Needs check</span>}
                </span>
                <span className={`text-[12px] transition-opacity duration-300 ${on ? 'opacity-100 text-slate-300' : 'opacity-0'}`}>{f.bank}</span>
              </div>
            );
          })}
        </div>

        <div className="mt-5 grid grid-cols-3 gap-px rounded-2xl overflow-hidden bg-white/[.08]">
          {[
            ['Renamed', renamed, 'text-[#7FE0CB]'],
            ['Needs check', checks, checks ? 'text-amber-300' : 'text-white'],
            ['Log saved', finished ? 'CSV' : '–', 'text-white']
          ].map(([k, v, cls]) => (
            <div key={k} className="bg-[#0A1430] p-4">
              <div className="text-[11.5px] text-slate-400">{k}</div>
              <div className={`ax-num ax-display text-[28px] leading-none mt-1 ${cls}`}>{v}</div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[12.5px] text-slate-400">Originals are never changed. Renamed copies go to the folder you choose. Works offline.</p>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Batch PDF Editor: mark one edit on a template, apply it to every similar PDF, download a ZIP
// ---------------------------------------------------------------------------
const BatchPdfDemo = () => {
  const [ref, inView] = useInView(0.15);
  const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [t, setT] = useState(reduce ? 999 : 0);
  const N = 24;
  const START = 7;
  const END = START + N + 12;
  useEffect(() => {
    if (!inView || reduce) return;
    const id = setInterval(() => setT((x) => (x >= END ? 0 : x + 1)), 170);
    return () => clearInterval(id);
  }, [inView]);
  const boxOn = t >= 2;
  const replaced = t >= 4;
  const applied = Math.max(0, Math.min(N, t - START + 1));
  const finished = applied >= N;

  return (
    <div ref={ref} className="relative rounded-[28px] bg-[#0A1430] text-white overflow-hidden ax-grain ring-1 ring-white/10">
      <div className="ax-blob w-[380px] h-[380px] -left-24 -top-24 bg-[#E88BB5]/20" aria-hidden="true" />
      <div className="relative grid lg:grid-cols-[1fr_1.1fr] gap-6 p-5 sm:p-7">
        {/* template page */}
        <div>
          <div className="text-[12px] text-slate-400 mb-2">Template: Letter of Acceptance</div>
          <div className="rounded-xl bg-white text-[#0A1430] p-6 aspect-[1/1.25] max-h-[420px] shadow-2xl flex flex-col gap-2.5">
            <div className="h-3 w-24 rounded bg-[#0A1430]/80" />
            <div className="text-[15px] font-semibold mt-3">Letter of Acceptance</div>
            {[90, 75, 85].map((w, i) => <div key={i} className="h-2 rounded bg-[#E2E6EE]" style={{ width: `${w}%` }} />)}
            <div className="mt-2 text-[12px] text-[#5A6478]">Tuition fee for the first semester</div>
            <div className="relative self-start">
              <div className={`text-[16px] font-semibold px-2 py-1 rounded transition-colors ${replaced ? 'text-[#0A1430]' : ''}`}>
                {replaced ? 'KRW 4,350,000' : 'KRW 4,200,000'}
              </div>
              <span className={`absolute -inset-1 rounded-md border-2 border-dashed border-[#D4AF37] transition-opacity duration-300 ${boxOn ? 'opacity-100' : 'opacity-0'}`} />
              {boxOn && <span className="ax-arrive absolute left-full ml-3 top-1/2 -translate-y-1/2 whitespace-nowrap text-[11px] px-2 h-5 inline-flex items-center rounded bg-[#D4AF37] text-[#0A1430] font-semibold">{replaced ? 'Edit marked once' : 'Select text'}</span>}
            </div>
            {[80, 92, 60, 70].map((w, i) => <div key={`b${i}`} className="h-2 rounded bg-[#E2E6EE]" style={{ width: `${w}%` }} />)}
            <div className="mt-auto flex justify-between items-end">
              <div className="h-6 w-20 rounded bg-[#E2E6EE]" />
              <div className="w-12 h-12 rounded-full ring-2 ring-[#0A1430]/20" />
            </div>
          </div>
        </div>

        {/* batch */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between text-[12px] text-slate-400 mb-2">
            <span>Batch: {N} acceptance letters</span>
            <span className="ax-num text-white text-[13px] font-semibold">{applied} / {N} updated</span>
          </div>
          <div className="grid grid-cols-6 gap-2">
            {Array.from({ length: N }).map((_, i) => {
              const on = i < applied;
              return (
                <div key={i} className={`relative aspect-[1/1.3] rounded-md transition-all duration-300 ${on ? 'bg-white' : 'bg-white/[.10]'} ${on && i === applied - 1 && !finished ? 'ring-2 ring-[#D4AF37] scale-105' : ''}`}>
                  <div className="absolute inset-x-1.5 top-2 space-y-1">
                    <div className={`h-[3px] rounded ${on ? 'bg-[#0A1430]/30' : 'bg-white/10'}`} />
                    <div className={`h-[3px] w-3/4 rounded ${on ? 'bg-[#0A1430]/20' : 'bg-white/10'}`} />
                    <div className={`h-[5px] w-1/2 rounded ${on ? 'bg-[#D4AF37]' : 'bg-white/15'}`} />
                  </div>
                  {on && <Check className="absolute bottom-1 right-1 w-3 h-3 text-[#13836E]" />}
                </div>
              );
            })}
          </div>
          <div className="mt-4 h-1.5 rounded-full bg-white/[.08] overflow-hidden"><div className="h-full bg-[#D4AF37] transition-[width] duration-200" style={{ width: `${(applied / N) * 100}%` }} /></div>
          <div className="mt-auto pt-5 flex flex-wrap items-center gap-3">
            <span className={`inline-flex items-center gap-2 h-10 px-4 rounded-full text-[13.5px] font-semibold transition-colors ${finished ? 'bg-[#D4AF37] text-[#0A1430]' : 'bg-white/[.06] text-slate-400'}`}>
              <Download className="w-4 h-4" /> Download all as ZIP
            </span>
            <span className="text-[12.5px] text-slate-400">Runs in your browser. Files never leave your computer.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const AUTOMATION_TOOLS = [
  {
    id: 'visa', label: 'Visa forms', icon: Plane,
    title: 'Korean e-visa forms, filled straight from your Excel sheet',
    desc: 'Type the student’s row number. Astron opens the Korea e-visa application and fills both pages: passport, contact, education, purpose of entry and funding. Your counselor only reviews, solves the CAPTCHA and submits.',
    before: '≈ 40 min', after: 'Seconds', compare: 'per student, typing by hand vs Astron filling'
  },
  {
    id: 'uni', label: 'University applications', icon: GraduationCap,
    title: 'Enter a student once, apply to every university',
    desc: 'Astron fills each university’s online application from one student profile and attaches the passport, transcripts, photo and study plan. Your counselor checks each one, pays the fee and submits.',
    before: '≈ 1 hr', after: 'Minutes', compare: 'per university application'
  },
  {
    id: 'swift', label: 'SWIFT renamer', icon: FileText,
    title: 'Tuition payment copies, renamed and filed in one click',
    desc: 'Drop a folder of SWIFT copies from MTB, BRAC Bank, City Bank or any SWIFT bank. Each copy is saved as STUDENT NAME_PASSPORT, unclear scans go to a Needs check folder, and a CSV log records every file.',
    before: 'One by one', after: 'One click', compare: 'for a whole folder of payment copies'
  },
  {
    id: 'pdf', label: 'Batch PDF editor', icon: Layers,
    title: 'Fix one letter, update all of them',
    desc: 'Mark a change once on a template, like a name, amount or date. Astron applies it in the same spot across every similar PDF, including Korean text, and gives you one ZIP. Files never leave your computer.',
    before: '24 edits', after: '1 edit', compare: 'for a batch of 24 similar letters'
  }
];
const AUTOMATION_DEMOS = { visa: VisaAutopilot, uni: UniversityAutopilot, swift: SwiftRenamerDemo, pdf: BatchPdfDemo };

const ROLE_TABS = [
  { id: 'agencies', label: 'Agency' },
  { id: 'universities', label: 'University' },
  { id: 'smes', label: 'Online store' }
];

// The three hero films made with HyperFrames. Put the MP4s in /public/videos/ (or change these paths).
const HERO_VIDEOS = [
  { id: 'agency', label: 'Agencies', title: 'The live lead', desc: 'A new inquiry answered inside the 15-minute window.', src: '/videos/astron-hero-agency.mp4', role: 'agencies', icon: GraduationCap },
  { id: 'store', label: 'Businesses', title: 'Every channel, one inbox', desc: 'WhatsApp, Messenger and 096 calls, answered by Bangla AI.', src: '/videos/astron-hero-store.mp4', role: 'smes', icon: MessageSquare },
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

      <div role="tablist" aria-label="Choose a film" className="mt-4 grid grid-cols-2 gap-2 sm:gap-3">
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

  const [solutionTab, setSolutionTab] = useState('agencies');
  const [automationTab, setAutomationTab] = useState('visa');
  const [deadlineView, setDeadlineView] = useState('calendar');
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

  const navLinks = [
    { id: 'deadlines', label: 'Deadlines' },
    { id: 'automation', label: 'Automation' },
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
            <button onClick={() => scrollToSection('pricing')} className="hidden md:block px-4 h-10 rounded-full text-[14px] text-slate-200 hover:bg-white/[.06] transition-colors">
              See pricing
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
            onClick={() => scrollToSection('deadlines')}
            className="ax-rise group inline-flex items-center gap-3 pl-1.5 pr-4 h-9 rounded-full border border-white/[.12] bg-white/[.03] text-[13px] text-slate-300 hover:border-[#D4AF37]/50 transition-colors"
            style={{ animationDelay: '.05s' }}
          >
            <span className="px-2.5 h-6 inline-flex items-center rounded-full bg-[#D4AF37] text-[#0A1430] text-[12px] font-semibold">New</span>
            <span className="hidden sm:inline">Deadline board for applications, DHL and visa dates</span>
            <span className="sm:hidden">Deadline board is live</span>
            <span className="inline-flex items-center gap-1 text-white">
              See it <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>

          <h1
            className="ax-display ax-rise mt-8 max-w-[1000px] text-[42px] leading-[1.03] sm:text-[64px] lg:text-[80px] font-[650] bg-gradient-to-b from-white via-white to-slate-400 bg-clip-text text-transparent pb-2"
            style={{ animationDelay: '.15s' }}
          >
            Never miss an application, DHL cut-off or visa date again.
          </h1>

          <p className="ax-rise mt-6 max-w-[640px] text-[17px] sm:text-[19px] leading-[1.6] text-slate-400" style={{ animationDelay: '.25s' }}>
            The workspace for study-abroad agencies, universities and growing businesses. Applications, deadlines, documents, WhatsApp and 096 calls in one place, built in Dhaka.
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
                            <span className="shrink-0 px-2.5 h-6 inline-flex items-center rounded-full bg-[#D4AF37]/15 text-[#F0DC9A] text-[11.5px] font-medium">New from Facebook ad</span>
                          </div>

                          <dl className="mt-6 grid grid-cols-3 gap-px rounded-xl overflow-hidden bg-white/[.06]">
                            {[
                              ['CGPA', '3.68'],
                              ['IELTS', '6.5'],
                              ['Documents', '6 / 8']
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
                            {['Inquiry captured from Facebook ad', 'Profile matched to your Korea desk', heroActionDone ? 'Contacted, call auto-logged' : 'Waiting for first contact'].map((s, i) => (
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
          AGENCY DAY-TO-DAY — deadline board (the key selling point)
      =================================================================== */}
      <section id="deadlines" className="py-24 lg:py-32 scroll-mt-16">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="grid lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-20 items-end">
            <Reveal className="ax-display text-[38px] sm:text-[54px] leading-[1.04] font-[620]" text="Your agency runs on deadlines. Astron makes sure none of them slip." />
            <p className="text-[17px] leading-[1.65] text-[#5A6478] max-w-[520px]">
              Application cut-offs, DHL pickups for original documents, embassy interviews, tuition deposits. Today they live in Excel sheets, WhatsApp groups and someone’s memory. Astron puts them on one board and reminds the right counselor before anything is late.
            </p>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
            <div role="tablist" aria-label="Deadline view" className="inline-flex p-1 rounded-full bg-white ring-1 ring-[#E2E6EE]">
              {[['calendar', 'Admissions calendar', Calendar], ['tasks', 'Task list', Layers]].map(([k, label, Icon]) => (
                <button
                  key={k}
                  role="tab"
                  aria-selected={deadlineView === k}
                  onClick={() => setDeadlineView(k)}
                  className={`h-10 px-4 rounded-full text-[14px] font-medium inline-flex items-center gap-2 transition-colors ${deadlineView === k ? 'bg-[#0A1430] text-white' : 'text-[#5A6478] hover:text-[#0A1430]'}`}
                >
                  <Icon className="w-4 h-4" /> {label}
                </button>
              ))}
            </div>
            <span className="text-[13px] text-[#5A6478]">Sample universities and students</span>
          </div>
          <div className="mt-5">
            {deadlineView === 'calendar' ? <AdmissionsCalendar /> : <DeadlineBoard />}
          </div>

          <div className="mt-20">
            <h3 className="ax-display-sm text-[26px] sm:text-[30px]">What changes for your counselors</h3>
            <div className="mt-8 rounded-[24px] bg-white ring-1 ring-[#E2E6EE] overflow-hidden">
              <div className="hidden md:grid grid-cols-[200px_1fr_1fr] px-7 py-4 border-b border-[#E2E6EE] text-[13px] text-[#5A6478]">
                <span>Daily task</span><span>Today</span><span>With Astron</span>
              </div>
              {AGENCY_PAINS.map((p) => (
                <div key={p.task} className="grid md:grid-cols-[200px_1fr_1fr] gap-2 md:gap-6 px-5 sm:px-7 py-5 border-b last:border-b-0 border-[#E2E6EE]">
                  <div className="flex items-center gap-2.5 font-semibold text-[15px]">
                    <span className="w-8 h-8 rounded-xl bg-[#F4F6FA] grid place-items-center text-[#0A1430] shrink-0"><p.icon className="w-4 h-4" /></span>
                    {p.task}
                  </div>
                  <p className="text-[14.5px] leading-[1.6] text-[#5A6478] flex gap-2"><X className="w-4 h-4 mt-0.5 shrink-0 text-rose-400" />{p.before}</p>
                  <p className="text-[14.5px] leading-[1.6] text-[#0A1430] flex gap-2"><Check className="w-4 h-4 mt-0.5 shrink-0 text-[#13836E]" />{p.after}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          AUTOMATION SUITE — visa forms, university applications, SWIFT renamer, batch PDF editor
      =================================================================== */}
      <section id="automation" className="py-24 lg:py-32 bg-white border-y border-[#E2E6EE] scroll-mt-16">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="grid lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-20 items-end">
            <Reveal className="ax-display text-[38px] sm:text-[54px] leading-[1.04] font-[620]" text="The paperwork that eats your day, done in seconds." />
            <p className="text-[17px] leading-[1.65] text-[#5A6478] max-w-[520px]">
              Visa forms, university applications, tuition payment copies and letters used to mean hours of typing and renaming. Astron does the repetitive part. Your team checks the result and presses submit.
            </p>
          </div>

          <div role="tablist" aria-label="Automation tools" className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-2">
            {AUTOMATION_TOOLS.map((tool) => {
              const on = automationTab === tool.id;
              return (
                <button
                  key={tool.id}
                  role="tab"
                  aria-selected={on}
                  onClick={() => setAutomationTab(tool.id)}
                  className={`text-left rounded-2xl p-4 ring-1 transition-colors ${on ? 'bg-[#0A1430] text-white ring-[#0A1430]' : 'bg-[#F4F6FA] ring-[#E2E6EE] hover:ring-[#0A1430]/30'}`}
                >
                  <tool.icon className={`w-5 h-5 ${on ? 'text-[#D4AF37]' : 'text-[#0A1430]'}`} />
                  <div className="mt-3 text-[15px] font-semibold">{tool.label}</div>
                  <div className={`mt-1 text-[12.5px] ${on ? 'text-slate-300' : 'text-[#5A6478]'}`}>{tool.before} → {tool.after}</div>
                </button>
              );
            })}
          </div>

          {(() => {
            const tool = AUTOMATION_TOOLS.find((x) => x.id === automationTab);
            const Demo = AUTOMATION_DEMOS[tool.id];
            return (
              <div key={tool.id} className="ax-arrive mt-8">
                <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6 lg:gap-12 items-end">
                  <div>
                    <h3 className="ax-display-sm text-[26px] sm:text-[32px] leading-[1.15]">{tool.title}</h3>
                    <p className="mt-3 text-[16px] leading-[1.65] text-[#5A6478] max-w-[640px]">{tool.desc}</p>
                  </div>
                  <div className="grid grid-cols-2 rounded-2xl ring-1 ring-[#E2E6EE] overflow-hidden">
                    <div className="p-4 bg-[#F4F6FA]">
                      <div className="text-[12px] text-[#5A6478] inline-flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> By hand</div>
                      <div className="ax-display ax-num text-[30px] leading-none mt-1.5 text-[#5A6478] line-through decoration-rose-300 decoration-2">{tool.before}</div>
                    </div>
                    <div className="p-4 bg-[#0A1430] text-white">
                      <div className="text-[12px] text-[#F0DC9A] inline-flex items-center gap-1.5"><Zap className="w-3.5 h-3.5" /> With Astron</div>
                      <div className="ax-display ax-num text-[30px] leading-none mt-1.5">{tool.after}</div>
                    </div>
                    <div className="col-span-2 px-4 py-2 text-[12px] text-[#5A6478] border-t border-[#E2E6EE]">{tool.compare}</div>
                  </div>
                </div>
                <div className="mt-6">
                  <Demo />
                </div>
                <p className="mt-3 text-[12.5px] text-[#5A6478]">Sample students, banks and files. Times are typical estimates.</p>
              </div>
            );
          })()}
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
                features: ['Up to 10 seats with supervisor KPI views', '096 call center, browser dialer and recording', 'Deadline board with DHL, visa and payment reminders', 'Visa and university application autopilot', 'SWIFT renamer and batch PDF editor', 'Bangla and Banglish AI replies with human handoff', 'Meta Conversions API, SSLCommerz and bKash links'],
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
              <p className="text-[16px] leading-[1.65] text-slate-300">A 15-minute walkthrough tailored to your agency, university or business, using your own deadlines and intakes.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button onClick={() => openDemoWithContext()} className={`${btnGold} h-[52px] px-7 text-[15px]`}>
                  <Calendar className="w-4 h-4" /> Book a 15-minute demo
                </button>
                <button onClick={() => scrollToSection('deadlines')} className={`${btnGhostDark} h-[52px] px-6 text-[15px]`}>See the deadline board</button>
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
              <p className="mt-4 max-w-[340px] leading-[1.65]">Applications, deadlines, DHL tracking, messaging and 096 cloud calling for agencies, universities and businesses. Built in Dhaka, Bangladesh.</p>
              <div className="mt-5 flex flex-wrap gap-2 text-[12.5px]">
                <span className="px-3 h-7 inline-flex items-center rounded-full ring-1 ring-[#E2E6EE]">Meta Cloud API</span>
                <span className="px-3 h-7 inline-flex items-center rounded-full ring-1 ring-[#E2E6EE]">BTRC-licensed IPTSP partner</span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="text-[#0A1430] font-medium">Products</div>
              <button onClick={() => scrollToSection('solutions')} className="block hover:text-[#0A1430]">Astron Admit, for agencies and universities</button>
              <button onClick={() => scrollToSection('solutions')} className="block hover:text-[#0A1430]">Astron Comm, for stores, clinics and SMEs</button>
              <button onClick={() => scrollToSection('deadlines')} className="block hover:text-[#0A1430]">Deadline board, for applications, DHL and visas</button>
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
                    ['Student documents', 'Passports, transcripts and bank statements uploaded to a workspace are encrypted and visible only to that agency’s permitted staff.'],
                    ['Official APIs and telecom', 'WhatsApp Business Cloud API, Messenger, Instagram and 096 IPTSP telephony integrations follow Meta Platform Policies and BTRC regulations.']
                  ]
                : [
                    ['Service scope', 'Astron provides cloud communication, workflow automation and admissions / order CRM software on monthly or annual plans.'],
                    ['Reminders', 'Deadline, DHL and visa reminders help teams stay on time. Agencies remain responsible for meeting university and embassy deadlines.'],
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
