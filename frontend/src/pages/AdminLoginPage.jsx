import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading, signIn } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!authLoading && String(user?.role || '').toLowerCase() === 'admin') navigate('/admin', { replace: true });
  }, [authLoading, user, navigate]);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      await signIn(values, true);
      navigate('/admin', { replace: true });
    } catch (requestError) {
      setError(requestError.code === 'SESSION_CONFIRMATION_FAILED'
        ? requestError.message
        : requestError.status === 401
        ? 'Email or password is incorrect, or this account does not have administrator access.'
        : requestError.message || 'We could not sign you in right now. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return <main className="admin-login-page"><div className="admin-login-card"><Link to="/" className="admin-login-brand"><img src="/assets/junubscholar-wordmark.png" alt="JunubScholar" /></Link><span className="eyebrow">Secure administrator access</span><h1>Admin sign in</h1><p>Sign in with an authorised administrator account to manage scholarship content.</p><form onSubmit={submit}><label>Email address<input name="email" type="email" autoComplete="username" maxLength={254} required /></label><label>Password<input name="password" type="password" autoComplete="current-password" maxLength={128} required /></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button--navy auth-submit" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in securely'}</button></form><Link className="back-link" to="/">← Return to JunubScholar</Link></div></main>;
}
