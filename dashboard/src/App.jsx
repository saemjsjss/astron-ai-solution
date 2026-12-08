import { useEffect, useState } from 'react';
import { LogOut, Home as HomeIcon, Users } from 'lucide-react';
import { db, say } from './lib.js';
import Home from './Home.jsx';
import Students from './Students.jsx';
import StudentFile from './StudentFile.jsx';

// Routes: #/ (home), #/students, #/student/<id>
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
      <h1 className="mt-3 text-2xl font-semibold">Sign in to the dashboard</h1>
      <p className="mt-1 text-sm text-slate-500">Staff only. Students use their own portal.</p>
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

export default function App() {
  const [session, setSession] = useState(undefined);
  const [me, setMe] = useState(null);
  const route = useRoute();

  useEffect(() => {
    db.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = db.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!session) { setMe(null); return; }
    db.from('staff').select('id, full_name, role, agency:agencies(name)').eq('user_id', session.user.id).maybeSingle().then(({ data }) => setMe(data));
  }, [session]);

  if (session === undefined) return null;
  if (!session) return <Login />;
  if (me === null) return <p className="p-6 text-sm text-slate-500">Loading…</p>;

  const studentId = route.startsWith('/student/') ? route.slice('/student/'.length) : null;
  const tab = (href, label, Icon, active) => (
    <a href={href} aria-current={active ? 'page' : undefined}
      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${active ? 'bg-ink text-paper' : 'text-slate-600 hover:bg-slate-100'}`}>
      <Icon size={16} aria-hidden="true" />{label}</a>
  );
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
          <a href="#/" className="mr-2 text-sm font-semibold tracking-[0.2em]">ASTRON</a>
          <span className="hidden text-sm text-slate-500 sm:inline">{me.agency?.name} · Master's · March 2027</span>
          <nav className="ml-auto flex items-center gap-1" aria-label="Main">
            {tab('#/', 'Home', HomeIcon, route === '/')}
            {tab('#/students', 'Students', Users, route === '/students' || !!studentId)}
            <button className="btn-line ml-1 px-2.5" onClick={() => db.auth.signOut()} aria-label="Sign out" title={`Signed in as ${me.full_name} (${me.role})`}>
              <LogOut size={16} aria-hidden="true" /></button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        {studentId ? <StudentFile id={studentId} me={me} /> : route === '/students' ? <Students /> : <Home me={me} />}
      </main>
    </div>
  );
}
