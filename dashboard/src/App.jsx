import { useEffect, useState } from 'react';
import { LogOut, Home as HomeIcon, Users, Inbox, Wallet, UserCog, CalendarDays, FileCheck2, History, ClipboardList, Send } from 'lucide-react';
import { db, say } from './lib.js';
import Home from './Home.jsx';
import Students from './Students.jsx';
import StudentFile from './StudentFile.jsx';
import Portal from './Portal.jsx';
import Staff from './Staff.jsx';
import Requests from './Requests.jsx';
import Payments from './Payments.jsx';
import Apply from './Apply.jsx';
import Calendar from './Calendar.jsx';
import Review from './Review.jsx';
import Activity from './Activity.jsx';
import Report from './Report.jsx';
import SendBulk from './SendBulk.jsx';
import { useAlerts, Count, BellMenu } from './Notify.jsx';

// Routes: #/ (home), #/students, #/student/<id>, #/requests, #/review, #/calendar, #/activity (owner), #/report (owner), #/send, #/payments, #/staff, #/apply (public)
function useRoute() {
  const read = () => window.location.hash.replace(/^#/, '') || '/';
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    const { error: err } = await db.auth.signInWithPassword({ email, password });
    if (err) setError(say(err));
    setBusy(false);
  };
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-5">
      <p className="text-sm font-semibold tracking-[0.2em] text-ink">ASTRON</p>
      <h1 className="mt-3 text-2xl font-semibold">Sign in</h1>
      <p className="mt-1 text-sm text-slate-500">Staff and students. / স্টাফ ও শিক্ষার্থী।</p>
      <form onSubmit={submit} className="card mt-6 space-y-4 p-5">
        <label className="block"><span className="label">Email</span>
          <input className="field mt-1" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label className="block"><span className="label">Password</span>
          <input className="field mt-1" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        {error && <p role="alert" className="rounded-lg bg-rose-wash px-3 py-2 text-sm text-rose-text">{error}</p>}
        <button className="btn-dark w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </main>
  );
}

// The one-time link signs the student in for a moment; they choose their own password here.
function SetPassword({ done }) {
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setError('');
    if (pw.length < 8) return setError('Use at least 8 characters. / অন্তত ৮ অক্ষর দিন।');
    if (pw !== pw2) return setError('The two passwords are not the same. / দুটি পাসওয়ার্ড মিলছে না।');
    setBusy(true);
    const { error: err } = await db.auth.updateUser({ password: pw });
    setBusy(false);
    if (err) setError(say(err)); else done();
  };
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-5">
      <p className="text-sm font-semibold tracking-[0.2em]">ASTRON</p>
      <h1 className="mt-3 text-2xl font-semibold">Choose your password</h1>
      <p className="mt-1 text-sm text-slate-500">আপনার পাসওয়ার্ড নির্বাচন করুন। Only you know it; staff never see it.</p>
      <form onSubmit={submit} className="card mt-6 space-y-4 p-5">
        <label className="block"><span className="label">New password / নতুন পাসওয়ার্ড</span>
          <input className="field mt-1" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} required /></label>
        <label className="block"><span className="label">Type it again / আবার লিখুন</span>
          <input className="field mt-1" type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} required /></label>
        {error && <p role="alert" className="rounded-lg bg-rose-wash px-3 py-2 text-sm text-rose-text">{error}</p>}
        <button className="btn-dark w-full" disabled={busy}>{busy ? 'Saving…' : 'Save and open my portal'}</button>
      </form>
    </main>
  );
}

export default function App() {
  const [session, setSession] = useState(undefined);
  const [me, setMe] = useState(null);       // staff row, or { student: id } for a student, or false
  const [recovery, setRecovery] = useState(() => /type=recovery|setpw=1/.test(window.location.href));
  const route = useRoute();
  const alerts = useAlerts(me);

  useEffect(() => {
    db.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = db.auth.onAuthStateChange((event, s) => { if (event === 'PASSWORD_RECOVERY') setRecovery(true); setSession(s); });
    return () => sub.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!session) { setMe(null); return; }
    (async () => {
      // A saved sign-in can be stale (login removed, keys changed): check it with the server, else sign in again.
      const { error: bad } = await db.auth.getUser();
      if (bad) { await db.auth.signOut({ scope: 'local' }); return; }
      const { data: staff } = await db.from('staff').select('id, full_name, role, agency_id, agency:agencies!staff_agency_id_fkey(name)').eq('user_id', session.user.id).maybeSingle();
      if (staff) return setMe(staff);
      const { data: st } = await db.from('students').select('id').eq('user_id', session.user.id).maybeSingle();
      setMe(st ? { student: st.id } : false);
    })();
  }, [session]);

  if (route === '/apply') return <Apply />; // the public consultation form needs no login
  if (session === undefined) return null;
  if (!session) return <Login />;
  if (recovery) return <SetPassword done={() => { setRecovery(false); window.history.replaceState(null, '', window.location.pathname + '#/'); }} />;
  if (me === null) return <p className="p-6 text-sm text-slate-500">Loading…</p>;
  if (me === false) return <main className="p-6 text-sm">This login has no ASTRON access. <button className="underline" onClick={() => db.auth.signOut()}>Sign out</button></main>;
  if (me.student) return <Portal studentId={me.student} />;

  const studentId = route.startsWith('/student/') ? route.slice('/student/'.length) : null;
  const tab = (href, label, Icon, active, badge) => (
    <a href={href} aria-current={active ? 'page' : undefined}
      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${active ? 'bg-ink text-paper' : 'text-slate-600 hover:bg-slate-100'}`}>
      <Icon size={16} aria-hidden="true" />{label}{badge}</a>
  );
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b print:hidden border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
          <a href="#/" className="mr-2 text-sm font-semibold tracking-[0.2em]">ASTRON</a>
          <span className="hidden text-sm text-slate-500 sm:inline">{me.agency?.name} · Master's · March 2027</span>
          <nav className="ml-auto flex flex-wrap items-center gap-1" aria-label="Main">
            {me.role !== 'accounts' && tab('#/', 'Home', HomeIcon, route === '/')}
            {['owner', 'consultant'].includes(me.role) && tab('#/requests', 'Requests', Inbox, route === '/requests', <Count n={alerts.requests} label={`${alerts.requests} new`} />)}
            {['owner', 'consultant'].includes(me.role) && tab('#/review', 'Review', FileCheck2, route === '/review', <Count n={alerts.review} label={`${alerts.review} to check`} />)}
            {['owner', 'consultant'].includes(me.role) && tab('#/students', 'Students', Users, route === '/students' || !!studentId)}
            {['owner', 'consultant'].includes(me.role) && tab('#/send', 'Send files', Send, route === '/send')}
            {['owner', 'consultant'].includes(me.role) && tab('#/calendar', 'Calendar', CalendarDays, route === '/calendar', <Count n={alerts.late} tone="bg-rose-text text-white" label={`${alerts.late} late or due today`} />)}
            {['owner', 'accounts'].includes(me.role) && tab('#/payments', 'Payments', Wallet, route === '/payments' || (me.role === 'accounts' && route === '/'))}
            {me.role === 'owner' && tab('#/activity', 'Activity', History, route === '/activity')}
            {me.role === 'owner' && tab('#/report', 'Report', ClipboardList, route === '/report')}
            {me.role === 'owner' && tab('#/staff', 'Staff', UserCog, route === '/staff')}
            {['owner', 'consultant'].includes(me.role) && <BellMenu me={me} feed={alerts.feed} />}
            <button className="btn-line ml-1 px-2.5" onClick={() => db.auth.signOut()} aria-label="Sign out" title={`Signed in as ${me.full_name} (${me.role})`}>
              <LogOut size={16} aria-hidden="true" /></button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 print:max-w-none print:p-0">
        {studentId ? <StudentFile id={studentId} me={me} />
          : route === '/students' ? <Students />
          : route === '/requests' ? <Requests me={me} />
          : route === '/review' && ['owner', 'consultant'].includes(me.role) ? <Review me={me} />
          : route === '/send' && ['owner', 'consultant'].includes(me.role) ? <SendBulk />
          : route === '/calendar' && ['owner', 'consultant'].includes(me.role) ? <Calendar me={me} />
          : route === '/payments' || me.role === 'accounts' ? <Payments me={me} />
          : route === '/activity' && me.role === 'owner' ? <Activity />
          : route === '/report' && me.role === 'owner' ? <Report />
          : route === '/staff' && me.role === 'owner' ? <Staff me={me} />
          : <Home me={me} />}
      </main>
    </div>
  );
}
