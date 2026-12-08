import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { studentService } from '../services/api.js';
import { OpportunityCard } from '../components/OpportunityCard.jsx';

const statuses = ['Interested', 'Preparing', 'Applied', 'Under review', 'Successful', 'Unsuccessful'];
const textAreaValue = (value) => Array.isArray(value) ? value.join('\n') : value || '';

function StudentLoadState({ state, retry }) {
  if (state === 'loading') return <p className="student-page-state" role="status">Loading your information…</p>;
  if (state === 'unauthenticated') return <div className="student-page-state"><h2>Sign in to continue</h2><p>Your personal scholarship information is available after you sign in.</p><Link className="button button--navy" to="/login">Log in</Link></div>;
  if (state === 'error') return <div className="student-page-state"><h2>We couldn’t load this page</h2><p>Please try again in a moment.</p><button className="button button--navy" onClick={retry}>Try again</button></div>;
  return null;
}

function StudentPage({ title, description, children }) {
  return <section className="student-dashboard"><div className="wrap"><nav className="student-workspace-nav" aria-label="Student workspace">{[['Dashboard', '/dashboard'], ['Saved', '/saved'], ['Applications', '/applications'], ['Recommendations', '/recommendations'], ['Profile', '/profile']].map(([label, to]) => <Link key={to} to={to}>{label}</Link>)}</nav><header className="student-page-heading"><span className="eyebrow">Student workspace</span><h1>{title}</h1><p>{description}</p></header>{children}</div></section>;
}

export function SavedPage() {
  const [items, setItems] = useState([]);
  const [state, setState] = useState('loading');
  const [refresh, setRefresh] = useState(0);
  const [message, setMessage] = useState('');
  useEffect(() => {
    let live = true;
    studentService.saved().then((data) => { if (live) { setItems(data); setState('ready'); } }).catch((error) => { if (live) setState(error.status === 401 ? 'unauthenticated' : 'error'); });
    return () => { live = false; };
  }, [refresh]);
  async function remove(id) {
    setMessage('');
    try { await studentService.removeSaved(id); setItems((current) => current.filter((entry) => entry.scholarship?.id !== id)); }
    catch { setMessage('We couldn’t remove this saved scholarship. Please try again.'); }
  }
  return <StudentPage title="Saved scholarships" description="Keep the opportunities you want to review close at hand."><StudentLoadState state={state} retry={() => setRefresh((n) => n + 1)} />{message && <p className="form-error" role="alert">{message}</p>}{state === 'ready' && (items.length ? <div className="opportunity-grid">{items.map(({ scholarship, expired }) => <article className="student-saved-card" key={scholarship.id}><OpportunityCard item={scholarship} />{expired && <p className="student-expired-note">This opportunity’s recorded deadline has passed.</p>}<button className="button button--quiet" type="button" onClick={() => remove(scholarship.id)}>Remove from saved</button></article>)}</div> : <div className="student-page-state"><h2>No saved scholarships yet</h2><p>Save an opportunity to find it here later.</p><Link className="button button--navy" to="/scholarships">Explore scholarships</Link></div>)}</StudentPage>;
}

export function ApplicationsPage() {
  const [items, setItems] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [state, setState] = useState('loading');
  const [refresh, setRefresh] = useState(0);
  const [message, setMessage] = useState('');
  useEffect(() => {
    let live = true;
    studentService.applications().then((data) => { if (live) { setItems(data); setState('ready'); } }).catch((error) => { if (live) setState(error.status === 401 ? 'unauthenticated' : 'error'); });
    return () => { live = false; };
  }, [refresh]);
  function draftFor(item) { return drafts[item.id] || { status: item.status, notes: item.notes || '', submittedAt: item.submittedAt ? String(item.submittedAt).slice(0, 10) : '' }; }
  function change(item, key, value) { setDrafts((current) => ({ ...current, [item.id]: { ...draftFor(item), [key]: value } })); }
  async function save(event, item) {
    event.preventDefault(); setMessage('');
    try {
      const updated = await studentService.updateApplication(item.id, draftFor(item));
      const record = updated?.application || updated;
      setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, ...record } : entry));
      setDrafts((current) => { const next = { ...current }; delete next[item.id]; return next; });
      setMessage('Application progress saved.');
    } catch (error) { setMessage(error.message || 'We couldn’t save this update. Please try again.'); }
  }
  async function remove(id) {
    setMessage('');
    try { await studentService.removeApplication(id); setItems((current) => current.filter((entry) => entry.id !== id)); }
    catch { setMessage('We couldn’t remove this application record. Please try again.'); }
  }
  return <StudentPage title="My applications" description="Track your progress and keep notes for each opportunity."><StudentLoadState state={state} retry={() => setRefresh((n) => n + 1)} />{message && <p className="action-notice" role="status">{message}</p>}{state === 'ready' && (items.length ? <div className="student-record-list">{items.map((item) => <form className="student-record-card" key={item.id} onSubmit={(event) => save(event, item)}><div><span className="eyebrow">{item.status}</span><h2>{item.title || item.scholarship?.title || 'Scholarship opportunity'}</h2>{item.deadline && <p>Deadline: {new Date(item.deadline).toLocaleDateString()}</p>}</div><label>Progress<select value={draftFor(item).status} onChange={(event) => change(item, 'status', event.target.value)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label><label>Notes<textarea rows={3} maxLength={5000} value={draftFor(item).notes} onChange={(event) => change(item, 'notes', event.target.value)} /></label><label>Submitted date<input type="date" value={draftFor(item).submittedAt} onChange={(event) => change(item, 'submittedAt', event.target.value)} /></label><div className="student-record-actions"><Link className="button button--quiet" to={item.slug ? `/scholarships/${item.slug}` : '/scholarships'}>View opportunity</Link><button className="button button--quiet" type="button" onClick={() => remove(item.id)}>Remove</button><button className="button button--navy" type="submit">Save progress</button></div></form>)}</div> : <div className="student-page-state"><h2>No applications being tracked</h2><p>Choose an opportunity and select “Track application” to add it here.</p><Link className="button button--navy" to="/scholarships">Explore scholarships</Link></div>)}</StudentPage>;
}

export function RecommendationsPage() {
  const [items, setItems] = useState([]);
  const [state, setState] = useState('loading');
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let live = true;
    studentService.recommendations().then((data) => { if (live) { setItems(data); setState('ready'); } }).catch((error) => { if (live) setState(error.status === 401 ? 'unauthenticated' : 'error'); });
    return () => { live = false; };
  }, [refresh]);
  return <StudentPage title="Recommended for you" description="Explore current opportunities that align with your profile and preferences."><StudentLoadState state={state} retry={() => setRefresh((n) => n + 1)} />{state === 'ready' && (items.length ? <div className="opportunity-grid">{items.map((item) => <div key={item.id || item.slug}><OpportunityCard item={item} />{item.matchReasons?.length > 0 && <p className="recommendation-reasons">Why it may fit: {item.matchReasons.join(' · ')}</p>}</div>)}</div> : <div className="student-page-state"><h2>Let’s tailor your recommendations</h2><p>Add your study level, interests, and preferred destinations to help us find relevant opportunities.</p><Link className="button button--navy" to="/profile">Update your profile</Link></div>)}</StudentPage>;
}

const profileFields = [
  ['nationality', 'Nationality'], ['countryOfResidence', 'Country of residence'], ['educationLevel', 'Current education level'],
  ['fieldsOfInterest', 'Fields of interest (one per line)', 'list'], ['preferredDestinations', 'Preferred destinations (one per line)', 'list'],
  ['fundingPreferences', 'Funding preferences (one per line)', 'list'], ['academicQualifications', 'Academic qualifications'],
  ['expectedGraduationYear', 'Expected graduation year', 'number'], ['academicResults', 'Academic results'], ['studyMode', 'Preferred study mode'],
];

export function ProfilePage() {
  const [profile, setProfile] = useState({});
  const [state, setState] = useState('loading');
  const [refresh, setRefresh] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    studentService.profile().then((data) => { if (live) { setProfile(data || {}); setState('ready'); } }).catch((requestError) => { if (live) setState(requestError.status === 401 ? 'unauthenticated' : 'error'); });
    return () => { live = false; };
  }, [refresh]);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setMessage(''); setError('');
    const payload = { ...profile };
    for (const key of ['fieldsOfInterest', 'preferredDestinations', 'fundingPreferences']) payload[key] = textAreaValue(payload[key]).split('\n').map((item) => item.trim()).filter(Boolean);
    if (payload.expectedGraduationYear === '') payload.expectedGraduationYear = null;
    else if (payload.expectedGraduationYear) payload.expectedGraduationYear = Number(payload.expectedGraduationYear);
    try { const result = await studentService.updateProfile(payload); setProfile(result?.profile || payload); setMessage('Your profile has been updated.'); }
    catch (requestError) { setError(requestError.message || 'We couldn’t update your profile. Please try again.'); }
    finally { setBusy(false); }
  }
  return <StudentPage title="Student profile" description="Your profile helps us surface useful opportunities and recommendations."><StudentLoadState state={state} retry={() => setRefresh((n) => n + 1)} />{state === 'ready' && <form className="student-profile-form" onSubmit={submit}>{profileFields.map(([key, label, type]) => <label key={key}>{label}{type === 'list' || key === 'academicQualifications' || key === 'academicResults' ? <textarea rows={type === 'list' ? 3 : 4} value={textAreaValue(profile[key])} onChange={(event) => setProfile((current) => ({ ...current, [key]: event.target.value }))} /> : <input type={type || 'text'} min={type === 'number' ? 1900 : undefined} max={type === 'number' ? 2200 : undefined} value={profile[key] ?? ''} onChange={(event) => setProfile((current) => ({ ...current, [key]: event.target.value }))} />}</label>)}{error && <p className="form-error" role="alert">{error}</p>}{message && <p className="action-notice" role="status">{message}</p>}<button className="button button--navy" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button></form>}</StudentPage>;
}
