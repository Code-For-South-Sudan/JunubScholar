import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Brand } from './Brand.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  ['Home', '/'],
  ['Scholarships', '/scholarships'],
  ['About', '/about'],
  ['Contact', '/contact'],
];

export function SiteLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, loading, signOut } = useAuth();
  const admin = String(user?.role || '').toLowerCase() === 'admin';
  const home = admin ? '/admin' : '/dashboard';
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="header-inner wrap">
          <Brand />
          <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="main-nav" onClick={() => setMenuOpen(!menuOpen)}>
            <span className="sr-only">{menuOpen ? 'Close' : 'Open'} navigation menu</span>
            <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
          </button>
          <nav id="main-nav" className={`main-nav${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
            {links.map(([label, to]) => <NavLink key={to} to={to} onClick={() => setMenuOpen(false)}>{label}</NavLink>)}
            <span className="nav-actions">
              {!loading && !user && <><Link className="button button--quiet" to="/login" onClick={() => setMenuOpen(false)}>Log in</Link><Link className="button button--small" to="/register" onClick={() => setMenuOpen(false)}>Sign up</Link></>}
              {!loading && user && <><Link className="button button--quiet" to={home} onClick={() => setMenuOpen(false)}>{admin ? 'Admin dashboard' : 'My dashboard'}</Link><button className="button button--small" type="button" onClick={async () => { setMenuOpen(false); await signOut(); }}>{'Sign out'}</button></>}
            </span>
          </nav>
        </div>
      </header>
      <main id="main"><Outlet /></main>
      <footer className="site-footer">
        <div className="wrap footer-main">
          <div className="footer-brand"><Brand compact /><p>Your Gateway to Global Education</p></div>
          <div className="footer-links"><span className="eyebrow">Explore</span><Link to="/scholarships">Scholarships</Link><Link to="/about">About JunubScholar</Link><Link to="/contact">Contact</Link><Link to="/terms">Terms &amp; Conditions</Link><Link to="/privacy">Privacy Policy</Link></div>
          <div className="footer-connect"><span className="eyebrow">Get in touch</span><span className="footer-contact-label">Email</span><a className="footer-email" href="mailto:code4ssd@gmail.com">code4ssd@gmail.com</a><span className="footer-contact-label footer-social-label">Follow Code for South Sudan</span><nav className="footer-socials" aria-label="Code for South Sudan social media">
            <a href="https://www.facebook.com/profile.php?id=61594143367440" target="_blank" rel="noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4Z" /></svg>Facebook <span aria-hidden="true">↗</span></a>
            <a href="https://youtube.com/@codeforsouthsudan?si=HIFzUR3HPYmGPfKL" target="_blank" rel="noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" /></svg>YouTube <span aria-hidden="true">↗</span></a>
            <a href="https://www.linkedin.com/code-for-south-sudan" target="_blank" rel="noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 8.3a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM3.5 9.8h3.4v10.7H3.5zM9 9.8h3.3v1.5h.1a3.6 3.6 0 0 1 3.2-1.8c3.4 0 4 2.2 4 5v6h-3.4v-5.3c0-1.3 0-2.9-1.8-2.9s-2 1.4-2 2.8v5.4H9z" /></svg>LinkedIn <span aria-hidden="true">↗</span></a>
            <a href="https://github.com/Code-For-South-Sudan" target="_blank" rel="noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .9a11.1 11.1 0 0 0-3.5 21.6c.6.1.8-.3.8-.6v-2.1c-3.1.7-3.8-1.3-3.8-1.3-.5-1.2-1.2-1.5-1.2-1.5-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 .1.6 2 3.5 1.5.1-.7.4-1.2.7-1.5-2.5-.3-5.1-1.2-5.1-5.5 0-1.2.4-2.2 1.1-3-.1-.3-.5-1.4.1-3 0 0 .9-.3 3.1 1.1a10.8 10.8 0 0 1 5.6 0c2.1-1.4 3.1-1.1 3.1-1.1.6 1.6.2 2.7.1 3 .7.8 1.1 1.8 1.1 3.1 0 4.3-2.6 5.2-5.1 5.5.4.3.7 1 .7 2v3c0 .3.2.7.8.6A11.1 11.1 0 0 0 12 .9Z" /></svg>GitHub <span aria-hidden="true">↗</span></a>
          </nav></div>
          <div className="footer-partner"><span className="eyebrow">A project by</span><img src="/assets/c4ss-logo.png" alt="Code for South Sudan (C4SS)" /><span className="footer-partner-name">Code for South Sudan</span></div>
        </div>
        <div className="footer-bottom"><div className="wrap"><span>Copyright © {new Date().getFullYear()} JunubScholar. All rights reserved.</span><span>Opportunities for students, wherever they are.</span></div></div>
      </footer>
    </>
  );
}

