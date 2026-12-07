import React, { useState, useEffect, useRef } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BarChart3,
  Bot,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  Download,
  FileCheck,
  FileSearch,
  FileText,
  FolderOpen,
  GraduationCap,
  Headphones,
  Inbox,
  Layers,
  Lock,
  Mail,
  Menu,
  MessageSquare,
  Mic,
  Minus,
  MousePointer,
  Package,
  Pause,
  PhoneCall,
  Plane,
  Play,
  Plus,
  Presentation,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Ticket,
  TrendingUp,
  Truck,
  UserCheck,
  Users,
  X,
  Zap
} from 'lucide-react';

import { BUSINESS_PHONE, LEADS_WHATSAPP } from './config.js';
import { DocumentCheckerSection } from './DocumentChecker.jsx';
import { AgencyCalendarSection } from './AgencyCalendar.jsx';
import { ToolVideosSection } from './ToolVideos.jsx';
import { toolsForStep } from './tools.js';
import { BeforeAfterSection, FaqSection, FinalCta } from './SellSections.jsx';
import { ProductPreviewSection } from './ProductPreview.jsx';

// ============================================================================
// LEADS: the demo form opens WhatsApp with the message ready to send
// ============================================================================
const isValidContact = (value) => {
  const v = value.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
  const n = v.replace(/[\s().-]/g, '');
  if (/^(\+?880|00880|0)1/.test(n)) return /^(\+?880|00880|0)1[3-9]\d{8}$/.test(n);
  return /^\+[1-9]\d{8,14}$/.test(n);
};

const buildLeadLink = (form, plan) => {
  const lines = [
    'Hello, I want a 15-minute ASTRON demo.',
    `Name: ${form.name.trim()}`,
    form.organization.trim() ? `Agency: ${form.organization.trim()}` : null,
    `Contact: ${form.phoneOrEmail.trim()}`,
    `Plan: ${plan}`
  ].filter(Boolean);
  return `https://wa.me/${LEADS_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
};

// ============================================================================
// BRAND DESIGN TOKENS & GEOMETRIC ASTRON SVG WORDMARK
// ============================================================================
const TOKENS = {
  ink: '#0A0908',
  surface: '#FFFFFF',
  muted: '#F7F7F8',
  line: '#EBEBEB',
  gold: '#D4AF37',
  goldHover: '#E5A93C',
  emerald: '#1FA88E',
  indigo: '#5227EB'
};

const AstronLogo = ({ darkText = true, size = 'md' }) => {
  const textColor = darkText ? TOKENS.ink : '#F8FAFC';
  const height = size === 'sm' ? 22 : size === 'lg' ? 36 : 26;
  return (
    <div className="inline-flex items-center select-none">
      <svg
        height={height}
        viewBox="0 0 218 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-auto"
        aria-label="ASTRON"
      >
        <path d="M4 32L17.2 4H22.8L36 32H29.4L20 11.4L10.6 32H4Z" fill={textColor} />
        <path d="M20 20.5L24.5 29H15.5L20 20.5Z" fill={TOKENS.gold} />
        <path
          d="M44.5 25.4C46.8 27.1 50.1 28 53.5 28C57.4 28 59.6 26.6 59.6 24.4C59.6 22.3 57.7 21.4 52.8 20.6C46.3 19.6 42.4 17.5 42.4 12.2C42.4 6.9 47.1 3.6 53.8 3.6C58.3 3.6 62.1 4.8 64.9 6.8L61.8 11.2C59.5 9.6 56.7 8.7 53.7 8.7C50.2 8.7 48.3 10.1 48.3 12C48.3 14 50.1 14.8 55.1 15.6C61.7 16.7 65.6 18.8 65.6 24.1C65.6 29.8 60.7 33.1 53.4 33.1C48.2 33.1 43.9 31.7 41.2 29.5L44.5 25.4Z"
          fill={textColor}
        />
        <path d="M80.5 9.2H71.2V4H95.8V9.2H86.5V32.5H80.5V9.2Z" fill={textColor} />
        <path
          d="M103.5 4H117.2C123.8 4 127.8 7.5 127.8 13.1C127.8 17.4 125.3 20.5 121.2 21.6L128.6 32.5H121.6L115.1 22.4H109.5V32.5H103.5V4ZM116.7 17.4C120.1 17.4 121.9 15.8 121.9 13.1C121.9 10.4 120.1 9 116.7 9H109.5V17.4H116.7Z"
          fill={textColor}
        />
        <path
          d="M150.2 3.5C159.1 3.5 165.4 9.7 165.4 18.2C165.4 26.8 159.1 33 150.2 33C141.3 33 135 26.8 135 18.2C135 9.7 141.3 3.5 150.2 3.5ZM150.2 27.6C155.6 27.6 159.3 23.7 159.3 18.2C159.3 12.8 155.6 8.9 150.2 8.9C144.8 8.9 141.1 12.8 141.1 18.2C141.1 23.7 144.8 27.6 150.2 27.6Z"
          fill={textColor}
        />
        <path
          d="M174.5 4H180.2L194.8 22.8V4H200.6V32.5H195.3L180.3 13.2V32.5H174.5V4Z"
          fill={textColor}
        />
        <rect x="207" y="26.5" width="6" height="6" rx="1" fill={TOKENS.gold} />
      </svg>
    </div>
  );
};

// ============================================================================
// RUNTIME TAILWIND & CHOREOGRAPHED TRANSITION STYLES
// ============================================================================
const useTailwindRuntime = () => {
  useEffect(() => {
    const probe = document.createElement('div');
    probe.className = 'bg-[#0A0908]';
    probe.style.display = 'none';
    document.body.appendChild(probe);
    const loaded = getComputedStyle(probe).backgroundColor === 'rgb(10, 9, 8)';
    probe.remove();
    if (loaded || document.getElementById('ax-tw-cdn')) return;
    const script = document.createElement('script');
    script.id = 'ax-tw-cdn';
    script.src = 'https://cdn.tailwindcss.com';
    document.head.appendChild(script);
  }, []);
};

const MotionStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Geist:wght@400..800&display=swap');
    html { scroll-behavior: smooth; }
    .ax-root {
      background: #FFFFFF;
      color: #0A0908;
      font-family: 'Geist', ui-sans-serif, system-ui, -apple-system, sans-serif;
      font-feature-settings: 'ss01', 'cv11';
    }
    .ax-display {
      font-family: 'Geist', ui-sans-serif, system-ui, -apple-system, sans-serif;
      letter-spacing: -0.042em;
    }
    .ax-display-sm {
      font-family: 'Geist', ui-sans-serif, system-ui, -apple-system, sans-serif;
      letter-spacing: -0.025em;
      font-weight: 600;
    }
    .ax-num { font-variant-numeric: tabular-nums; }
    .ax-root :focus-visible { outline: 2px solid #D4AF37; outline-offset: 2px; border-radius: 10px; }

    /* Word-by-word masked reveal */
    .ax-w { display: inline-block; overflow: hidden; vertical-align: top; padding-bottom: .1em; margin-bottom: -.1em; }
    .ax-w > span {
      display: inline-block;
      transform: translateY(112%);
      transition: transform .8s cubic-bezier(.2, .7, .1, 1);
      transition-delay: calc(var(--i) * 38ms);
    }
    .ax-in .ax-w > span { transform: none; }

    @keyframes ax-rise {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: none; }
    }
    @keyframes ax-arrive {
      0% { opacity: 0; transform: translateY(-8px) scale(.985); }
      100% { opacity: 1; transform: none; }
    }
    @keyframes ax-modal-pop {
      0% { opacity: 0; transform: translateY(14px) scale(.96); }
      100% { opacity: 1; transform: none; }
    }
    @keyframes ax-pulse { 0%, 100% { opacity: .4 } 50% { opacity: 1 } }
    @keyframes ax-marquee { to { transform: translateX(-50%) } }
    @keyframes ax-beam-flow {
      from { stroke-dashoffset: 36; }
      to { stroke-dashoffset: 0; }
    }

    .ax-rise { opacity: 0; animation: ax-rise .75s cubic-bezier(.2, .7, .1, 1) forwards; }
    .ax-arrive { animation: ax-arrive .32s cubic-bezier(.2, .7, .1, 1) both; }
    .ax-modal-pop { animation: ax-modal-pop .3s cubic-bezier(.2, .8, .2, 1) both; }
    .ax-live { animation: ax-pulse 1.6s ease-in-out infinite; }
    .ax-marquee { animation: ax-marquee 34s linear infinite; }
    .ax-marquee-wrap:hover .ax-marquee { animation-play-state: paused; }
    .ax-beam { stroke-dasharray: 6 6; animation: ax-beam-flow 1.1s linear infinite; }

    .ax-fan { transform: translateY(var(--y)) rotate(var(--r)); transition: transform .45s cubic-bezier(.2, .7, .1, 1), box-shadow .3s; }
    .group:hover .ax-fan, .group:focus-visible .ax-fan { transform: translateY(calc(var(--y) - 14px)) rotate(0deg); }
    @media (max-width: 767px) { .ax-fan { transform: none; } }

    .ax-spot {
      --x: 50%;
      --y: 50%;
      transition: transform .3s cubic-bezier(.2, .7, .1, 1), box-shadow .3s ease, border-color .25s ease;
    }
    .ax-spot:hover {
      transform: translateY(-3px);
      background-image: radial-gradient(360px circle at var(--x) var(--y), rgba(212, 175, 55, .14), transparent 50%);
    }

    /* Korea Portal Video Stage Styles */
    .kv-stage {
      position: relative;
      width: 100%;
      aspect-ratio: 16/9;
      background: #ffffff;
      border-radius: 20px;
      overflow: hidden;
      color: #222;
      box-shadow: 0 24px 60px -24px rgba(10, 9, 8, 0.25);
      border: 1px solid #EBEBEB;
    }
    .kv-sc {
      position: absolute;
      inset: 0;
      opacity: 0;
      pointer-events: none;
      transition: opacity .45s ease;
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: 24px 32px;
    }
    .kv-sc.on {
      opacity: 1;
      pointer-events: auto;
    }
    .kv-pt {
      padding: 0;
      justify-content: flex-start;
      font-family: Arial, Helvetica, sans-serif;
    }
    .kv-pw {
      position: absolute;
      left: 0;
      top: 0;
      width: 1000px;
      transform-origin: 0 0;
    }
    .kv-pg {
      padding: 16px 110px 44px;
      transition: transform .85s cubic-bezier(.22, .68, 0, 1);
      font-size: 11.5px;
    }
    .kv-tt { color: #d7202a; font-size: 24px; font-weight: bold; margin-bottom: 12px; }
    .kv-h { font-size: 15px; font-weight: bold; border-left: 4px solid #333; padding-left: 9px; margin: 16px 0 8px; }
    .kv-sh { background: #e9edf1; padding: 9px 14px; font-weight: bold; font-size: 13px; margin-top: 20px; border-top: 2px solid #bbb; }
    .kv-r { display: grid; grid-template-columns: 150px 1fr; border-bottom: 1px solid #ccc; }
    .kv-r.f { border-top: 1px solid #ccc; }
    .kv-r > span { background: #f3f3f3; padding: 8px; font-weight: bold; display: flex; align-items: center; }
    .kv-r > div { padding: 5px 10px; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .kv-r2 { display: grid; grid-template-columns: 150px 1fr 150px 1fr; border-bottom: 1px solid #ccc; }
    .kv-r2 > span { background: #f3f3f3; padding: 8px; font-weight: bold; display: flex; align-items: center; }
    .kv-r2 > div { padding: 5px 10px; display: flex; align-items: center; }
    .kv-in {
      border: 1px solid #bbb;
      background: #fff;
      height: 22px;
      min-width: 145px;
      padding: 0 6px;
      display: inline-flex;
      align-items: center;
      transition: background .25s, border-color .25s;
    }
    .kv-in.dn { background: #eef6ff; border-color: #93b4f5; }
    .kv-o { display: inline-flex; align-items: center; gap: 4px; margin-right: 8px; }
    .kv-o i { width: 12px; height: 12px; border: 1px solid #777; border-radius: 50%; display: inline-block; box-sizing: border-box; }
    .kv-o i.on { border: 4px solid #1a73e8; }
    .kv-bN { background: #5c8a1e; color: #fff; padding: 7px 18px; font-weight: bold; transition: all .2s; border-radius: 3px; }
    .kv-bN.wait { box-shadow: 0 0 0 4px #fde68a; }
    .kv-bdg {
      position: absolute;
      right: 12px;
      top: 12px;
      background: #fff;
      border: 1px solid #c7d2fe;
      border-radius: 12px;
      padding: 9px 12px;
      font-size: 11px;
      width: 195px;
      box-shadow: 0 8px 24px -8px rgba(0,0,0,.15);
      transition: all .3s;
    }
    .kv-bdg.wt { border-color: #f59e0b; background: #fffbeb; }

    @media (max-width: 639px) {
      .kv-stage { aspect-ratio: 1/1; }
      .kv-sc { padding: 14px 16px; overflow-y: auto; }
      .kv-sc.kv-pt { padding: 0; }
      .kv-bdg { width: 150px; font-size: 10px; padding: 6px 8px; top: auto; bottom: 10px; }
    }

    @media (prefers-reduced-motion: reduce) {
      .ax-w > span { transform: none !important; transition: none !important; }
      .ax-rise, .ax-arrive, .ax-modal-pop, .ax-marquee, .ax-live, .ax-beam {
        animation: none !important;
        opacity: 1 !important;
      }
      .ax-fan, .ax-spot:hover { transform: none !important; }
      html { scroll-behavior: auto; }
    }
  `}</style>
);

// ============================================================================
// MOTION HOOKS & REUSABLE VISUAL PRIMITIVES
// ============================================================================
const useInViewOnce = (threshold = 0.2) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, inView];
};

const RevealHeading = ({ text, className = '', as: Tag = 'h2' }) => {
  const [ref, inView] = useInViewOnce(0.25);
  const words = text.split(' ');
  return (
    <Tag ref={ref} className={`${className} ${inView ? 'ax-in' : ''}`} aria-label={text}>
      {words.map((word, idx) => (
        <React.Fragment key={idx}>
          <span className="ax-w" aria-hidden="true" style={{ '--i': idx }}>
            <span>{word}</span>
          </span>
          {idx < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </Tag>
  );
};

const AnimatedCounter = ({ value }) => {
  const ref = useRef(null);
  const match = String(value).match(/^([^\d]*)([\d.,]+)(.*)$/);
  const rawNum = match ? match[2].replace(/,/g, '') : '0';
  const target = parseFloat(rawNum);
  const hasComma = !!(match && match[2].includes(','));
  const decimals = rawNum.includes('.') ? rawNum.split('.')[1].length : 0;

  const formatNum = (n) =>
    hasComma ? Math.round(n).toLocaleString('en-IN') : n.toFixed(decimals);

  const [display, setDisplay] = useState(match ? formatNum(0) : value);

  useEffect(() => {
    if (!match) return;
    const el = ref.current;
    if (!el) return;
    if (
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
      !('IntersectionObserver' in window)
    ) {
      setDisplay(formatNum(target));
      return;
    }
    let rafId;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const duration = 1200;
        const tick = (now) => {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          setDisplay(formatNum(target * eased));
          if (progress < 1) rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      },
      { threshold: 0.35 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [value]);

  return <span ref={ref}>{match ? `${match[1]}${display}${match[3]}` : value}</span>;
};

const SpotlightCard = ({ children, className = '', style = {} }) => {
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--y', `${e.clientY - rect.top}px`);
  };
  return (
    <div onMouseMove={handleMouseMove} className={`ax-spot ${className}`} style={style}>
      {children}
    </div>
  );
};

// ============================================================================
// THE COMPLETE 13-STEP AGENCY LIFECYCLE DATA & VISUAL EXPLORER
// ============================================================================
const LIFECYCLE_PHASES = [
  {
    id: 'phase1',
    code: 'PHASE 01',
    title: 'Token & Leads',
    range: 'Steps 1 – 2',
    accent: '#5227EB',
    badgeBg: 'bg-[#5227EB]/10 text-[#5227EB]'
  },
  {
    id: 'phase2',
    code: 'PHASE 02',
    title: 'Enrollment to Offer Letter',
    range: 'Steps 3 – 10',
    accent: '#D4AF37',
    badgeBg: 'bg-[#D4AF37]/20 text-[#9A7410]'
  },
  {
    id: 'phase3',
    code: 'PHASE 03',
    title: 'Embassy, Flight & Revenue',
    range: 'Steps 11 – 13',
    accent: '#1FA88E',
    badgeBg: 'bg-[#1FA88E]/15 text-[#13836E]'
  }
];

const THIRTEEN_STEPS = [
  // PHASE 1: TOKEN & LEADS
  {
    step: 1,
    phase: 'phase1',
    shortTitle: 'Token & Lead Management',
    headline: 'Every Token from WhatsApp, Facebook, 096 Calls & Student Portal in One Queue',
    timeSaved: 'All inquiries in one queue',
    icon: Inbox,
    visualType: 'step1-leads'
  },
  {
    step: 2,
    phase: 'phase1',
    shortTitle: 'Convert to Real Student',
    headline: '1-Click Conversion From Inquiry Token to Enrolled Student File',
    timeSaved: 'Zero re-typing • Instant ID',
    icon: UserCheck,
    visualType: 'step2-convert'
  },
  // PHASE 2: ENROLLMENT TO OFFER LETTER
  {
    step: 3,
    phase: 'phase2',
    shortTitle: 'Collect Documents',
    headline: 'Structured Student Document Vault with Automated WhatsApp Checklists',
    timeSaved: 'No scattered chats',
    icon: FolderOpen,
    visualType: 'step3-collect'
  },
  {
    step: 4,
    phase: 'phase2',
    shortTitle: 'Revise Wrong Documents',
    headline: 'Flag Blurry Scans or Expired Bank Solvency & Request Fixed Copies in 1 Tap',
    timeSaved: 'Fix requests in one place',
    icon: RefreshCw,
    visualType: 'step4-revise'
  },
  {
    step: 5,
    phase: 'phase2',
    shortTitle: 'Select University to Apply',
    headline: 'Instant Reach / Match / Safe Shortlist by CGPA, Tuition Budget & MOI/IELTS',
    timeSaved: 'Shortlist by your own rules',
    icon: GraduationCap,
    visualType: 'step5-university'
  },
  {
    step: 6,
    phase: 'phase2',
    shortTitle: 'Doing Application',
    headline: 'One Student Profile Prepares Multiple University Applications',
    timeSaved: 'One profile, many portals',
    icon: Layers,
    visualType: 'step6-apply'
  },
  {
    step: 7,
    phase: 'phase2',
    shortTitle: 'COA, Invoice & DHL Originals',
    headline: 'Log University COA & Tuition Invoice + Track DHL AWB Pickup & Delivery',
    timeSaved: 'DHL dates on file',
    icon: Truck,
    visualType: 'step7-dhl'
  },
  {
    step: 8,
    phase: 'phase2',
    shortTitle: 'Collect SWIFT Copy',
    headline: 'Capture Tuition Wire SWIFT Slips From Student or Bank (MTB, BRAC, City)',
    timeSaved: 'Centralized receipt log',
    icon: CreditCard,
    visualType: 'step8-swift-collect'
  },
  {
    step: 9,
    phase: 'phase2',
    shortTitle: 'Rename SWIFT & Send w/ DHL',
    headline: 'Auto-Rename SWIFT as NAME_PASSPORT.pdf & Bundle With DHL Invoice to University',
    timeSaved: '1-click rename + email',
    icon: Mail,
    visualType: 'step9-swift-rename'
  },
  {
    step: 10,
    phase: 'phase2',
    shortTitle: 'Offer Letters Shared Individually',
    headline: 'Extract Batch Offer Letters & Dispatch Each Student’s Letter Privately',
    timeSaved: '1-click individual WhatsApp',
    icon: Award,
    visualType: 'step10-offer'
  },
  // PHASE 3: FINAL PART
  {
    step: 11,
    phase: 'phase3',
    shortTitle: 'Visa Form & Status Bot',
    headline: 'The Bot Fills the Korean Visa Form & Checks Visa Statuses in Bulk',
    timeSaved: 'Replaces 15–20 min of typing by hand',
    icon: ShieldCheck,
    visualType: 'step11-embassy'
  },
  {
    step: 12,
    phase: 'phase3',
    shortTitle: 'Air Ticket (Student Pays Direct)',
    headline: 'Send Curated Flight Window & Arrival Checklist — Student Pays Airline Directly',
    timeSaved: 'Zero agency ticket float',
    icon: Plane,
    visualType: 'step12-ticket'
  },
  {
    step: 13,
    phase: 'phase3',
    shortTitle: 'Collect Service Charge',
    headline: 'Issue Final Service Charge Invoice via bKash / SSLCommerz & Close File',
    timeSaved: 'Fee record on file',
    icon: CheckCircle2,
    visualType: 'step13-revenue'
  }
];

const LifecycleVisualStage = ({ stepObj, onJumpVideo }) => {
  // Interactive mini-controls inside the visual stage
  const [converted, setConverted] = useState(false);
  const [docFixed, setDocFixed] = useState(false);
  const [selectedUnis, setSelectedUnis] = useState({});
  const [swiftRenamed, setSwiftRenamed] = useState(false);
  const [offersSent, setOffersSent] = useState(false);
  const [servicePaid, setServicePaid] = useState(false);
  const [applied, setApplied] = useState(false);

  switch (stepObj.visualType) {
    case 'step1-leads':
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              ['WhatsApp & FB', '28 Tokens', '#25A35A'],
              ['096 Cloud Calls', '14 Calls', '#D9251C'],
              ['Student Portal', '19 Verified', '#5227EB']
            ].map(([src, cnt, col]) => (
              <div key={src} className="p-3 rounded-xl bg-white ring-1 ring-[#EBEBEB]">
                <div className="text-[11px] text-[#6B6B6B]">{src}</div>
                <div className="text-base font-bold mt-0.5" style={{ color: col }}>
                  {cnt}
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 rounded-2xl bg-white ring-1 ring-[#EBEBEB] space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm">Token #TK-409 • Farhan Sadik</span>
              <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 font-bold">
                New inquiry
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-[#F7F7F8] text-[#555]">
              "Vaiya, CGPA 3.68 ar IELTS 6.5 ache. Fall 2027 e Hanyang University te apply kora jabe?"
            </div>
            <div className="p-2.5 rounded-xl bg-[#FBF6E6] ring-1 ring-[#D4AF37]/40">
              <span className="text-[10.5px] font-bold text-[#9A7410] block">
                Sample reply • Assigned to Counselor Sadia
              </span>
              "Ji Farhan vai! Apnar CGPA 3.68 &amp; IELTS 6.5 Hanyang-er jonno eligible. Counselor Sadia apnake 096 line-e call korchen."
            </div>
          </div>
        </div>
      );

    case 'step2-convert':
      return (
        <div className="p-5 rounded-2xl bg-white ring-1 ring-[#EBEBEB] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-[#6B6B6B]">Token #TK-409 → Student Record</div>
              <div className="text-lg font-bold">Farhan Sadik</div>
            </div>
            <button
              onClick={() => setConverted(!converted)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                converted ? 'bg-[#1FA88E] text-white' : 'bg-[#0A0908] text-[#D4AF37]'
              }`}
            >
              {converted ? 'Enrolled Student #ST-2027-088 ✓' : 'Click to Convert Token'}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-[#F7F7F8]">
              <div className="text-[#6B6B6B]">Target Country</div>
              <div className="font-bold mt-0.5">South Korea (D-2)</div>
            </div>
            <div className="p-3 rounded-xl bg-[#F7F7F8]">
              <div className="text-[#6B6B6B]">Intake Window</div>
              <div className="font-bold mt-0.5">Fall 2027</div>
            </div>
            <div className="p-3 rounded-xl bg-[#F7F7F8]">
              <div className="text-[#6B6B6B]">File Owner</div>
              <div className="font-bold mt-0.5">Sadia Rahman</div>
            </div>
          </div>
        </div>
      );

    case 'step3-collect':
      return (
        <div className="p-5 rounded-2xl bg-white ring-1 ring-[#EBEBEB] space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold">Student Upload Vault • #ST-2027-088</span>
            <span className="text-[#13836E] font-bold">Auto WhatsApp Reminder Active</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            {[
              ['E-Passport Bio Page', 'Uploaded • PDF', true],
              ['HSC & BSc Transcripts', 'Uploaded • PDF', true],
              ['IELTS 6.5 Certificate', 'Uploaded • PDF', true],
              ['Bank Solvency (৳20L)', 'Uploaded • PDF', true]
            ].map(([name, st, ok]) => (
              <div key={name} className="p-3 rounded-xl bg-[#F7F7F8] flex items-center justify-between">
                <div>
                  <div className="font-bold">{name}</div>
                  <div className="text-[#13836E] text-[11px]">{st}</div>
                </div>
                {ok && <CheckCircle2 className="w-4 h-4 text-[#1FA88E]" />}
              </div>
            ))}
          </div>
        </div>
      );

    case 'step4-revise':
      return (
        <div className="p-5 rounded-2xl bg-white ring-1 ring-[#EBEBEB] space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-[#6B6B6B]">Document Check</span>
            <button
              onClick={() => setDocFixed(!docFixed)}
              className="px-3 py-1.5 rounded-lg bg-[#0A0908] text-[#D4AF37] text-xs font-bold"
            >
              {docFixed ? 'All Re-Uploads Verified ✓' : 'Simulate Student Re-Upload'}
            </button>
          </div>
          <div className="space-y-2 text-xs">
            <div
              className={`p-3 rounded-xl ring-1 flex items-center justify-between ${
                docFixed ? 'bg-[#1FA88E]/[.08] ring-[#1FA88E]/40' : 'bg-rose-50 ring-rose-200'
              }`}
            >
              <div>
                <div className="font-bold">Bank_Solvency_Certificate.pdf</div>
                <div className={docFixed ? 'text-[#13836E]' : 'text-rose-700'}>
                  {docFixed
                    ? '✓ Updated 30-day fresh bank certificate verified'
                    : '✕ Flagged: Issued > 30 days ago — 1-tap WhatsApp fix link sent'}
                </div>
              </div>
              <span className="font-bold">{docFixed ? 'VALID' : 'FIX NEEDED'}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#F7F7F8] flex items-center justify-between">
              <div>
                <div className="font-bold">Passport_Scan_Color.pdf</div>
                <div className="text-[#13836E]">✓ MRZ code &amp; edges crisp (300 DPI)</div>
              </div>
              <span className="font-bold text-[#13836E]">VALID</span>
            </div>
          </div>
        </div>
      );

    case 'step5-university':
      return (
        <div className="p-5 rounded-2xl bg-white ring-1 ring-[#EBEBEB] space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold">Sample shortlist (CGPA 3.68 • IELTS 6.5)</span>
            <span className="text-[#6B6B6B]">Click to toggle apply list</span>
          </div>
          {[
            { key: 'Hanyang', name: 'Sample University A', tier: 'Match' },
            { key: 'Gachon', name: 'Sample University B', tier: 'Safe' },
            { key: 'Korea', name: 'Sample University C', tier: 'Reach' }
          ].map((u) => {
            const on = !!selectedUnis[u.key];
            return (
              <button
                key={u.key}
                onClick={() => setSelectedUnis((p) => ({ ...p, [u.key]: !p[u.key] }))}
                className={`w-full p-3 rounded-xl ring-1 flex items-center justify-between text-xs text-left transition ${
                  on ? 'bg-[#FBF6E6] ring-[#D4AF37]' : 'bg-[#F7F7F8] ring-[#EBEBEB]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-5 h-5 rounded grid place-items-center ${
                      on ? 'bg-[#0A0908] text-[#D4AF37]' : 'bg-white ring-1 ring-black/20'
                    }`}
                  >
                    {on && <Check className="w-3.5 h-3.5" />}
                  </span>
                  <div>
                    <div className="font-bold text-sm">{u.name}</div>
                    <div className="text-[#6B6B6B]">Sample data</div>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#0A0908] text-white font-bold">{u.tier}</span>
              </button>
            );
          })}
        </div>
      );

    case 'step6-apply':
      return (
        <div className="p-5 rounded-2xl bg-white ring-1 ring-[#EBEBEB] space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold">1-Profile Multi-University Application Engine</span>
            <button
              onClick={() => setApplied(!applied)}
              className="px-3 py-1.5 rounded-lg bg-[#0A0908] text-[#D4AF37] font-bold shrink-0"
            >
              {applied ? 'Prepared ✓' : 'Prepare applications'}
            </button>
          </div>
          {[
            ['Hanyang University', 'Personal + Academic + 4 Docs', applied ? 'Ready for staff ✓' : 'Not started'],
            ['Gachon University', 'Personal + Academic + 4 Docs', applied ? 'Ready for staff ✓' : 'Not started']
          ].map(([portal, sub, st]) => (
            <div key={portal} className="p-3.5 rounded-xl bg-[#F7F7F8] flex items-center justify-between text-xs">
              <div>
                <div className="font-bold text-sm">{portal}</div>
                <div className="text-[#6B6B6B]">{sub}</div>
              </div>
              <span
                className={`px-3 py-1 rounded-full font-bold shrink-0 ${
                  applied ? 'bg-[#1FA88E] text-white' : 'bg-white ring-1 ring-[#EBEBEB] text-[#6B6B6B]'
                }`}
              >
                {st}
              </span>
            </div>
          ))}
        </div>
      );

    case 'step7-dhl':
      return (
        <div className="p-5 rounded-2xl bg-white ring-1 ring-[#EBEBEB] space-y-3.5 text-xs">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-[#F7F7F8]">
              <div className="text-[#6B6B6B]">Received From University</div>
              <div className="font-bold text-sm mt-0.5">COA + Tuition Invoice #INV-882</div>
              <div className="text-[#13836E] font-semibold mt-1">Amount: KRW 4,350,000</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FBF6E6] ring-1 ring-[#D4AF37]/50">
              <div className="text-[#9A7410] font-bold">DHL Express Originals Shipment</div>
              <div className="font-mono font-bold text-sm mt-0.5">AWB: 4829 1736 50</div>
              <div className="text-[#0A0908] font-semibold mt-1">Delivered to Hanyang Admissions ✓</div>
            </div>
          </div>
        </div>
      );

    case 'step8-swift-collect':
      return (
        <div className="p-5 rounded-2xl bg-white ring-1 ring-[#EBEBEB] space-y-3 text-xs">
          <div className="flex justify-between items-center">
            <span className="font-bold text-sm">Tuition SWIFT Wire Receipt Collected</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#1FA88E]/15 text-[#13836E] font-bold">
              Verified MT103
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-xl bg-[#F7F7F8]">
              <div className="text-[#6B6B6B]">Remitting Bank</div>
              <div className="font-bold mt-0.5">Mutual Trust Bank</div>
            </div>
            <div className="p-3 rounded-xl bg-[#F7F7F8]">
              <div className="text-[#6B6B6B]">Raw Bank File</div>
              <div className="font-mono font-bold mt-0.5 truncate">SR14_100226.pdf</div>
            </div>
            <div className="p-3 rounded-xl bg-[#F7F7F8]">
              <div className="text-[#6B6B6B]">Tuition Paid</div>
              <div className="font-bold text-[#13836E] mt-0.5">KRW 4,350,000</div>
            </div>
          </div>
        </div>
      );

    case 'step9-swift-rename':
      return (
        <div className="p-5 rounded-2xl bg-white ring-1 ring-[#EBEBEB] space-y-3.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold">1-Click SWIFT Rename &amp; University Email Bundle</span>
            <button
              onClick={() => setSwiftRenamed(!swiftRenamed)}
              className="px-3 py-1.5 rounded-lg bg-[#0A0908] text-[#D4AF37] font-bold"
            >
              {swiftRenamed ? 'Renamed & Bundled ✓' : 'Run Rename'}
            </button>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F7F7F8] space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[#6B6B6B] line-through">SR14_100226_6000.pdf</span>
              <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
              <span className="font-mono font-bold text-[#0A0908]">
                {swiftRenamed ? 'FARHAN SADIK_A01234567.pdf' : 'Pending...'}
              </span>
            </div>
            <div className="pt-2 border-t border-black/10 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[#13836E] font-semibold">
                {swiftRenamed ? '+ Attached: DHL_Invoice_AWB_4829173650.pdf' : 'DHL invoice not attached yet'}
              </span>
              <span className="px-2.5 py-0.5 rounded bg-[#0A0908] text-white font-bold">
                {swiftRenamed ? 'Ready to email ✓' : 'Not sent'}
              </span>
            </div>
          </div>
        </div>
      );

    case 'step10-offer':
      return (
        <div className="p-5 rounded-2xl bg-white ring-1 ring-[#EBEBEB] space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-sm">University Offer Letters → Individual Student Dispatch</span>
            <button
              onClick={() => setOffersSent(!offersSent)}
              className="px-3.5 py-1.5 rounded-lg bg-[#1FA88E] text-white font-bold"
            >
              {offersSent ? 'All Sent Individually ✓' : 'Send to Students'}
            </button>
          </div>
          {[
            ['Farhan Sadik', 'Hanyang_Offer_Farhan_Sadik.pdf', 'WhatsApp + Email Delivered ✓'],
            ['Nusrat Jahan', 'Gachon_Offer_Nusrat_Jahan.pdf', 'WhatsApp + Email Delivered ✓']
          ].map(([st, file, status]) => (
            <div key={st} className="p-3 rounded-xl bg-[#F7F7F8] flex items-center justify-between">
              <div>
                <div className="font-bold">{st}</div>
                <div className="font-mono text-[11px] text-[#6B6B6B] break-all">{file}</div>
              </div>
              <span className="text-[#13836E] font-bold">{offersSent ? status : 'Queued'}</span>
            </div>
          ))}
        </div>
      );

    case 'step11-embassy':
      return (
        <div className="p-5 rounded-2xl bg-white ring-1 ring-[#EBEBEB] space-y-3.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-bold text-sm">Visa Form Bot &amp; Visa Status Bot</div>
              <div className="text-[#6B6B6B]">
                The bot types the form from your Excel sheet. Staff check and submit.
              </div>
            </div>
            {onJumpVideo && (
              <button
                onClick={onJumpVideo}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2B4BF2] text-white font-bold"
              >
                <Play className="w-3.5 h-3.5" /> Watch the demo
              </button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="p-3 rounded-xl bg-[#F7F7F8]">
              <div className="text-[#6B6B6B]">Embassy Checklist</div>
              <div className="font-bold text-[#13836E] mt-0.5">Attached by staff</div>
            </div>
            <div className="p-3 rounded-xl bg-[#F7F7F8]">
              <div className="text-[#6B6B6B]">Visa Form</div>
              <div className="font-bold mt-0.5">Bot filled • Staff approved</div>
            </div>
            <div className="p-3 rounded-xl bg-[#F7F7F8]">
              <div className="text-[#6B6B6B]">Portal Status</div>
              <div className="font-bold text-[#16A34A] mt-0.5">Permission (sample)</div>
            </div>
          </div>
        </div>
      );

    case 'step12-ticket':
      return (
        <div className="p-5 rounded-2xl bg-white ring-1 ring-[#EBEBEB] space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-sm">Post-Visa Air Ticket Guidance (Direct Student Payment)</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#9A7410] font-bold">
              Zero Agency Cash Float
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F7F7F8] space-y-1.5">
            <div className="font-bold">Recommended Flight Window: DAC → ICN (24 Feb – 28 Feb 2027)</div>
            <div className="text-[#6B6B6B]">
              • Airline routes, student baggage guide &amp; airport pickup form sent on WhatsApp.
            </div>
            <div className="text-[#13836E] font-semibold">
              • Student books &amp; pays airline directly using their own card/bank — PNR logged on file.
            </div>
          </div>
        </div>
      );

    case 'step13-revenue':
    default:
      return (
        <div className="p-5 rounded-2xl bg-white ring-1 ring-[#EBEBEB] space-y-3.5 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[#6B6B6B]">Final Milestone • File #ST-2027-088</div>
              <div className="font-bold text-base">Agency Service Charge Settlement</div>
            </div>
            <button
              onClick={() => setServicePaid(!servicePaid)}
              className={`px-4 py-2 rounded-xl font-bold transition ${
                servicePaid ? 'bg-[#1FA88E] text-white' : 'bg-[#0A0908] text-[#D4AF37]'
              }`}
            >
              {servicePaid ? '৳85,000 Paid & Closed ✓' : 'Send bKash / SSLCommerz Link'}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-xl bg-[#F7F7F8]">
              <div className="text-[#6B6B6B]">Visa Status</div>
              <div className="font-bold text-[#13836E] mt-0.5">Granted (D-2)</div>
            </div>
            <div className="p-3 rounded-xl bg-[#F7F7F8]">
              <div className="text-[#6B6B6B]">Payment Method</div>
              <div className="font-bold mt-0.5">SSLCommerz / Bank</div>
            </div>
            <div className="p-3 rounded-xl bg-[#F7F7F8]">
              <div className="text-[#6B6B6B]">Counselor Commission</div>
              <div className="font-bold text-[#5227EB] mt-0.5">{servicePaid ? 'Calculated ✓' : 'Waiting for payment'}</div>
            </div>
          </div>
        </div>
      );
  }
};

const ThirteenStepLifecycleSection = ({ onJumpToCinema, activeStepNum, setActiveStepNum, onOpenTool }) => {
  const activePhase = THIRTEEN_STEPS[activeStepNum - 1].phase;

  const phaseSteps = THIRTEEN_STEPS.filter((s) => s.phase === activePhase);
  const currentStepObj = THIRTEEN_STEPS.find((s) => s.step === activeStepNum) || THIRTEEN_STEPS[0];
  const StepIcon = currentStepObj.icon;

  const handlePhaseSelect = (phaseId) => {
    const firstInPhase = THIRTEEN_STEPS.find((s) => s.phase === phaseId);
    if (firstInPhase) setActiveStepNum(firstInPhase.step);
  };

  return (
    <section id="lifecycle" className="py-24 lg:py-32 bg-white border-b border-[#EBEBEB] scroll-mt-16">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0A0908] text-[#D4AF37] text-xs font-bold uppercase tracking-wider mb-3">
            THE 13-STEP AGENCY PIPELINE
          </div>
          <RevealHeading
            text="From first inquiry to final fee: 13 steps, one pipeline."
            className="ax-display text-[36px] sm:text-[52px] leading-[1.04] font-semibold"
          />
          <p className="mt-3 text-[16.5px] text-[#6B6B6B]">
            Click any step to try its demo screen. The students are invented; the steps are the ones your agency does every day.
          </p>
        </div>

        {/* 3 Phase Selector Cards */}
        <div className="mt-10 grid md:grid-cols-3 gap-4">
          {LIFECYCLE_PHASES.map((ph) => {
            const isSelected = activePhase === ph.id;
            return (
              <button
                key={ph.id}
                onClick={() => handlePhaseSelect(ph.id)}
                className={`p-5 rounded-2xl text-left ring-1 transition-all ${
                  isSelected
                    ? 'bg-[#0A0908] text-white ring-[#0A0908] shadow-xl'
                    : 'bg-[#F7F7F8] text-[#0A0908] ring-[#EBEBEB] hover:ring-black/25'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      isSelected ? 'bg-[#D4AF37] text-[#0A0908]' : ph.badgeBg
                    }`}
                  >
                    {ph.code}
                  </span>
                  <span className={`text-xs font-mono font-bold ${isSelected ? 'text-slate-300' : 'text-[#6B6B6B]'}`}>
                    {ph.range}
                  </span>
                </div>
                <div className="text-lg font-bold mt-3">{ph.title}</div>
              </button>
            );
          })}
        </div>

        {/* Interactive Split Stage: Left Step Pills + Right Live Visual Preview */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: Steps in Selected Phase + Quick Jump to All 13 */}
          <div className="lg:col-span-5 rounded-[28px] bg-[#F7F7F8] ring-1 ring-[#EBEBEB] p-5 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B] px-1 mb-2">
                Select Step ({LIFECYCLE_PHASES.find((p) => p.id === activePhase)?.range})
              </div>
              {phaseSteps.map((st) => {
                const isCurrent = st.step === activeStepNum;
                const Icon = st.icon;
                return (
                  <button
                    key={st.step}
                    onClick={() => setActiveStepNum(st.step)}
                    className={`w-full p-3.5 rounded-2xl text-left flex items-center justify-between gap-3 transition-all ${
                      isCurrent
                        ? 'bg-[#0A0908] text-white shadow-md'
                        : 'bg-white text-[#0A0908] ring-1 ring-[#EBEBEB] hover:ring-black/25'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg font-mono text-xs font-extrabold grid place-items-center shrink-0 ${
                          isCurrent ? 'bg-[#D4AF37] text-[#0A0908]' : 'bg-[#F7F7F8] text-[#0A0908]'
                        }`}
                      >
                        {String(st.step).padStart(2, '0')}
                      </span>
                      <span className="text-sm font-bold truncate">{st.shortTitle}</span>
                    </div>
                    <Icon className={`w-4 h-4 shrink-0 ${isCurrent ? 'text-[#D4AF37]' : 'text-[#6B6B6B]'}`} />
                  </button>
                );
              })}
            </div>

            {/* All 13 Step Dots Bar for Instant Jumping */}
            <div className="mt-6 pt-4 border-t border-[#EBEBEB]">
              <div className="flex items-center justify-between text-[11px] text-[#6B6B6B] mb-2">
                <span>Jump to any of the 13 steps:</span>
                <span className="font-bold text-[#0A0908]">Step {activeStepNum} / 13</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {THIRTEEN_STEPS.map((s) => (
                  <button
                    key={s.step}
                    onClick={() => {
                      setActiveStepNum(s.step);
                    }}
                    className={`w-7 h-7 rounded-lg text-[11px] font-bold transition ${
                      s.step === activeStepNum
                        ? 'bg-[#D4AF37] text-[#0A0908]'
                        : 'bg-white ring-1 ring-[#EBEBEB] text-[#6B6B6B] hover:text-[#0A0908]'
                    }`}
                  >
                    {s.step}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Live Interactive Visual Screen for Selected Step */}
          <div className="lg:col-span-7 rounded-[28px] bg-[#F7F7F8] ring-1 ring-[#EBEBEB] p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#EBEBEB]">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0A0908] text-[#D4AF37] text-xs font-bold">
                  <StepIcon className="w-3.5 h-3.5" />
                  <span>STEP {String(currentStepObj.step).padStart(2, '0')} OF 13 • DEMO SCREEN</span>
                </span>
                <span className="px-3 py-1 rounded-full bg-[#1FA88E]/15 text-[#13836E] text-xs font-bold">
                  {currentStepObj.timeSaved}
                </span>
              </div>

              <h3 className="ax-display-sm text-xl sm:text-2xl text-[#0A0908] mt-4">
                {currentStepObj.headline}
              </h3>

              <div key={currentStepObj.step} className="ax-arrive mt-5">
                <LifecycleVisualStage stepObj={currentStepObj} onJumpVideo={onJumpToCinema} />
              </div>
            </div>

            <div className="mt-6">
              <div className="text-xs font-bold text-[#6B6B6B] mb-2">Tools used in this step. Press one to watch it.</div>
              <div className="flex flex-wrap gap-1.5" data-step-tools>
                {toolsForStep(currentStepObj.step).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => onOpenTool(t.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white ring-1 ring-[#EBEBEB] hover:ring-black/30 text-xs font-bold transition"
                  >
                    <Play className="w-3 h-3" style={{ color: t.tint }} /> {t.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Prev / Next Step Navigation */}
            <div className="mt-6 pt-4 border-t border-[#EBEBEB] flex items-center justify-between">
              <button
                onClick={() => {
                  const prevStep = activeStepNum > 1 ? activeStepNum - 1 : 13;
                  const found = THIRTEEN_STEPS.find((s) => s.step === prevStep);
                  if (found) {
                    setActiveStepNum(found.step);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-white ring-1 ring-black/10 text-xs font-bold hover:bg-slate-100"
              >
                ← Previous Step
              </button>
              <button
                onClick={() => {
                  const nextStep = activeStepNum < 13 ? activeStepNum + 1 : 1;
                  const found = THIRTEEN_STEPS.find((s) => s.step === nextStep);
                  if (found) {
                    setActiveStepNum(found.step);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-[#0A0908] text-white text-xs font-bold hover:bg-[#2A2A2A]"
              >
                Next Step ({activeStepNum < 13 ? activeStepNum + 1 : 1}/13) →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// VIDEO PLAYER 1: VISA APPLICATION AUTOPILOT (46-SEC 7-SCENE HUMAN-IN-THE-LOOP)
// ============================================================================
const VISA_FORM_VALUES = {
  a1: 'EMBASSY OF KOREA IN DHAKA',
  a2: 'D-2-2 Undergraduate / Graduate',
  a3: 'SUBC26••••••',
  a4: '128-82-•••••',
  a5: 'GACHON UNIVERSITY',
  a6: 'PARK ••••',
  a7: 'SCHOOL',
  a8: '1342 SEONGNAM-DAERO, SEONGNAM-SI',
  b1: 'AHMED',
  b2: 'RAHIM',
  b3: '2003-03-12',
  b4: 'BANGLADESH',
  d2: 'A1•••••90',
  d3: '2031-02-17',
  d5: 'DHAKA',
  d6: '2021-02-18',
  e1: 'HOUSE 12, ROAD 5, DHANMONDI, DHAKA',
  e5: '+880 17••-••••••',
  e8: 'KARIM AHMED (FATHER)'
};

const FIELD_ORDER = [
  'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8',
  'b1', 'b2', 'b3', 'b4', 'd2', 'd3', 'd5', 'd6', 'e1', 'e5', 'e8'
];

const VisaApplicationVideoPlayer = ({ autoStart = false }) => {
  const stageRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [playing, setPlaying] = useState(autoStart);
  const [elapsed, setElapsed] = useState(autoStart ? 0 : 14);
  const TOT = 46;

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateScale = () => {
      if (el.clientWidth > 0) setScale(el.clientWidth / 1000);
    };
    updateScale();
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(updateScale);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  useEffect(() => {
    if (!playing) return;
    let raf;
    let lastTime = performance.now();
    const tick = (now) => {
      const dt = Math.max(0, (now - lastTime) / 1000);
      lastTime = now;
      setElapsed((prev) => (prev + dt >= TOT ? 0 : prev + dt));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const sceneIdx =
    elapsed < 4
      ? 0
      : elapsed < 8
      ? 1
      : elapsed < 27
      ? 2
      : elapsed < 34
      ? 3
      : elapsed < 39
      ? 4
      : elapsed < 43
      ? 5
      : 6;

  const s2Selected = elapsed >= 5.2;
  const s2Clicked = elapsed >= 6.4;

  const s3Local = Math.max(0, elapsed - 8);
  const filledRatio = Math.min(1, s3Local / 14.5);
  const activeFieldCount = Math.min(FIELD_ORDER.length, Math.floor(filledRatio * FIELD_ORDER.length));
  // The first field (embassy) is picked by staff, so it is not counted as typed by the bot.
  const BOT_FIELDS = FIELD_ORDER.length - 1;
  const filledCount = Math.max(0, activeFieldCount - 1);
  const s3PausedForStaff = s3Local >= 14.8;
  const s3CursorArrived = s3Local >= 16.2;
  const s3BtnPressed = s3Local >= 17.5 && s3Local <= 18.0;
  const s3ScrollY =
    s3Local < 3 ? 0 : s3Local < 6 ? 150 : s3Local < 9.5 ? 340 : s3Local < 13 ? 520 : 680;

  const s4Local = Math.max(0, elapsed - 27);
  const page2Rows = [
    ['Education / School', 'HSC · SAMPLE COLLEGE, DHAKA'],
    ['Intended period of stay', '2 YEARS · ENTRY 2027-02-25'],
    ['Address in Korea', '1342 SEONGNAM-DAERO, SEONGNAM-SI'],
    ['Expenses paid by', 'KARIM AHMED (FATHER)']
  ];
  const page2Count = Math.min(4, Math.floor(s4Local / 0.75) + 1);
  const s4PausedForStaff = s4Local >= 3.6;
  const s4CursorArrived = s4Local >= 4.8;
  const s4BtnPressed = s4Local >= 6.0 && s4Local <= 6.5;

  const s5Local = Math.max(0, elapsed - 34);
  const s5CursorArrived = s5Local >= 1.5;
  const s5Submitted = s5Local >= 3.0;

  const handleScrub = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setElapsed(pct * TOT);
  };

  return (
    <div className="space-y-3">
      <div className="text-xs font-bold text-[#9A7410] px-1">Animated demo • invented students</div>
      <div ref={stageRef} className="kv-stage">
        <div className={`kv-sc ${sceneIdx === 0 ? 'on' : ''}`} style={{ alignItems: 'center', textAlign: 'center' }}>
          <div className="text-xs font-bold uppercase tracking-wider text-[#2B4BF2] mb-2">
            ASTRON bot
          </div>
          <div className="ax-display text-2xl sm:text-4xl font-semibold text-[#0A0908]">
            The bot fills it. Your team approves it.
          </div>
          <div className="text-xs sm:text-sm text-slate-500 mt-2.5 max-w-md">
            The bot types the Korean visa form. A person checks every page.
          </div>
        </div>

        <div className={`kv-sc ${sceneIdx === 1 ? 'on' : ''}`}>
          <div className="text-xs text-slate-500 mb-2.5 font-medium">
            Pick a student. Press "Apply visa".
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs sm:text-sm space-y-1">
            {[
              ['Rahim Ahmed', 'D-2'],
              ['Nusrat Jahan', 'D-4'],
              ['Tanvir Hasan', 'D-2'],
              ['Mim Akter', 'D-2']
            ].map(([name, visa], idx) => (
              <div
                key={name}
                className="flex justify-between items-center px-3 py-2 rounded-lg transition-colors duration-300"
                style={{ background: idx === 0 && s2Selected ? '#e8edff' : 'transparent' }}
              >
                <span className="font-semibold text-[#0A0908]">{name}</span>
                <span className="text-slate-500">{visa}</span>
                <span className="text-[#16A34A] text-xs font-semibold">Ready</span>
                <span
                  className="text-xs rounded-md px-2.5 py-1 font-semibold border transition-all duration-300"
                  style={
                    idx === 0 && s2Clicked
                      ? { background: '#2B4BF2', color: '#fff', borderColor: '#2B4BF2' }
                      : { borderColor: '#cbd5e1', color: '#334155', background: '#fff' }
                  }
                >
                  Apply visa
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className={`kv-sc kv-pt ${sceneIdx === 2 ? 'on' : ''}`}>
          <div className="kv-pw" style={{ transform: `scale(${scale})` }}>
            <div className="kv-pg" style={{ transform: `translateY(-${s3ScrollY}px)` }}>
              <div className="kv-tt">Completing a Visa Application Form (Step 1)</div>
              <div className="kv-h">Select Diplomatic Office to visit</div>
              <div className="kv-r f">
                <span>
                  <b className="text-[#d7202a] mr-1">*</b>Diplomatic Office
                </span>
                <div>
                  <span className="kv-in" style={{ minWidth: 230 }}>{VISA_FORM_VALUES.a1}</span>
                  <span className="text-[#b45309] font-bold">Picked by staff</span>
                </div>
              </div>

              <div className="kv-h">Type of applications</div>
              <div className="kv-r f">
                <span>Purpose of Entry</span>
                <div>
                  <div className="grid grid-cols-3 gap-2 w-full">
                    {[
                      ['Tourism / Transit', activeFieldCount < 2],
                      ['Meeting, Conference', false],
                      ['Medical Tourism', false],
                      ['Business Trip', false],
                      ['Study / Training', activeFieldCount >= 2],
                      ['Work', false]
                    ].map(([lbl, on]) => (
                      <span key={lbl} className="kv-o">
                        <i className={on ? 'on' : ''} />
                        {lbl}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="kv-r f">
                <span>Status of Stay</span>
                <div>
                  <span className={`kv-in ${activeFieldCount >= 2 ? 'dn' : ''}`} style={{ minWidth: 240 }}>
                    {activeFieldCount >= 2 ? VISA_FORM_VALUES.a2 : ''}
                  </span>
                </div>
              </div>

              <div className="kv-r2">
                <span>Confirmation No.</span>
                <div>
                  <span className={`kv-in ${activeFieldCount >= 3 ? 'dn' : ''}`}>
                    {activeFieldCount >= 3 ? VISA_FORM_VALUES.a3 : ''}
                  </span>
                </div>
                <span>Business Reg. No.</span>
                <div>
                  <span className={`kv-in ${activeFieldCount >= 4 ? 'dn' : ''}`}>
                    {activeFieldCount >= 4 ? VISA_FORM_VALUES.a4 : ''}
                  </span>
                </div>
              </div>

              <div className="kv-r">
                <span>Name of Inviting school</span>
                <div>
                  <span className={`kv-in ${activeFieldCount >= 5 ? 'dn' : ''}`} style={{ minWidth: 340 }}>
                    {activeFieldCount >= 5 ? VISA_FORM_VALUES.a5 : ''}
                  </span>
                </div>
              </div>

              <div className="kv-r2">
                <span>Representative</span>
                <div>
                  <span className={`kv-in ${activeFieldCount >= 6 ? 'dn' : ''}`}>
                    {activeFieldCount >= 6 ? VISA_FORM_VALUES.a6 : ''}
                  </span>
                </div>
                <span>Relationship</span>
                <div>
                  <span className={`kv-in ${activeFieldCount >= 7 ? 'dn' : ''}`}>
                    {activeFieldCount >= 7 ? VISA_FORM_VALUES.a7 : ''}
                  </span>
                </div>
              </div>

              <div className="kv-r">
                <span>School Address</span>
                <div>
                  <span className={`kv-in ${activeFieldCount >= 8 ? 'dn' : ''}`} style={{ minWidth: 380 }}>
                    {activeFieldCount >= 8 ? VISA_FORM_VALUES.a8 : ''}
                  </span>
                </div>
              </div>

              <div className="kv-sh">♦ Personal Information</div>
              <div className="flex">
                <div className="w-[150px] p-2.5 border-b border-[#ccc]">
                  <div
                    className="w-[92px] h-[110px] border border-[#ddd] flex items-center justify-center font-bold text-xs transition-colors"
                    style={{
                      background: activeFieldCount >= 9 ? '#e8f5e9' : '#fafafa',
                      color: activeFieldCount >= 9 ? '#16A34A' : '#999'
                    }}
                  >
                    {activeFieldCount >= 9 ? 'PHOTO ✓' : 'NO IMAGE'}
                  </div>
                </div>
                <div className="flex-1">
                  <div className="kv-r">
                    <span>
                      <b className="text-[#d7202a] mr-1">*</b>Full Name in English
                    </span>
                    <div>
                      Family:{' '}
                      <span className={`kv-in ${activeFieldCount >= 9 ? 'dn' : ''}`} style={{ minWidth: 120 }}>
                        {activeFieldCount >= 9 ? VISA_FORM_VALUES.b1 : ''}
                      </span>{' '}
                      Given:{' '}
                      <span className={`kv-in ${activeFieldCount >= 10 ? 'dn' : ''}`} style={{ minWidth: 120 }}>
                        {activeFieldCount >= 10 ? VISA_FORM_VALUES.b2 : ''}
                      </span>
                    </div>
                  </div>
                  <div className="kv-r">
                    <span>
                      <b className="text-[#d7202a] mr-1">*</b>Date of Birth
                    </span>
                    <div>
                      <span className={`kv-in ${activeFieldCount >= 11 ? 'dn' : ''}`}>
                        {activeFieldCount >= 11 ? VISA_FORM_VALUES.b3 : ''}
                      </span>
                    </div>
                  </div>
                  <div className="kv-r">
                    <span>
                      <b className="text-[#d7202a] mr-1">*</b>Sex &amp; Nationality
                    </span>
                    <div>
                      <span className="kv-o">
                        <i className={activeFieldCount >= 12 ? 'on' : ''} />
                        Male
                      </span>
                      <span className={`kv-in ${activeFieldCount >= 12 ? 'dn' : ''}`}>
                        {activeFieldCount >= 12 ? VISA_FORM_VALUES.b4 : ''}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="kv-sh">♦ Passport &amp; Contact Information</div>
              <div className="kv-r2">
                <span>Passport No.</span>
                <div>
                  <span className={`kv-in ${activeFieldCount >= 13 ? 'dn' : ''}`}>
                    {activeFieldCount >= 13 ? VISA_FORM_VALUES.d2 : ''}
                  </span>
                </div>
                <span>Expiry Date</span>
                <div>
                  <span className={`kv-in ${activeFieldCount >= 14 ? 'dn' : ''}`}>
                    {activeFieldCount >= 14 ? VISA_FORM_VALUES.d3 : ''}
                  </span>
                </div>
              </div>
              <div className="kv-r2">
                <span>Place of Issue</span>
                <div>
                  <span className={`kv-in ${activeFieldCount >= 15 ? 'dn' : ''}`}>
                    {activeFieldCount >= 15 ? VISA_FORM_VALUES.d5 : ''}
                  </span>
                </div>
                <span>Date of Issue</span>
                <div>
                  <span className={`kv-in ${activeFieldCount >= 16 ? 'dn' : ''}`}>
                    {activeFieldCount >= 16 ? VISA_FORM_VALUES.d6 : ''}
                  </span>
                </div>
              </div>
              <div className="kv-r">
                <span>Address in Home Country</span>
                <div>
                  <span className={`kv-in ${activeFieldCount >= 17 ? 'dn' : ''}`} style={{ minWidth: 360 }}>
                    {activeFieldCount >= 17 ? VISA_FORM_VALUES.e1 : ''}
                  </span>
                </div>
              </div>
              <div className="kv-r2">
                <span>Mobile Phone</span>
                <div>
                  <span className={`kv-in ${activeFieldCount >= 18 ? 'dn' : ''}`}>
                    {activeFieldCount >= 18 ? VISA_FORM_VALUES.e5 : ''}
                  </span>
                </div>
                <span>Emergency Contact</span>
                <div>
                  <span className={`kv-in ${activeFieldCount >= 19 ? 'dn' : ''}`}>
                    {activeFieldCount >= 19 ? VISA_FORM_VALUES.e8 : ''}
                  </span>
                </div>
              </div>

              <div className="flex justify-end items-center gap-2 mt-5 relative">
                <span className="bg-[#2f3e55] text-white px-4 py-1.5 font-bold rounded-[3px]">Save</span>
                <span
                  className={`kv-bN ${s3PausedForStaff ? 'wait' : ''}`}
                  style={{ transform: s3BtnPressed ? 'scale(0.92)' : 'none' }}
                >
                  Next &gt;&gt;
                </span>
                {s3PausedForStaff && (
                  <span className="absolute right-0 -top-9 bg-[#111827] text-white text-xs px-2.5 py-1 rounded-lg whitespace-nowrap">
                    Staff reviews, then clicks Next
                  </span>
                )}
                {s3PausedForStaff && (
                  <MousePointer
                    className="w-6 h-6 text-[#0A0908] fill-white absolute transition-all duration-700"
                    style={{
                      right: s3CursorArrived ? '16px' : '-90px',
                      top: s3CursorArrived ? '14px' : '60px'
                    }}
                  />
                )}
              </div>
            </div>
          </div>

          <div className={`kv-bdg ${s3PausedForStaff ? 'wt' : ''}`}>
            <div className="font-bold" style={{ color: s3PausedForStaff ? '#b45309' : '#2B4BF2' }}>
              {s3PausedForStaff ? 'ASTRON bot · paused' : 'ASTRON bot · filling Step 1'}
            </div>
            <div className="text-slate-600 mt-0.5">
              {s3PausedForStaff ? 'Waiting for staff to click Next' : `${filledCount} of ${BOT_FIELDS} fields in this demo`}
            </div>
            <div className="h-1.5 bg-slate-200 rounded-full mt-1.5 overflow-hidden">
              <div
                className="h-full bg-[#2B4BF2] transition-all duration-200"
                style={{ width: `${(filledCount / BOT_FIELDS) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className={`kv-sc kv-pt ${sceneIdx === 3 ? 'on' : ''}`}>
          <div className="kv-pw" style={{ transform: `scale(${scale})` }}>
            <div className="kv-pg">
              <div className="kv-tt">Completing a Visa Application Form (Step 2)</div>
              <div className="kv-h">Background, visit and funding</div>
              {page2Rows.map(([label, value], k) => {
                const typed = k < page2Count;
                return (
                  <div key={label} className={`kv-r ${k === 0 ? 'f' : ''}`}>
                    <span>{label}</span>
                    <div>
                      <span className={`kv-in ${typed ? 'dn' : ''}`} style={{ minWidth: 340 }}>
                        {typed ? value : ''}
                      </span>
                      {typed && <span className="text-[#16A34A] font-bold">✓ typed</span>}
                    </div>
                  </div>
                );
              })}

              <div className="kv-h">Left for your staff</div>
              <div className="kv-r f">
                <span>CAPTCHA</span>
                <div className="text-[#b45309] font-bold">Staff check the page and solve the CAPTCHA</div>
              </div>

              <div className="flex justify-end items-center gap-2 mt-6 relative">
                <span className="bg-[#2f3e55] text-white px-4 py-1.5 font-bold rounded-[3px]">Save</span>
                <span
                  className={`kv-bN ${s4PausedForStaff ? 'wait' : ''}`}
                  style={{ transform: s4BtnPressed ? 'scale(0.92)' : 'none' }}
                >
                  Next &gt;&gt;
                </span>
                {s4PausedForStaff && (
                  <span className="absolute right-0 -top-9 bg-[#111827] text-white text-xs px-2.5 py-1 rounded-lg">
                    Staff check, then continue
                  </span>
                )}
                {s4PausedForStaff && (
                  <MousePointer
                    className="w-6 h-6 text-[#0A0908] fill-white absolute transition-all duration-700"
                    style={{
                      right: s4CursorArrived ? '16px' : '-90px',
                      top: s4CursorArrived ? '14px' : '60px'
                    }}
                  />
                )}
              </div>
            </div>
          </div>

          <div className={`kv-bdg ${s4PausedForStaff ? 'wt' : ''}`}>
            <div className="font-bold" style={{ color: s4PausedForStaff ? '#b45309' : '#2B4BF2' }}>
              {s4PausedForStaff ? 'ASTRON bot · paused' : 'ASTRON bot · filling Step 2'}
            </div>
            <div className="text-slate-600 mt-0.5">
              {s4PausedForStaff ? 'Waiting for staff to check page 2' : `${page2Count} of 4 fields in this demo`}
            </div>
          </div>
        </div>

        <div className={`kv-sc kv-pt ${sceneIdx === 4 ? 'on' : ''}`}>
          <div className="kv-pw" style={{ transform: `scale(${scale})` }}>
            <div className="kv-pg">
              <div className="kv-tt">Completing a Visa Application Form (Final step)</div>
              <div className="kv-h">Review your application</div>
              <div className="kv-r f">
                <span>Applicant</span>
                <div>RAHIM AHMED · BANGLADESH (Passport A1•••••90)</div>
              </div>
              <div className="kv-r">
                <span>Status of Stay</span>
                <div>D-2-2 Undergraduate / Graduate</div>
              </div>
              <div className="kv-r">
                <span>Inviting school</span>
                <div>GACHON UNIVERSITY</div>
              </div>
              <div className="kv-r">
                <span>Diplomatic Office</span>
                <div>EMBASSY OF KOREA IN DHAKA</div>
              </div>
              <div className="kv-r">
                <span>Documents</span>
                <div>Attached by your staff</div>
              </div>

              <div className="flex justify-end items-center gap-2 mt-6 relative">
                <span className="bg-[#2f3e55] text-white px-4 py-1.5 font-bold rounded-[3px]">Previous</span>
                <span
                  className="kv-bN wait"
                  style={{
                    background: s5Submitted ? '#16A34A' : '#c0303a',
                    transform: s5Submitted ? 'scale(0.95)' : 'none'
                  }}
                >
                  {s5Submitted ? 'Submitted ✓' : 'Submit Application'}
                </span>
                <span className="absolute right-0 -top-9 bg-[#111827] text-white text-xs px-2.5 py-1 rounded-lg">
                  Only your staff can submit
                </span>
                <MousePointer
                  className="w-6 h-6 text-[#0A0908] fill-white absolute transition-all duration-700"
                  style={{
                    right: s5CursorArrived ? '34px' : '-90px',
                    top: s5CursorArrived ? '14px' : '60px'
                  }}
                />
              </div>
              {s5Submitted && (
                <div className="mt-4 text-right text-[#16A34A] font-bold text-sm">
                  Your application has been submitted.
                </div>
              )}
            </div>
          </div>

          <div className="kv-bdg wt">
            <div className="text-[#b45309] font-bold">ASTRON bot · stopped</div>
            <div className="text-amber-900 mt-0.5">Final submit is always done by your staff</div>
          </div>
        </div>

        <div className={`kv-sc ${sceneIdx === 5 ? 'on' : ''}`} style={{ alignItems: 'center' }}>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 text-center max-w-lg">
            <div className="text-xl sm:text-2xl font-bold text-[#16A34A]">Submitted by your staff ✓</div>
            <div className="text-xs sm:text-sm text-slate-600 mt-2">
              The bot typed both pages · your staff checked and submitted
            </div>
            <div className="text-xs sm:text-sm font-semibold text-[#2B4BF2] mt-3">
              Typing one form by hand takes about 15–20 minutes. Nothing goes out without your approval.
            </div>
          </div>
        </div>

        <div className={`kv-sc ${sceneIdx === 6 ? 'on' : ''}`} style={{ alignItems: 'center', textAlign: 'center' }}>
          <AstronLogo darkText={true} size="lg" />
          <div className="text-sm text-slate-500 mt-3">The bot does the typing. You make the decisions.</div>
        </div>
      </div>

      <div className="flex items-center gap-3 px-1">
        <button
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#0A0908] text-white text-xs font-semibold hover:bg-[#2A2A2A] transition shrink-0"
        >
          {playing ? <Pause className="w-3.5 h-3.5 text-[#D4AF37]" /> : <Play className="w-3.5 h-3.5 text-[#D4AF37]" />}
          <span>{playing ? 'Pause' : 'Play demo'}</span>
        </button>
        <div
          onClick={handleScrub}
          title="Click anywhere on timeline to scrub"
          className="flex-1 h-2 bg-black/[.08] rounded-full overflow-hidden cursor-pointer relative"
        >
          <div
            className="h-full bg-[#2B4BF2] rounded-full transition-[width] duration-75"
            style={{ width: `${(elapsed / TOT) * 100}%` }}
          />
        </div>
        <span className="ax-num text-xs font-semibold text-[#6B6B6B] min-w-[54px] text-right">
          {Math.floor(elapsed)}s / {TOT}s
        </span>
      </div>
    </div>
  );
};

// ============================================================================
// VIDEO PLAYER 2: BULK VISA STATUS CHECKER & AUTO-REPORT (36-SEC 6-SCENE)
// ============================================================================
const STATUS_STUDENTS = [
  {
    n: 'RAHIM AHMED',
    nameCap: 'Rahim Ahmed',
    ap: '10093150012',
    cf: 'SUBC26001184',
    p: 'A1•••••90',
    d: '2003-03-12',
    v: 'Student (D-2)',
    iv: '가천대학교 (Gachon Univ.)',
    s: 'Permission',
    dr: '2026-11-04',
    da: '2026-10-09',
    c: '#16A34A',
    b: '#dcfce7'
  },
  {
    n: 'NUSRAT JAHAN',
    nameCap: 'Nusrat Jahan',
    ap: '10093150027',
    cf: 'SUBC26001209',
    p: 'B0•••••47',
    d: '2004-07-02',
    v: 'Korean Language (D-4)',
    iv: '한양대학교 (Hanyang Univ.)',
    s: 'Permission',
    dr: '2026-11-06',
    da: '2026-10-12',
    c: '#16A34A',
    b: '#dcfce7'
  },
  {
    n: 'TANVIR HASAN',
    nameCap: 'Tanvir Hasan',
    ap: '10093150035',
    cf: '-',
    p: 'A0•••••13',
    d: '2002-11-25',
    v: 'Student (D-2)',
    iv: '건국대학교 (Konkuk Univ.)',
    s: 'Under Review',
    dr: '2026-11-15',
    da: '2026-10-20',
    c: '#2B4BF2',
    b: '#e0e7ff'
  },
  {
    n: 'MIM AKTER',
    nameCap: 'Mim Akter',
    ap: '10093150041',
    cf: '-',
    p: 'B1•••••66',
    d: '2003-05-30',
    v: 'Student (D-2)',
    iv: '세종대학교 (Sejong Univ.)',
    s: 'Additional Documents Requested',
    dr: '2026-11-16',
    da: '2026-10-21',
    c: '#b45309',
    b: '#fef3c7'
  }
];

const VisaStatusReportVideoPlayer = ({ autoStart = false }) => {
  const stageRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [playing, setPlaying] = useState(autoStart);
  const [elapsed, setElapsed] = useState(autoStart ? 0 : 28);
  const TOT = 36;

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateScale = () => {
      if (el.clientWidth > 0) setScale(el.clientWidth / 1000);
    };
    updateScale();
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(updateScale);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  useEffect(() => {
    if (!playing) return;
    let raf;
    let lastTime = performance.now();
    const tick = (now) => {
      const dt = Math.max(0, (now - lastTime) / 1000);
      lastTime = now;
      setElapsed((prev) => (prev + dt >= TOT ? 0 : prev + dt));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const sceneIdx =
    elapsed < 4 ? 0 : elapsed < 8 ? 1 : elapsed < 22 ? 2 : elapsed < 26 ? 3 : elapsed < 33 ? 4 : 5;

  const s2Local = Math.max(0, elapsed - 4);
  const s2CheckedCount = Math.min(4, Math.floor(s2Local / 0.45) + 1);
  const s2BtnActive = s2Local >= 2.4;

  const s3Local = Math.max(0, elapsed - 8);
  const activeStudentIdx = Math.min(3, Math.floor(s3Local / 3.5));
  const studentSubTime = s3Local - activeStudentIdx * 3.5;
  const activeStudent = STATUS_STUDENTS[activeStudentIdx];
  const queryTyped = studentSubTime >= 0.3;
  const searchPressed = studentSubTime >= 1.5 && studentSubTime <= 1.85;
  const resultVisible = studentSubTime >= 1.9;

  const s4Local = Math.max(0, elapsed - 22);
  const boardUpdatedCount = Math.min(4, Math.floor(s4Local / 0.65) + 1);

  const s5Local = Math.max(0, elapsed - 26);
  const reportRowsShown = Math.min(4, Math.floor(s5Local / 0.45) + 1);
  const reportSent = s5Local >= 2.2;

  const handleScrub = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setElapsed(pct * TOT);
  };

  return (
    <div className="space-y-3">
      <div className="text-xs font-bold text-[#9A7410] px-1">Animated demo • invented students</div>
      <div ref={stageRef} className="kv-stage">
        <div className={`kv-sc ${sceneIdx === 0 ? 'on' : ''}`} style={{ alignItems: 'center', textAlign: 'center' }}>
          <div className="text-xs font-bold uppercase tracking-wider text-[#2B4BF2] mb-2">
            ASTRON bot
          </div>
          <div className="ax-display text-2xl sm:text-4xl font-semibold text-[#0A0908]">
            The bot checks every visa status.
          </div>
          <div className="text-xs sm:text-sm text-slate-500 mt-2.5 max-w-md">
            No more searching application numbers one by one on the Korea Visa Portal.
          </div>
        </div>

        <div className={`kv-sc ${sceneIdx === 1 ? 'on' : ''}`}>
          <div className="text-xs text-slate-500 mb-2.5 font-medium">
            Select all students. Press "Check status".
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs sm:text-sm space-y-1">
            {STATUS_STUDENTS.map((st, idx) => {
              const checked = idx < s2CheckedCount;
              return (
                <div
                  key={st.ap}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg transition-colors"
                  style={{ background: checked ? '#eef2ff' : 'transparent' }}
                >
                  <span
                    className="w-4 h-4 rounded flex items-center justify-center text-[10px] font-bold text-white border"
                    style={
                      checked
                        ? { background: '#2B4BF2', borderColor: '#2B4BF2' }
                        : { borderColor: '#94a3b8', background: '#fff' }
                    }
                  >
                    {checked ? '✓' : ''}
                  </span>
                  <span className="flex-1 font-semibold text-[#0A0908]">{st.nameCap}</span>
                  <span className="text-slate-500 font-mono text-xs">App. {st.ap}</span>
                  <span className="text-slate-400 text-xs hidden sm:inline">Status unknown</span>
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex justify-end">
            <span
              className="text-xs rounded-lg px-4 py-1.5 font-bold border transition-all"
              style={
                s2BtnActive
                  ? { background: '#2B4BF2', color: '#fff', borderColor: '#2B4BF2' }
                  : { borderColor: '#cbd5e1', color: '#334155', background: '#fff' }
              }
            >
              Check status (4)
            </span>
          </div>
        </div>

        <div className={`kv-sc kv-pt ${sceneIdx === 2 ? 'on' : ''}`}>
          <div className="kv-pw" style={{ transform: `scale(${scale})` }}>
            <div
              className="flex gap-10 px-8 py-5 transition-transform duration-700"
              style={{ transform: resultVisible ? 'translateY(-195px)' : 'none' }}
            >
              <div className="w-[170px] shrink-0">
                <h3 className="text-lg font-normal mb-5 leading-tight text-[#222]">Check Application Status</h3>
                <div className="text-xs font-bold text-[#b0202a] mb-3">Check Application Status &amp; Print</div>
                <div className="text-xs font-bold text-slate-600 mb-5">Work and Visit Lottery Results</div>
                <div className="bg-[#2f3e55] text-white p-3 rounded-[2px]">
                  <div className="text-base font-bold">
                    <span className="text-[#8fd14f]">VISA</span> NAVIGATOR
                  </div>
                  <div className="text-[10px] mt-1 opacity-85">Find a right visa for you</div>
                </div>
              </div>

              <div className="flex-1 text-[11.5px]">
                <div className="text-[10px] text-slate-500 mb-2">
                  ⌂ Check Application Status &gt; Check Application Status &amp; Print
                </div>
                <div className="text-[#c0303a] text-2xl font-bold mb-3">Check Application Status &amp; Print</div>
                <div className="border border-slate-300 p-3 text-[10.5px] text-slate-600 mb-3 leading-relaxed">
                  · Select your visa application type and enter{' '}
                  <span className="text-[#c0303a] font-semibold">
                    Application No. or Passport No. along with your full name and date of birth.
                  </span>
                </div>

                <div className="kv-h">Search</div>
                <div className="border border-slate-300 p-3.5 flex gap-4 items-center">
                  <div className="flex-1 space-y-2.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[#d7202a] font-bold">*</span> Type of applications
                      <span className="kv-o">
                        <i />
                        Diplomatic office
                      </span>
                      <span className="kv-o">
                        <i />
                        e-Visa(Individual)
                      </span>
                      <span className="kv-o">
                        <i className="on" />
                        Confirmation of Visa Issuance
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[#d7202a] font-bold">*</span> Select{' '}
                      <span className="kv-in" style={{ minWidth: 105 }}>
                        Application No. ▾
                      </span>
                      <span className={`kv-in ${queryTyped ? 'dn' : ''}`} style={{ minWidth: 115 }}>
                        {queryTyped ? activeStudent.ap : ''}
                      </span>
                      <span className="text-[#d7202a] font-bold ml-2">*</span> Passport No.
                      <span className={`kv-in ${queryTyped ? 'dn' : ''}`} style={{ minWidth: 95 }}>
                        {queryTyped ? activeStudent.p : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[#d7202a] font-bold">*</span> Name in English
                      <span className={`kv-in ${queryTyped ? 'dn' : ''}`} style={{ minWidth: 155 }}>
                        {queryTyped ? activeStudent.n : ''}
                      </span>
                      <span className="text-[#d7202a] font-bold ml-2">*</span> Date of Birth
                      <span className={`kv-in ${queryTyped ? 'dn' : ''}`} style={{ minWidth: 95 }}>
                        {queryTyped ? activeStudent.d : ''}
                      </span>
                    </div>
                  </div>
                  <div
                    className="w-[68px] h-[64px] bg-[#2f4466] text-white rounded-[3px] flex flex-col items-center justify-center font-bold text-xs transition-transform"
                    style={{ transform: searchPressed ? 'scale(0.92)' : 'none' }}
                  >
                    <Search className="w-4 h-4 mb-1" />
                    Search
                  </div>
                </div>

                <div className="kv-h mt-5">Search result</div>
                <table
                  className="w-full border-collapse text-[11.5px] border-t-2 border-slate-700 transition-opacity duration-300"
                  style={{ opacity: resultVisible ? 1 : 0.25 }}
                >
                  <tbody>
                    <tr>
                      <th className="bg-slate-100 p-2 border-b text-left w-[22%]">Confirmation No.</th>
                      <td className="p-2 border-b">{resultVisible ? activeStudent.cf : ''}</td>
                      <th className="bg-slate-100 p-2 border-b text-left w-[22%]">Date of receipt</th>
                      <td className="p-2 border-b">{resultVisible ? activeStudent.dr : ''}</td>
                    </tr>
                    <tr>
                      <th className="bg-slate-100 p-2 border-b text-left">Application No.</th>
                      <td className="p-2 border-b">{resultVisible ? activeStudent.ap : ''}</td>
                      <th className="bg-slate-100 p-2 border-b text-left">Date of application</th>
                      <td className="p-2 border-b">{resultVisible ? activeStudent.da : ''}</td>
                    </tr>
                    <tr>
                      <th className="bg-slate-100 p-2 border-b text-left">Status of Stay</th>
                      <td className="p-2 border-b">{resultVisible ? activeStudent.v : ''}</td>
                      <th className="bg-slate-100 p-2 border-b text-left">Application Status</th>
                      <td
                        className="p-2 border-b font-bold"
                        style={{ color: resultVisible ? activeStudent.c : '#222' }}
                      >
                        {resultVisible ? activeStudent.s : ''}
                      </td>
                    </tr>
                    <tr>
                      <th className="bg-slate-100 p-2 border-b text-left">Inviting University</th>
                      <td className="p-2 border-b">{resultVisible ? activeStudent.iv : ''}</td>
                      <th className="bg-slate-100 p-2 border-b text-left">Invited person</th>
                      <td className="p-2 border-b">{resultVisible ? activeStudent.n : ''}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="kv-bdg" style={{ top: 'auto', bottom: '12px', right: '12px', width: '175px' }}>
            <div className="text-[#2B4BF2] font-bold">ASTRON bot · checking</div>
            <div className="text-slate-600 mt-0.5">Student {activeStudentIdx + 1} of 4</div>
            <div className="h-1.5 bg-slate-200 rounded-full mt-1.5 overflow-hidden">
              <div
                className="h-full bg-[#2B4BF2] transition-all duration-300"
                style={{ width: `${(activeStudentIdx + 1) * 25}%` }}
              />
            </div>
          </div>
        </div>

        <div className={`kv-sc ${sceneIdx === 3 ? 'on' : ''}`}>
          <div className="text-xs text-slate-500 mb-2.5 font-medium">
            The bot writes down each status
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs sm:text-sm space-y-1">
            {STATUS_STUDENTS.map((st, idx) => {
              const updated = idx < boardUpdatedCount;
              return (
                <div key={st.ap} className="flex items-center justify-between gap-3 px-3 py-2">
                  <span className="font-semibold text-[#0A0908]">{st.nameCap}</span>
                  <span className="text-slate-500 text-xs hidden sm:inline">{st.v}</span>
                  <span
                    className="text-[11px] font-bold px-2.5 py-0.5 rounded-full transition-colors"
                    style={
                      updated
                        ? { background: st.b, color: st.c }
                        : { background: '#f1f5f9', color: '#64748b' }
                    }
                  >
                    {updated ? st.s : 'Checking…'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className={`kv-sc ${sceneIdx === 4 ? 'on' : ''}`} style={{ justifyContent: 'flex-start', paddingTop: '20px' }}>
          <div className="flex flex-wrap justify-between items-baseline gap-2">
            <div className="text-base sm:text-lg font-bold text-[#0A0908]">Visa status report</div>
            <div className="text-[11px] text-slate-500">Sample report</div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-3">
            {[
              ['Students checked', '4', '#0f172a'],
              ['Permission', '2', '#16A34A'],
              ['Under review', '1', '#2B4BF2'],
              ['Need action', '1', '#b45309']
            ].map(([lbl, num, col]) => (
              <div key={lbl} className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <span className="text-[10.5px] text-slate-500 block">{lbl}</span>
                <b className="text-lg sm:text-xl font-bold block mt-0.5" style={{ color: col }}>
                  {num}
                </b>
              </div>
            ))}
          </div>

          <div className="grid sm:grid-cols-[1fr_175px] gap-3">
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-[11.5px] border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-left">
                    <th className="p-2">Student</th>
                    <th className="p-2 hidden sm:table-cell">Visa</th>
                    <th className="p-2">Application status</th>
                  </tr>
                </thead>
                <tbody>
                  {STATUS_STUDENTS.map((st, idx) => (
                    <tr
                      key={st.ap}
                      className="border-t border-slate-200 transition-opacity duration-300"
                      style={{ opacity: idx < reportRowsShown ? 1 : 0.2 }}
                    >
                      <td className="p-2 font-semibold">{st.nameCap}</td>
                      <td className="p-2 text-slate-500 hidden sm:table-cell">{st.v}</td>
                      <td className="p-2">
                        <span
                          className="text-[10.5px] font-bold px-2 py-0.5 rounded-full"
                          style={{ background: st.b, color: st.c }}
                        >
                          {st.s}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-2 text-[11px]">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5">
                <span className="text-slate-500 font-semibold block">Action needed</span>
                <div className="text-amber-800 font-semibold mt-1">
                  Mim Akter: additional documents requested
                </div>
              </div>
              {reportSent && (
                <div className="ax-arrive text-[#16A34A] font-semibold leading-relaxed px-1">
                  ✓ Saved as an Excel report
                  <br />✓ Result files downloaded
                </div>
              )}
            </div>
          </div>
        </div>

        <div className={`kv-sc ${sceneIdx === 5 ? 'on' : ''}`} style={{ alignItems: 'center', textAlign: 'center' }}>
          <AstronLogo darkText={true} size="lg" />
          <div className="text-sm text-slate-500 mt-3">
            Know every visa status before your students ask.
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 px-1">
        <button
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#0A0908] text-white text-xs font-semibold hover:bg-[#2A2A2A] transition shrink-0"
        >
          {playing ? <Pause className="w-3.5 h-3.5 text-[#D4AF37]" /> : <Play className="w-3.5 h-3.5 text-[#D4AF37]" />}
          <span>{playing ? 'Pause' : 'Play demo'}</span>
        </button>
        <div
          onClick={handleScrub}
          title="Click anywhere on timeline to scrub"
          className="flex-1 h-2 bg-black/[.08] rounded-full overflow-hidden cursor-pointer relative"
        >
          <div
            className="h-full bg-[#1FA88E] rounded-full transition-[width] duration-75"
            style={{ width: `${(elapsed / TOT) * 100}%` }}
          />
        </div>
        <span className="ax-num text-xs font-semibold text-[#6B6B6B] min-w-[54px] text-right">
          {Math.floor(elapsed)}s / {TOT}s
        </span>
      </div>
    </div>
  );
};

// ============================================================================
// DUAL VIDEO CINEMA ("WATCH ASTRON WORK")
// ============================================================================
const DualVideoCinemaSection = () => {
  const [activeVideo, setActiveVideo] = useState('evisa'); // 'evisa' | 'status'

  return (
    <section id="videos" className="px-4 sm:px-6 py-8 scroll-mt-20">
      <div className="max-w-[1240px] mx-auto rounded-[32px] bg-[#F7F7F8] ring-1 ring-[#EBEBEB] px-5 sm:px-10 py-14 sm:py-20">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0A0908] text-[#D4AF37] text-xs font-bold uppercase tracking-wider mb-3">
            ANIMATED DEMOS • INVENTED STUDENTS
          </div>
          <RevealHeading
            text="See how the bot fills visa forms and checks statuses."
            className="ax-display text-[32px] sm:text-[46px] leading-[1.05] font-semibold"
          />
          <p className="mt-3 text-[15.5px] text-[#6B6B6B]">
            These are animations of how the two bots work, not screen recordings. Book a demo to see the real ones.
          </p>
        </div>

        {/* 2-Video Selector Cards */}
        <div className="mt-8 max-w-[980px] mx-auto grid sm:grid-cols-2 gap-3.5">
          <button
            onClick={() => setActiveVideo('evisa')}
            className={`text-left p-5 rounded-2xl ring-1 transition-all flex items-start justify-between gap-3 ${
              activeVideo === 'evisa'
                ? 'bg-[#0A0908] text-white ring-[#0A0908] shadow-xl'
                : 'bg-white text-[#0A0908] ring-[#EBEBEB] hover:ring-black/25'
            }`}
          >
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full bg-[#D4AF37] text-[#0A0908] text-[10.5px] font-extrabold">
                  DEMO 1 • 46s
                </span>
                <span className={`text-xs ${activeVideo === 'evisa' ? 'text-slate-300' : 'text-[#6B6B6B]'}`}>
                  Form bot
                </span>
              </div>
              <div className="text-base font-bold">Korean visa form bot</div>
              <p className={`text-xs mt-1 ${activeVideo === 'evisa' ? 'text-slate-300' : 'text-[#6B6B6B]'}`}>
                The bot types both pages from your Excel sheet. Staff pick the embassy, check, solve the CAPTCHA and submit.
              </p>
            </div>
            <Plane className={`w-5 h-5 shrink-0 ${activeVideo === 'evisa' ? 'text-[#D4AF37]' : 'text-[#0A0908]'}`} />
          </button>

          <button
            onClick={() => setActiveVideo('status')}
            className={`text-left p-5 rounded-2xl ring-1 transition-all flex items-start justify-between gap-3 ${
              activeVideo === 'status'
                ? 'bg-[#0A0908] text-white ring-[#0A0908] shadow-xl'
                : 'bg-white text-[#0A0908] ring-[#EBEBEB] hover:ring-black/25'
            }`}
          >
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full bg-[#1FA88E] text-white text-[10.5px] font-extrabold">
                  DEMO 2 • 36s
                </span>
                <span className={`text-xs ${activeVideo === 'status' ? 'text-slate-300' : 'text-[#6B6B6B]'}`}>
                  Status bot
                </span>
              </div>
              <div className="text-base font-bold">Visa status bot with Excel report</div>
              <p className={`text-xs mt-1 ${activeVideo === 'status' ? 'text-slate-300' : 'text-[#6B6B6B]'}`}>
                The bot checks every student on the Korea Visa Portal: VIN result, e-Visa result and visa application status. It downloads the result and marks what changed.
              </p>
            </div>
            <FileSearch className={`w-5 h-5 shrink-0 ${activeVideo === 'status' ? 'text-[#D4AF37]' : 'text-[#0A0908]'}`} />
          </button>
        </div>

        {/* Active Video Stage */}
        <div className="mt-6 max-w-[980px] mx-auto">
          {activeVideo === 'evisa' ? (
            <div key="vid1" className="ax-arrive">
              <VisaApplicationVideoPlayer autoStart={true} />
            </div>
          ) : (
            <div key="vid2" className="ax-arrive">
              <VisaStatusReportVideoPlayer autoStart={true} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// FREE PUBLIC STUDENT PORTAL PREVIEW (STEP 1 LEAD MAGNET FUNNEL)
// ============================================================================
// Invented universities and CGPA rules: sample data only, not real entry rules.
const PORTAL_UNIVERSITIES = {
  'South Korea': [
    { name: 'Sample University A', city: 'Seoul', match: 3.4, safe: 3.8 },
    { name: 'Sample University B', city: 'Busan', match: 3.0, safe: 3.4 },
    { name: 'Sample University C', city: 'Daegu', match: 2.6, safe: 3.0 }
  ],
  'United Kingdom': [
    { name: 'Sample University D', city: 'London', match: 3.2, safe: 3.6 },
    { name: 'Sample University E', city: 'Leeds', match: 2.9, safe: 3.2 }
  ],
  Canada: [
    { name: 'Sample University F', city: 'Toronto', match: 3.3, safe: 3.7 },
    { name: 'Sample University G', city: 'Halifax', match: 2.9, safe: 3.3 }
  ]
};

// Reach = up to 0.30 below the sample Match rule. Compared in hundredths so 3.1 - 0.3 is exact.
const matchTier = (cgpa, u) => {
  const c = Math.round(cgpa * 100);
  if (c >= Math.round(u.safe * 100)) return 'Safe';
  if (c >= Math.round(u.match * 100)) return 'Match';
  if (c >= Math.round(u.match * 100) - 30) return 'Reach';
  return 'Below rule';
};

const StudentPortalFunnelSection = () => {
  const [country, setCountry] = useState('South Korea');
  const [cgpa, setCgpa] = useState(3.5);
  const [docs, setDocs] = useState({ passport: false, transcripts: false, ielts: false, bank: false });
  const [sentToAgency, setSentToAgency] = useState(false);

  const score =
    (docs.passport ? 25 : 0) +
    (docs.transcripts ? 25 : 0) +
    (docs.ielts ? 25 : 0) +
    (docs.bank ? 25 : 0);

  const results = PORTAL_UNIVERSITIES[country].map((u) => ({ ...u, tier: matchTier(cgpa, u) }));
  const eligibleCount = results.filter((u) => u.tier !== 'Below rule').length;
  const canSend = score === 100 && eligibleCount > 0;

  return (
    <section id="student-portal" className="py-24 lg:py-32 bg-[#F7F7F8] border-b border-[#EBEBEB] scroll-mt-16">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0A0908] text-[#D4AF37] text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>STUDENT CHECKER DEMO • SAMPLE DATA</span>
          </div>
          <RevealHeading
            text="Students check themselves. Their file comes to your agency."
            className="ax-display text-[34px] sm:text-[50px] leading-[1.04] font-semibold"
          />
          <p className="mt-4 text-[16px] text-[#555]">
            Students upload from their own portal. The Document Checker passes or rejects each file by fixed, written
            rules — not by guessing. AI is used only as a fallback when the rules cannot decide. Students fix and
            re-upload until everything passes, so your staff only open complete files.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 rounded-[28px] bg-white ring-1 ring-[#EBEBEB] p-6 sm:p-8 shadow-sm">
          <div className="lg:col-span-6 space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#6B6B6B] mb-1">Target Country</label>
                <select
                  value={country}
                  onChange={(e) => {
                    setCountry(e.target.value);
                    setSentToAgency(false);
                  }}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F7F7F8] ring-1 ring-black/10 text-sm font-semibold"
                >
                  {Object.keys(PORTAL_UNIVERSITIES).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B6B6B] mb-1">
                  Student CGPA: {cgpa.toFixed(2)} / 4.00
                </label>
                <input
                  type="range"
                  min="2.5"
                  max="4.0"
                  step="0.05"
                  value={cgpa}
                  aria-label="Student CGPA"
                  onChange={(e) => {
                    setCgpa(parseFloat(e.target.value));
                    setSentToAgency(false);
                  }}
                  className="w-full mt-3 accent-[#0A0908]"
                />
              </div>
            </div>

            <div className="space-y-2">
              {results.map((u) => (
                <div
                  key={u.name}
                  className="p-3.5 rounded-xl bg-[#F7F7F8] ring-1 ring-[#EBEBEB] flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-sm">{u.name}</div>
                    <div className="text-[#6B6B6B]">
                      {u.city} • sample rule: CGPA {u.match.toFixed(2)}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded font-bold shrink-0 ${
                      u.tier === 'Below rule'
                        ? 'bg-white ring-1 ring-black/10 text-[#6B6B6B]'
                        : 'bg-[#0A0908] text-[#D4AF37]'
                    }`}
                  >
                    {u.tier}
                  </span>
                </div>
              ))}
              <p className="text-xs text-[#6B6B6B]">
                Invented universities and rules, to show how it works. {eligibleCount} of {results.length} possible at
                this CGPA.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl bg-[#0A0908] text-white p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-[#D4AF37]">DOCUMENTS IN HAND</span>
                <span className="text-2xl font-bold text-[#1FA88E] ax-num">{score}% Ready</span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                {[
                  ['passport', 'Valid E-Passport'],
                  ['transcripts', 'Attested Transcripts'],
                  ['ielts', 'IELTS / MOI Proof'],
                  ['bank', 'Bank Solvency']
                ].map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => {
                      setSentToAgency(false);
                      setDocs((p) => ({ ...p, [key]: !p[key] }));
                    }}
                    className={`p-3 rounded-xl text-left font-semibold flex items-center justify-between transition ${
                      docs[key]
                        ? 'bg-[#1FA88E]/20 text-[#7FE0CB] ring-1 ring-[#1FA88E]/40'
                        : 'bg-white/10 text-slate-400'
                    }`}
                  >
                    <span>{label}</span>
                    <span>{docs[key] ? '✓' : '+'}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setSentToAgency(true)}
              disabled={!canSend}
              className="mt-6 w-full min-h-12 px-3 py-2 rounded-xl bg-[#D4AF37] text-[#0A0908] font-bold text-sm disabled:bg-white/15 disabled:text-slate-300 disabled:cursor-not-allowed"
            >
              {eligibleCount === 0
                ? 'No university fits this CGPA'
                : score < 100
                ? `Not ready: ${4 - score / 25} of 4 documents missing`
                : sentToAgency
                ? 'Demo: file added to the agency queue ✓'
                : 'Send file to agency (demo)'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
const DEFAULT_PLAN = 'Full System, one-time (price to negotiate)';
const HAND_MIN = 15;
const HAND_MAX = 20;

// One-time licence prices. The system is installed in the agency's own office.
const PRICING_TIERS = [
  {
    name: 'Visa Bots',
    desc: 'Korean visa form bot + visa status bot',
    priceLabel: 'From ৳80,000',
    setup: 'Up to ৳1,20,000 depending on staff PCs • one-time',
    features: [
      'Visa form bot types both pages; your staff press submit',
      'Status bot checks VIN, e-Visa & visa status, Excel report',
      'Installed on your Windows PCs with Chrome or Edge',
      'Staff training included'
    ],
    cta: 'Ask About Visa Bots'
  },
  {
    name: 'Full System',
    desc: 'The whole Korea pipeline, single office',
    priceLabel: 'Negotiable',
    hidePrice: true,
    setup: '1 month on-site training • 2 years IT support included',
    featured: true,
    features: [
      'Student portal + rules-based Document Checker',
      'University application bot (Excel → portal)',
      'Both visa bots: form, VIN, e-Visa & status',
      'SWIFT Renamer (MTB, BRAC, City) + Ticket Renamer',
      'COA, invoice & DHL on one student file',
      '13-step pipeline board and agency calendar',
      'Runs on your own server; your data never leaves',
      'Portals change; we keep the bots working for 2 years'
    ],
    cta: 'Book Full System Demo'
  }
];

// Plain arithmetic on the visitor's own number: no taka savings are claimed.
const TypingTimeCalculator = () => {
  const [files, setFiles] = useState(30);
  const hours = (min) => Math.round((files * min) / 6) / 10;
  return (
    <div className="mt-10 rounded-[26px] bg-white ring-1 ring-[#EBEBEB] p-6 sm:p-8 grid md:grid-cols-3 gap-6 items-center">
      <div>
        <label htmlFor="visa-files" className="block text-sm font-bold">
          Visa forms your agency fills per month: {files}
        </label>
        <input
          id="visa-files"
          type="range"
          min="5"
          max="200"
          step="5"
          value={files}
          onChange={(e) => setFiles(Number(e.target.value))}
          className="w-full mt-3 accent-[#0A0908]"
        />
      </div>
      <div>
        <div className="text-xs text-[#6B6B6B]">Typing by hand (15–20 min each)</div>
        <div className="ax-display ax-num text-3xl font-bold">
          {hours(HAND_MIN)}–{hours(HAND_MAX)} hours
        </div>
        <div className="text-xs text-[#6B6B6B] mt-1">
          The bot does this typing. Your staff still check and submit.
        </div>
      </div>
      <div>
        <div className="text-xs text-[#6B6B6B]">Full System, paid once</div>
        <div className="ax-display ax-num text-3xl font-bold">Negotiable</div>
        <div className="text-xs text-[#6B6B6B] mt-1">1 month training • 2 years IT support • no monthly fee</div>
      </div>
    </div>
  );
};

export default function App() {
  useTailwindRuntime();

  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(DEFAULT_PLAN);
  const [legalModal, setLegalModal] = useState(null);
  const [demoForm, setDemoForm] = useState({ name: '', organization: '', phoneOrEmail: '' });
  const [activeStepNum, setActiveStepNum] = useState(1);
  const [tool, setTool] = useState({ id: 'pipeline', clicked: 0 });
  const [demoError, setDemoError] = useState('');
  const [leadLink, setLeadLink] = useState('');
  const [waOpened, setWaOpened] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const maxH = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(maxH > 0 ? Math.min(100, (y / maxH) * 100) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  const scrollTo = (id) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const openDemo = (plan = DEFAULT_PLAN) => {
    setSelectedPlan(plan);
    setDemoError('');
    setLeadLink('');
    setDemoModalOpen(true);
  };

  const openTool = (id) => {
    setTool((t) => ({ id, clicked: t.clicked + 1 }));
    scrollTo('tool-video');
  };

  const openStep = (n) => {
    setActiveStepNum(n);
    scrollTo('lifecycle');
  };

  const submitDemo = (e) => {
    e.preventDefault();
    if (!LEADS_WHATSAPP) return;
    if (!demoForm.name.trim()) {
      setDemoError('Please type your name.');
      return;
    }
    if (!isValidContact(demoForm.phoneOrEmail)) {
      setDemoError('Please type a full phone number (01XXXXXXXXX or +country code) or an email address.');
      return;
    }
    setDemoError('');
    const link = buildLeadLink(demoForm, selectedPlan);
    const win = window.open(link, '_blank');
    if (win) win.opener = null;
    setWaOpened(!!win);
    setLeadLink(link);
  };

  return (
    <div className="ax-root min-h-screen bg-white text-[#0A0908] antialiased selection:bg-[#0A0908] selection:text-white">
      <MotionStyles />

      {/* Top Scroll Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-[#0A0908] via-[#D4AF37] to-[#1FA88E] transition-[width] duration-75"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* =====================================================================
          FLOATING GLASS NAVBAR
      ===================================================================== */}
      <header className="fixed inset-x-0 top-0 z-40 px-4 sm:px-6 pt-4">
        <nav
          aria-label="Main"
          className={`mx-auto max-w-[1220px] h-[60px] pl-5 pr-2.5 flex items-center justify-between rounded-2xl bg-white/90 backdrop-blur-xl ring-1 transition-all duration-300 ${
            scrolled
              ? 'ring-black/[.08] shadow-[0_12px_40px_-16px_rgba(0,0,0,.22)]'
              : 'ring-black/[.05] shadow-[0_4px_20px_-12px_rgba(0,0,0,.1)]'
          }`}
        >
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="ASTRON Home"
          >
            <AstronLogo darkText={true} size="sm" />
          </a>

          <div className="hidden xl:flex items-center gap-6 whitespace-nowrap text-[13.5px] font-medium text-[#555]">
            {[
              { id: 'product', label: 'Product' },
              { id: 'lifecycle', label: '13-Step Pipeline' },
              { id: 'videos', label: 'Visa Bots' },
              { id: 'doc-checker', label: 'Document Checker' },
              { id: 'calendar', label: 'Calendar' },
              { id: 'features', label: 'Tool Videos' },
              { id: 'student-portal', label: 'Student Checker' },
              { id: 'pricing', label: 'Pricing' }
            ].map((link) => (
              <button
                key={link.id}
                onClick={() => scrollTo(link.id)}
                className="group relative h-5 overflow-hidden"
              >
                <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-full">
                  {link.label}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute inset-0 translate-y-full text-[#0A0908] font-semibold transition-transform duration-300 ease-out group-hover:translate-y-0"
                >
                  {link.label}
                </span>
              </button>
            ))}
          </div>

          <div className="hidden sm:flex items-center ml-auto mr-2.5 xl:ml-0 xl:mr-0">
            <button
              onClick={() => openDemo()}
              className="px-4 sm:px-5 h-10 whitespace-nowrap rounded-xl text-[13.5px] font-bold bg-[#0A0908] text-white hover:bg-[#2A2A2A] shadow-md transition active:scale-[.98]"
            >
              Book a Demo
            </button>
          </div>

          <button
            onClick={() => setMobileMenuOpen(true)}
            className="xl:hidden w-10 h-10 grid place-items-center rounded-xl bg-[#F2F2F2]"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </nav>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-white/95 backdrop-blur-xl p-6 flex flex-col xl:hidden">
          <div className="flex items-center justify-between">
            <AstronLogo darkText={true} size="sm" />
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="w-10 h-10 grid place-items-center rounded-xl bg-[#F2F2F2]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 flex flex-col justify-center gap-4 px-2">
            {[
              ['product', 'Product Preview'],
              ['lifecycle', '13-Step Pipeline'],
              ['videos', 'Visa Bots'],
              ['doc-checker', 'Document Checker'],
              ['calendar', 'Calendar'],
              ['features', 'Tool Videos'],
              ['student-portal', 'Student Checker'],
              ['pricing', 'Pricing (BDT)']
            ].map(([id, label]) => (
              <button
                key={id}
                onClick={() => scrollTo(id)}
                className="text-left ax-display text-3xl font-semibold"
              >
                {label}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              openDemo();
            }}
            className="w-full h-12 rounded-xl bg-[#0A0908] text-white font-bold text-sm"
          >
            Book a 15-Minute Demo
          </button>
        </div>
      )}

      {/* =====================================================================
          1. VISUAL HERO SECTION ("FROM FIRST TOKEN TO FLIGHT TICKET")
      ===================================================================== */}
      <section id="top" className="relative overflow-hidden bg-white pt-32 sm:pt-36 pb-10">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(65% 50% at 50% 0%, #F3F4F6 0%, #FFFFFF 75%)' }}
        />
        <div className="relative max-w-[1240px] mx-auto px-5 sm:px-8 flex flex-col items-center text-center">
          <div
            className="ax-rise inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0A0908] text-[#D4AF37] text-xs font-bold tracking-wider uppercase shadow-sm"
            style={{ animationDelay: '.05s' }}
          >
            <span className="w-2 h-2 rounded-full bg-[#D4AF37] ax-live" />
            <span>FOR STUDY-ABROAD AGENCIES IN DHAKA</span>
          </div>

          <h1
            className="ax-display ax-rise mt-6 max-w-[1060px] text-[36px] leading-[1.05] sm:text-[54px] lg:text-[62px] font-semibold text-[#0A0908]"
            style={{ animationDelay: '.14s' }}
          >
            The bot types every form. Your staff press submit.
          </h1>

          <p
            className="ax-rise mt-5 max-w-[720px] text-[16.5px] text-[#555]"
            style={{ animationDelay: '.2s' }}
          >
            One Korea admission pipeline for your agency: students upload documents, the checker passes or rejects
            them by fixed rules, bots fill the university and visa forms, check VIN, e-Visa and visa status, and rename
            SWIFT slips and tickets. Your staff review and press submit. Buy it once; it runs on your own server.
          </p>
          <p
            className="ax-rise mt-3 inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm font-semibold text-[#13836E]"
            style={{ animationDelay: '.24s' }}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Used every working day by</span>
            <a href="https://keystoneoverseasbd.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[#0A0908]">
              Keystone Overseas BD
            </a>
            <span>and</span>
            <a href="https://hangeul.com.bd" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[#0A0908]">
              Hangeul Bangladesh
            </a>
          </p>

          <div
            className="ax-rise mt-8 flex flex-wrap justify-center gap-3.5"
            style={{ animationDelay: '.3s' }}
          >
            <button
              onClick={() => openDemo()}
              className="inline-flex items-center justify-center gap-2 rounded-xl h-12 px-6 text-[15px] font-bold bg-[#0A0908] text-white hover:bg-[#2A2A2A] shadow-lg transition active:scale-[.98]"
            >
              <span>Book a 15-Min Demo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => scrollTo('lifecycle')}
              className="inline-flex items-center justify-center gap-2 rounded-xl h-12 px-6 text-[15px] font-semibold bg-white text-[#0A0908] ring-1 ring-inset ring-black/15 hover:ring-black/35 transition"
            >
              <Play className="w-4 h-4 text-[#2B4BF2]" />
              <span>See the 13 steps</span>
            </button>
          </div>
        </div>
      </section>

      <BeforeAfterSection />

      {/* PRODUCT PREVIEW (#product): staff home, student file, student's phone */}
      <ProductPreviewSection />

      {/* =====================================================================
          2. THE COMPLETE 13-STEP VISUAL AGENCY LIFECYCLE EXPLORER (#lifecycle)
      ===================================================================== */}
      <ThirteenStepLifecycleSection
        onJumpToCinema={() => scrollTo('videos')}
        activeStepNum={activeStepNum}
        setActiveStepNum={setActiveStepNum}
        onOpenTool={openTool}
      />

      {/* =====================================================================
          3. DUAL INTERACTIVE VIDEO CINEMA (#videos — BOTH ANIMATED DEMOS)
      ===================================================================== */}
      <DualVideoCinemaSection />

      {/* =====================================================================
          DOCUMENT CHECKER (#doc-checker)
      ===================================================================== */}
      <DocumentCheckerSection />

      {/* =====================================================================
          4. CALENDAR (#calendar) AND TOOL VIDEOS (#features)
      ===================================================================== */}
      <AgencyCalendarSection steps={THIRTEEN_STEPS} onOpenStep={openStep} />
      <ToolVideosSection
        steps={THIRTEEN_STEPS}
        toolId={tool.id}
        clicked={tool.clicked}
        onPickTool={openTool}
        onOpenStep={openStep}
        onGoto={scrollTo}
      />

      {/* =====================================================================
          6. FREE PUBLIC STUDENT PORTAL PREVIEW (#student-portal)
      ===================================================================== */}
      <StudentPortalFunnelSection />

      {/* =====================================================================
          7. TRANSPARENT TAKA PRICING (#pricing)
      ===================================================================== */}
      <section id="pricing" className="py-24 lg:py-32 bg-[#F7F7F8] scroll-mt-16">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-[#9A7410] mb-2">
                CLEAR PRICES IN TAKA
              </div>
              <RevealHeading
                text="Buy it once. It runs in your own office."
                className="ax-display text-[34px] sm:text-[50px] leading-[1.04] font-semibold max-w-[740px]"
              />
              <p className="mt-4 max-w-[640px] text-[15px] text-[#555]">
                No monthly subscription. You pay one price, we install the system on your server, train your staff
                for a month and keep every bot working for two years.
              </p>
            </div>
          </div>

          <TypingTimeCalculator />

          <div className="mt-6 grid lg:grid-cols-2 gap-6 items-stretch max-w-[960px] mx-auto">
            {PRICING_TIERS.map((tier) => (
              <SpotlightCard
                key={tier.name}
                className={`rounded-[26px] p-8 flex flex-col justify-between ${
                  tier.featured
                    ? 'bg-[#0A0908] text-white shadow-2xl ring-2 ring-[#D4AF37]'
                    : 'bg-white ring-1 ring-[#EBEBEB]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="ax-display-sm text-xl">{tier.name}</h3>
                    {tier.featured && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#D4AF37] text-[#0A0908] text-[10.5px] font-extrabold uppercase">
                        Whole pipeline
                      </span>
                    )}
                  </div>
                  <p className={`text-xs mt-1 ${tier.featured ? 'text-slate-400' : 'text-[#6B6B6B]'}`}>
                    {tier.desc}
                  </p>

                  <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    {tier.hidePrice ? (
                      <>
                        {/* Placeholder digits, not the real price: blurred on purpose. */}
                        <span aria-hidden="true" className="ax-display ax-num text-5xl font-bold blur-[7px] select-none">
                          ৳0,00,000
                        </span>
                        <span className="text-sm font-bold text-[#D4AF37]">Let's negotiate</span>
                      </>
                    ) : (
                      <>
                        <span className="ax-display ax-num text-5xl font-bold">{tier.priceLabel}</span>
                        <span className={`text-xs ${tier.featured ? 'text-slate-400' : 'text-[#6B6B6B]'}`}>
                          one-time
                        </span>
                      </>
                    )}
                  </div>
                  <div className={`mt-2 text-xs ${tier.featured ? 'text-[#F0DC9A]' : 'text-[#6B6B6B]'}`}>
                    {tier.setup}
                  </div>

                  <ul
                    className={`mt-6 pt-6 border-t space-y-3 text-sm ${
                      tier.featured ? 'border-white/10 text-slate-200' : 'border-[#EBEBEB] text-[#0A0908]'
                    }`}
                  >
                    {tier.features.map((f) => (
                      <li key={f} className="flex gap-2.5">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            tier.featured ? 'text-[#D4AF37]' : 'text-[#13836E]'
                          }`}
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => openDemo(`${tier.name}, one-time (${tier.priceLabel})`)}
                  className={`mt-8 w-full h-12 rounded-xl text-sm font-bold transition ${
                    tier.featured
                      ? 'bg-[#D4AF37] text-[#0A0908] hover:bg-[#E5A93C]'
                      : 'bg-[#0A0908] text-white hover:bg-[#2A2A2A]'
                  }`}
                >
                  {tier.cta}
                </button>
              </SpotlightCard>
            ))}
          </div>

          <div className="mt-6 p-5 rounded-2xl bg-white ring-1 ring-[#EBEBEB] flex items-center gap-3 text-xs text-[#6B6B6B]">
            <ShieldCheck className="w-5 h-5 text-[#0A0908] shrink-0" />
            <span>
              <strong className="text-[#0A0908]">Usage, billed on top:</strong> Outgoing 096 calls ~৳0.45–0.55/min • Masking SMS ~৳0.40–0.70/SMS • Official Meta WhatsApp fees at actuals.
            </span>
          </div>
        </div>
      </section>

      <FaqSection />
      <FinalCta onDemo={() => openDemo()} />

      {/* =====================================================================
          FOOTER
      ===================================================================== */}
      <footer className="bg-white border-t border-[#EBEBEB] py-12 text-xs text-[#6B6B6B]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <AstronLogo darkText={true} size="sm" />
            <p className="mt-2">
              Korea admission pipeline and visa bots for study-abroad agencies in Bangladesh.
            </p>
            <address className="mt-2 not-italic leading-relaxed">
              ASTRON is a product of <strong className="text-[#0A0908]">ASM Traders</strong> · CEO Saemur Rahman
              <br />
              House 01, Manama Tower, Lift 08, Road 13, Dhanmondi, Dhaka 1209
            </address>
            <p className="mt-2">
              In daily use at{' '}
              <a href="https://keystoneoverseasbd.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-[#0A0908]">
                Keystone Overseas BD
              </a>{' '}
              and{' '}
              <a href="https://hangeul.com.bd" target="_blank" rel="noopener noreferrer" className="underline hover:text-[#0A0908]">
                Hangeul Bangladesh
              </a>
              . Student data stays on the agency's own server.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button onClick={() => setLegalModal('privacy')} className="hover:text-[#0A0908]">
              Privacy Policy
            </button>
            <button onClick={() => setLegalModal('terms')} className="hover:text-[#0A0908]">
              Terms of Service
            </button>
            <a href={`tel:+88${BUSINESS_PHONE}`} className="font-semibold text-[#0A0908]">
              Call / WhatsApp: {BUSINESS_PHONE}
            </a>
            <button onClick={() => openDemo()} className="font-semibold text-[#0A0908]">
              Book a Demo
            </button>
          </div>
        </div>
      </footer>

      {/* =====================================================================
          15-MINUTE DEMO BOOKING MODAL
      ===================================================================== */}
      {demoModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setDemoModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="ax-modal-pop w-full max-w-[480px] rounded-[26px] bg-white p-7 sm:p-8 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="ax-display-sm text-2xl">Book a 15-Minute Demo</h3>
                <p className="text-xs text-[#6B6B6B] mt-1">Plan: {selectedPlan}</p>
              </div>
              <button
                onClick={() => setDemoModalOpen(false)}
                className="w-9 h-9 grid place-items-center rounded-full ring-1 ring-black/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {leadLink ? (
              <div className="py-4 text-center space-y-3" role="status">
                <MessageSquare className="w-10 h-10 mx-auto text-[#13836E]" />
                <h4 className="text-lg font-bold">
                  {waOpened ? 'One more step: press Send in WhatsApp' : 'Your browser blocked the WhatsApp window'}
                </h4>
                <p className="text-xs text-[#6B6B6B]">
                  {waOpened
                    ? 'WhatsApp opened with your message ready. We only receive it after you press Send there.'
                    : 'Nothing was sent yet. Use the button below to open WhatsApp, then press Send.'}
                </p>
                <a
                  href={leadLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full py-3 rounded-xl bg-[#0A0908] text-white text-sm font-bold"
                >
                  {waOpened ? 'Open WhatsApp again' : 'Open WhatsApp'}
                </a>
              </div>
            ) : (
              <form noValidate onSubmit={submitDemo} className="space-y-3.5">
                {!LEADS_WHATSAPP && (
                  <p role="status" className="p-3 rounded-xl bg-amber-50 ring-1 ring-amber-200 text-xs text-amber-900">
                    Online booking is not open yet. Nothing you type here is sent or saved.
                  </p>
                )}
                <div>
                  <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Your Name *</label>
                  <input
                    required
                    placeholder="Mahbubul Alam"
                    aria-label="Your Name"
                    value={demoForm.name}
                    onChange={(e) => setDemoForm({ ...demoForm, name: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F7F7F8] ring-1 ring-black/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">
                    Agency Name
                  </label>
                  <input
                    placeholder="Global Scholars BD"
                    aria-label="Agency Name"
                    value={demoForm.organization}
                    onChange={(e) => setDemoForm({ ...demoForm, organization: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F7F7F8] ring-1 ring-black/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">
                    WhatsApp Number or Email *
                  </label>
                  <input
                    required
                    placeholder="+880 1XXX-XXXXXX or name@company.com"
                    aria-label="WhatsApp Number or Email"
                    value={demoForm.phoneOrEmail}
                    onChange={(e) => setDemoForm({ ...demoForm, phoneOrEmail: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F7F7F8] ring-1 ring-black/10 text-sm"
                  />
                </div>
                {demoError && (
                  <p role="alert" className="text-xs font-semibold text-rose-700">
                    {demoError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={!LEADS_WHATSAPP}
                  className="w-full h-12 rounded-xl bg-[#0A0908] text-white font-bold text-sm hover:bg-[#2A2A2A] disabled:bg-[#B5B5B5] disabled:cursor-not-allowed"
                >
                  {LEADS_WHATSAPP ? 'Continue in WhatsApp' : 'Booking not open yet'}
                </button>
              </form>
            )}
            <p className="text-xs text-center text-[#6B6B6B]">
              Or call{' '}
              <a href={`tel:+88${BUSINESS_PHONE}`} className="font-bold text-[#0A0908]">
                {BUSINESS_PHONE}
              </a>
            </p>
          </div>
        </div>
      )}

      {/* =====================================================================
          LEGAL MODAL
      ===================================================================== */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLegalModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="ax-modal-pop w-full max-w-[540px] rounded-[26px] bg-white p-7 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">
                {legalModal === 'privacy' ? 'Privacy' : 'Terms of Service'}
              </h3>
              <button
                onClick={() => setLegalModal(null)}
                className="w-8 h-8 grid place-items-center rounded-full ring-1 ring-black/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#6B6B6B] leading-relaxed">
              {legalModal === 'privacy'
                ? 'This page does not save what you type. The demo form only opens WhatsApp with your message ready, and nothing is sent until you press Send there. All students shown on this page are invented.'
                : 'ASTRON is sold as a monthly or annual subscription. Outgoing 096 calls, SMS and Meta WhatsApp fees are billed on top.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}