import { StrictMode, useEffect, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, NavLink, Route, Routes, Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, ClipboardList, FileText, LayoutDashboard, Menu, Calculator, Settings, UserRound, X, LogOut } from 'lucide-react';
import { readSession, signIn, signOut, type Session } from './auth';
import './styles.css';

const navigation = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/applications', label: 'Applications', icon: ClipboardList },
  { to: '/financial-checker', label: 'Financial Checker', icon: Calculator },
  { to: '/documents', label: 'Documents', icon: FileText },
  { to: '/account', label: 'Account & settings', icon: Settings },
];

function ConnectionStatus() {
  const [status, setStatus] = useState<'checking' | 'connected' | 'offline'>('checking');
  useEffect(() => {
    const controller = new AbortController();
    async function check() {
      try {
        const response = await fetch('/api/health', { signal: controller.signal });
        const data = await response.json();
        setStatus(response.ok && data.status === 'ok' ? 'connected' : 'offline');
      } catch {
        if (!controller.signal.aborted) setStatus('offline');
      }
    }
    void check();
    return () => controller.abort();
  }, []);

  const labels = { checking: 'Checking connection', connected: 'API connected', offline: 'API unavailable' };
  return <span className={'connection ' + status} role="status"><span />{labels[status]}</span>;
}

function Overview() {
  return <>
    <div className="page-heading">
      <p className="eyebrow">Customer dashboard</p>
      <h1>Welcome to your portal</h1>
      <p>Manage your visa applications, supporting documents and services in one place.</p>
    </div>
    <section className="featured">
      <div>
        <p className="eyebrow">Available service</p>
        <h2>Financial Checker</h2>
        <p>Prepare for your visa application with an assessment of your financial evidence.</p>
        <Link className="button" to="/financial-checker">Explore Financial Checker <ArrowUpRight size={17} /></Link>
      </div>
      <div className="feature-icon"><Calculator size={64} strokeWidth={1.15} /></div>
    </section>
    <section className="summary">
      <Link to="/applications" className="card"><ClipboardList /><div><h3>Applications</h3><p>No applications yet</p></div><ArrowUpRight size={18} /></Link>
      <Link to="/documents" className="card"><FileText /><div><h3>Documents</h3><p>No documents yet</p></div><ArrowUpRight size={18} /></Link>
    </section>
  </>;
}

function Placeholder({ title, description, detail, icon: Icon }: {
  title: string; description: string; detail: string; icon: typeof Calculator;
}) {
  return <>
    <div className="page-heading"><h1>{title}</h1><p>{description}</p></div>
    <div className="empty"><Icon size={36} strokeWidth={1.4} /><h2>{detail}</h2><Link to="/" className="text-link">Return to overview</Link></div>
  </>;
}

function SignIn({ onSignIn }: { onSignIn: (session: Session) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const session = await signIn(email, password);
      onSignIn(session);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  }

  return <div className="sign-in-layout">
    <div className="sign-in-panel">
      <div className="brand"><img src="/emblem.jpg" alt="" /><span>Visa Advise Me<small>Customer portal</small></span></div>
      <h1>Sign in</h1>
      <p>Access your visa applications and supporting documents.</p>
      <form onSubmit={submit} className="sign-in-form">
        <label htmlFor="email">Email address</label>
        <input id="email" type="email" autoComplete="username" required value={email} onChange={event => setEmail(event.target.value)} />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} />
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" className="button" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <div className="sign-in-footer"><ConnectionStatus /><span>Local demo account</span></div>
    </div>
    <div className="sign-in-aside"><p className="eyebrow">Visa Advise Me</p><h2>Your visa journey, organised.</h2><p>One place for your applications, evidence and financial checks.</p></div>
  </div>;
}

function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [error, setError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const current = await readSession(controller.signal);
        if (!controller.signal.aborted) {
          setSession(current);
          setError('');
        }
      } catch (failure) {
        if (!controller.signal.aborted) {
          setSession(undefined);
          setError(failure instanceof Error ? failure.message : 'Unable to check your session.');
        }
      }
    }
    void refresh();
    window.addEventListener('focus', refresh);
    return () => {
      controller.abort();
      window.removeEventListener('focus', refresh);
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    const timeout = window.setTimeout(() => setSession(null), Math.max(0, session.expiresAt - Date.now()));
    return () => window.clearTimeout(timeout);
  }, [session]);

  async function handleSignOut() {
    setSigningOut(true);
    setError('');
    try {
      await signOut();
      setSession(null);
      setMenuOpen(false);
      navigate('/sign-in', { replace: true });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to sign out.');
    } finally {
      setSigningOut(false);
    }
  }

  if (session === undefined) {
    return <div className="auth-wait" role="status">{error ? <><p>{error}</p><button className="button" onClick={() => window.location.reload()}>Retry</button></> : 'Checking your session…'}</div>;
  }
  if (!session) {
    return location.pathname === '/sign-in'
      ? <SignIn onSignIn={setSession} />
      : <Navigate to="/sign-in" state={{ from: location.pathname + location.search }} replace />;
  }
  if (location.pathname === '/sign-in') return <Navigate to={location.state?.from ?? '/'} replace />;

  return <div className="layout">
    <aside className={menuOpen ? 'sidebar open' : 'sidebar'}>
      <Link to="/" className="brand" onClick={() => setMenuOpen(false)}><img src="/emblem.jpg" alt="" /><span>Visa Advise Me<small>Customer portal</small></span></Link>
      <nav aria-label="Main navigation">
        {navigation.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setMenuOpen(false)}><Icon size={19} />{label}</NavLink>)}
      </nav>
      <div className="sidebar-footer"><span>Local development</span><small>Prototype workspace</small></div>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <button className="menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
        <span className="top-title">Customer portal</span>
        <div className="top-status"><ConnectionStatus /><span className="avatar" aria-label={session.user.name}><UserRound size={19} /></span><button type="button" className="sign-out" onClick={handleSignOut} disabled={signingOut}><LogOut size={17} />{signingOut ? "Signing out…" : "Sign out"}</button></div>
      </header>
      <main>
        {error && <p className="form-error" role="alert">{error}</p>}
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/applications" element={<Placeholder title="Applications" description="Manage your visa applications." detail="No applications yet" icon={ClipboardList} />} />
          <Route path="/financial-checker" element={<Placeholder title="Financial Checker" description="Review financial evidence for your visa application." detail="Financial Checker is in development" icon={Calculator} />} />
          <Route path="/documents" element={<Placeholder title="Documents" description="Manage supporting evidence for your applications." detail="No documents yet" icon={FileText} />} />
          <Route path="/account" element={<><div className="page-heading"><h1>Account &amp; settings</h1><p>Manage your account details and preferences.</p></div><section className="account-card"><UserRound size={28} /><div><h2>{session.user.name}</h2><p>{session.user.email}</p></div></section></>} />
          <Route path="*" element={<Placeholder title="Page not found" description="This page is unavailable." detail="Return to your dashboard" icon={LayoutDashboard} />} />
        </Routes>
      </main>
    </div>
  </div>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>);
