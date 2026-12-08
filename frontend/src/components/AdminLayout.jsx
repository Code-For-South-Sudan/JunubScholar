import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function hasAdminRole(response) {
  const account = response?.user || response?.data?.user || response?.data || response;
  const roles = [account?.role, ...(Array.isArray(account?.roles) ? account.roles : [])]
    .filter(Boolean)
    .map((role) => String(role).toLowerCase());
  return roles.some((role) => role === 'admin' || role === 'administrator');
}

export function AdminGate() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  useEffect(() => {
    if (!loading && !hasAdminRole({ user })) navigate('/admin/login', { replace: true });
  }, [loading, user, navigate]);
  return loading ? <div className="admin-gate" role="status">Checking administrator access…</div> : hasAdminRole({ user }) ? <Outlet /> : <div className="admin-gate" role="status">Taking you to administrator sign in…</div>;
}

const adminLinks = [
  ['Overview', '/admin', '⌂'],
  ['Scholarships', '/admin/scholarships', '▤'],
  ['Verification queue', '/admin/verification', '✓'],
];

export function AdminLayout() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { signOut } = useAuth();
  return <div className="admin-app">
    <aside className={`admin-sidebar${open ? ' admin-sidebar--open' : ''}`}>
      <Link to="/admin" className="admin-brand"><img src="/assets/junubscholar-wordmark.png" alt="JunubScholar" /><span>ADMINISTRATION</span></Link>
      <nav className="admin-nav" aria-label="Administrator navigation">{adminLinks.map(([label, to, icon]) => <NavLink end={to === '/admin'} to={to} key={to} onClick={() => setOpen(false)}><span aria-hidden="true">{icon}</span>{label}</NavLink>)}</nav>
      <Link className="admin-add-link" to="/admin/scholarships/new" onClick={() => setOpen(false)}>＋ Add scholarship</Link>
      <div className="admin-sidebar-bottom"><span>JunubScholar 2.0</span><Link to="/">← Public website</Link></div>
    </aside>
    <div className="admin-main-shell">
      <header className="admin-topbar"><button className="admin-menu-button" type="button" aria-expanded={open} aria-label="Toggle admin navigation" onClick={() => setOpen(!open)}>☰</button><div><span className="admin-topbar-title">Content management</span><span className="admin-topbar-subtitle">Manage opportunities and verification</span></div><span className="admin-role-pill"><span /> Administrator</span><button className="button button--quiet admin-signout" type="button" onClick={async () => { await signOut(); navigate('/admin/login', { replace: true }); }}>Sign out</button></header>
      <main className="admin-main"><Outlet /></main>
    </div>
    {open && <button className="admin-backdrop" aria-label="Close admin navigation" onClick={() => setOpen(false)} />}
  </div>;
}
