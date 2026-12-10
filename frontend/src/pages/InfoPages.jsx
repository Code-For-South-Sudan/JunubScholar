import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { authService } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const FIELD_MESSAGES = {
  name: 'Enter your full name (2 to 120 characters).',
  email: 'Enter a valid email address.',
  password: 'Your password must be between 12 and 128 characters.',
  termsAccepted: 'Please accept the Terms & Conditions and Privacy Policy.',
};

function friendlyError(requestError) {
  const field = requestError.details?.[0]?.field;
  return FIELD_MESSAGES[field] || requestError.message || 'We could not complete your request right now. Please try again.';
}

export function AboutPage() {
  return <section className="info-page"><div className="wrap info-wrap"><span className="eyebrow">About JunubScholar</span><h1>Education opens doors.<br /><em>Opportunity should be easier to find.</em></h1><p className="info-lead">JunubScholar helps students discover credible scholarship and education opportunities, understand the requirements, and organise their next steps.</p><div className="info-band"><span className="eyebrow">Our commitment</span><h2>Clear information.<br />A wider horizon.</h2><p>We are building a student-centred platform with South Sudanese learners in mind and a global view of education. Opportunity details should be clear, sources should be traceable, and students should be able to explore without first creating an account.</p></div><p className="info-small">JunubScholar is a project by Code for South Sudan.</p><Link className="button button--navy" to="/scholarships">Explore scholarships <span aria-hidden="true">→</span></Link></div></section>;
}

export function ContactPage() {
  return <section className="info-page"><div className="wrap info-wrap"><span className="eyebrow">Contact</span><h1>We’d like to<br /><em>hear from you.</em></h1><p className="info-lead">For questions about JunubScholar, scholarship listings, or partnership opportunities, email the Code for South Sudan team.</p><div className="contact-note"><span className="note-icon" aria-hidden="true">✉</span><div><span className="footer-contact-label">Email</span><h2><a href="mailto:code4ssd@gmail.com">code4ssd@gmail.com</a></h2><p>Contact us about JunubScholar, scholarship listings, or partnerships.</p></div></div></div></section>;
}

export function AuthPage({ mode }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, loading: authLoading, signIn } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [registered, setRegistered] = useState(false);
  const registering = mode === 'register';
  useEffect(() => {
    if (!authLoading && user) navigate(String(user.role).toLowerCase() === 'admin' ? '/admin' : '/dashboard', { replace: true });
  }, [authLoading, user, navigate]);
  const requestedPath = searchParams.get('returnTo') || '';
  const returnTo = requestedPath.startsWith('/') && !requestedPath.startsWith('//') ? requestedPath : '/dashboard';
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(form.entries());
    if (registering) body.termsAccepted = form.has('terms');
    if (registering && body.password !== body.confirmPassword) {
      setError('Your passwords do not match. Please check them and try again.');
      setBusy(false);
      return;
    }
    delete body.confirmPassword;
    delete body.terms;
    try {
      if (registering) {
        await authService.register(body);
        try {
          await signIn({ email: body.email, password: body.password });
          navigate(returnTo, { replace: true });
        } catch (signInError) {
          if (signInError.status === 401) {
            setRegistered(true);
            return;
          }
          throw signInError;
        }
        return;
      }
      await signIn(body);
      navigate(returnTo, { replace: true });
    } catch (requestError) {
      if (!registering && requestError.code === 'SESSION_CONFIRMATION_FAILED') setError(requestError.message);
      else if (!registering && requestError.status === 401) setError('Email or password is incorrect. Please try again or reset your password.');
      else setError(friendlyError(requestError));
    } finally {
      setBusy(false);
    }
  }
  return <section className="auth-page"><div className="auth-card"><Link className="back-link" to="/">← Back to JunubScholar</Link><span className="eyebrow">Student account</span>{registered ? <><h1>Almost there</h1><p>We couldn’t sign you in automatically. If this is a new account, try logging in. If you already had an account with this email, use your existing password or reset it.</p><Link className="button button--navy auth-submit" to="/login">Continue to log in</Link></> : <><h1>{registering ? 'Create your account' : 'Welcome back'}</h1><p>{registering ? 'Create an account to save scholarships and organise your application journey.' : 'Log in to continue with your saved opportunities and applications.'}</p><form onSubmit={submit}>{registering && <label>Full name<input autoComplete="name" name="name" minLength={2} maxLength={120} required /></label>}<label>Email address<input autoComplete="email" name="email" type="email" maxLength={254} required /></label><label>Password<input autoComplete={registering ? 'new-password' : 'current-password'} name="password" type="password" minLength={registering ? 12 : 1} maxLength={128} required />{registering && <span className="field-help">Use at least 12 characters. A memorable passphrase works well.</span>}</label>{!registering && <Link className="auth-forgot" to="/forgot-password">Forgot your password?</Link>}{registering && <><label>Confirm password<input autoComplete="new-password" name="confirmPassword" type="password" minLength={12} maxLength={128} required /></label><label className="terms-check"><input type="checkbox" name="terms" required /> <span>I agree to the <Link to="/terms">Terms &amp; Conditions</Link> and <Link to="/privacy">Privacy Policy</Link>.</span></label></>}{error && <p className="form-error" role="alert">{error}</p>}<button className="button button--navy auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : registering ? 'Create account' : 'Log in'}</button></form><p className="auth-switch">{registering ? 'Already have an account?' : 'New to JunubScholar?'} <Link to={registering ? '/login' : '/register'}>{registering ? 'Log in' : 'Create an account'}</Link></p></>}</div></section>;
}

export function PasswordRecoveryPage({ reset = false }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const token = searchParams.get('token');
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(event.currentTarget);
    try {
      if (reset) {
        if (form.get('password') !== form.get('confirmPassword')) throw new Error('Your passwords do not match.');
        await authService.resetPassword(token, form.get('password'));
        navigate('/login', { replace: true });
      } else {
        await authService.requestPasswordReset(form.get('email'));
        setSent(true);
      }
    } catch (requestError) {
      setError(reset ? requestError.message || 'This reset link could not be used. Request a new link and try again.' : 'We could not submit your request right now. Please try again later.');
    } finally {
      setBusy(false);
    }
  }
  return <section className="auth-page"><div className="auth-card"><Link className="back-link" to="/login">← Back to log in</Link><span className="eyebrow">Account recovery</span><h1>{reset ? 'Choose a new password' : 'Reset your password'}</h1>{sent ? <div className="contact-note"><span className="note-icon" aria-hidden="true">✓</span><div><h2>Check your inbox</h2><p>If an account matches that email, you’ll receive password reset instructions.</p></div></div> : <><p>{reset ? 'Choose a new password for your JunubScholar account. Use at least 12 characters.' : 'Enter your email and we’ll send password reset instructions if an account matches.'}</p>{reset && !token ? <div className="form-error" role="alert">This reset link is incomplete. Request a new one from the log in page.</div> : <form onSubmit={submit}>{reset ? <><label>New password<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label><label>Confirm new password<input name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label></> : <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>}{error && <p className="form-error" role="alert">{error}</p>}<button className="button button--navy auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : reset ? 'Update password' : 'Send reset instructions'}</button></form>}</>}</div></section>;
}

export function NotFoundPage() {
  return <section className="directory-empty not-found"><span className="eyebrow">404 · Page not found</span><h1>Let’s find another way.</h1><p>This page may have moved, or it may not be available yet.</p><Link className="button button--navy" to="/">Back to home</Link></section>;
}

