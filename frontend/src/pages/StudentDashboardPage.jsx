import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { studentService } from '../services/api.js';
import { OpportunityCard } from '../components/OpportunityCard.jsx';

const summaryCards = [
  ['savedCount', 'Saved scholarships', '/saved', '♡'],
  ['trackedCount', 'Tracked applications', '/applications', '↗'],
  ['submittedCount', 'Applications submitted', '/applications', '✓'],
  ['upcomingDeadlineCount', 'Upcoming deadlines', '/applications', '◷'],
];

const listOf = (value) => Array.isArray(value) ? value : [];

export function StudentDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [state, setState] = useState('loading');
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let live = true;
    studentService.dashboard().then((response) => {
      if (live) { setDashboard(response?.data || response || {}); setState('ready'); }
    }).catch((error) => {
      if (live) setState(error.status === 401 ? 'unauthenticated' : 'error');
    });
    return () => { live = false; };
  }, [refresh]);

  if (state === 'loading') return <section className="student-dashboard"><div className="wrap dashboard-loading" role="status">Loading your dashboard…</div></section>;
  if (state === 'unauthenticated') return <section className="student-dashboard"><div className="wrap dashboard-connection"><span className="eyebrow">Student workspace</span><h1>Log in to see your dashboard</h1><p>Your saved scholarships, applications, and recommendations will appear here when you sign in.</p><Link className="button button--navy" to="/login?returnTo=%2Fdashboard">Log in</Link></div></section>;
  if (state === 'error') return <section className="student-dashboard"><div className="wrap dashboard-connection"><span className="eyebrow">Student workspace</span><h1>Your dashboard is temporarily unavailable</h1><p>Please try again in a moment. Your saved opportunities and application updates will be here when you return.</p><button className="button button--navy" onClick={() => setRefresh((n) => n + 1)}>Try again</button></div></section>;

  const student = dashboard.student || dashboard.user || {};
  const summary = dashboard.summary || dashboard.stats || {};
  const deadlines = listOf(dashboard.upcomingDeadlines || dashboard.deadlines);
  const recommendations = listOf(dashboard.recommendations);
  const activity = listOf(dashboard.recentActivity || dashboard.activity);
  const firstName = (student.name || student.fullName || 'there').trim().split(/\s+/)[0];
  const noActivity = !deadlines.length && !recommendations.length && !activity.length;
  return <section className="student-dashboard"><div className="wrap">
    <nav className="student-workspace-nav" aria-label="Student workspace">{[['Dashboard', '/dashboard'], ['Saved', '/saved'], ['Applications', '/applications'], ['Recommendations', '/recommendations'], ['Profile', '/profile']].map(([label, to]) => <NavLink key={to} to={to}>{label}</NavLink>)}</nav>
    <div className="student-welcome"><div><span className="eyebrow">Student workspace</span><h1>Welcome, {firstName}.</h1><p>Keep your scholarship journey moving, one step at a time.</p></div><Link className="button button--navy" to="/scholarships">Explore scholarships <span aria-hidden="true">→</span></Link></div>
    <div className="student-stat-grid">{summaryCards.map(([key, label, href, icon]) => <Link className="student-stat" to={href} key={key}><span className="student-stat-icon" aria-hidden="true">{icon}</span><span className="student-stat-number">{summary[key] ?? '—'}</span><span className="student-stat-label">{label}</span><span className="student-stat-arrow" aria-hidden="true">↗</span></Link>)}</div>
    <div className="student-dashboard-grid"><div className="student-main-column">
      <section className="student-panel"><div className="panel-heading"><div><span className="eyebrow">Keep an eye on</span><h2>Upcoming deadlines</h2></div><Link to="/applications">View applications →</Link></div>{deadlines.length ? <div className="deadline-list">{deadlines.slice(0, 4).map((entry, index) => <article className="deadline-row" key={entry.id || entry.applicationId || index}><span className="deadline-date">{entry.deadline ? new Date(entry.deadline).toLocaleDateString() : 'Date not listed'}</span><div><h3>{entry.title || entry.scholarship?.title || 'Scholarship opportunity'}</h3><p>{entry.status || 'Status not set'}</p></div><Link to={entry.slug ? `/scholarships/${entry.slug}` : '/applications'} aria-label={`View ${entry.title || 'application'}`}>→</Link></article>)}</div> : <div className="student-empty"><p>No upcoming deadlines to show.</p><Link to="/scholarships">Find an opportunity →</Link></div>}</section>
      <section className="student-panel"><div className="panel-heading"><div><span className="eyebrow">Picked for your interests</span><h2>Recommended for you</h2></div><Link to="/recommendations">See all →</Link></div>{recommendations.length ? <div className="opportunity-grid">{recommendations.slice(0, 2).map((entry) => <OpportunityCard item={entry.scholarship || entry} key={entry.id || entry.slug} />)}</div> : <div className="student-empty"><p>Complete your profile preferences to help surface relevant opportunities.</p><Link to="/profile">Update profile →</Link></div>}</section>
    </div><aside className="student-side-column"><section className="student-panel profile-prompt"><span className="eyebrow">Your profile</span><h2>Help us tailor your search.</h2><p>Add your study level, interests, and preferred destinations to support more relevant recommendations.</p><Link className="button button--outline-navy" to="/profile">Update profile <span aria-hidden="true">→</span></Link></section><section className="student-panel"><div className="panel-heading"><div><span className="eyebrow">Your journey</span><h2>Recent activity</h2></div></div>{activity.length ? <ul className="activity-list">{activity.slice(0, 5).map((entry, index) => <li key={entry.id || index}><span className="activity-dot" /><div><p>{entry.description || entry.message || 'Activity updated'}</p><time>{entry.createdAt ? new Date(entry.createdAt).toLocaleDateString() : ''}</time></div></li>)}</ul> : <div className="student-empty student-empty--small"><p>Your saved scholarships and application updates will appear here.</p></div>}</section></aside></div>
    {noActivity && <p className="dashboard-note">Your dashboard updates as you save opportunities and track applications. <Link to="/scholarships">Start exploring</Link>.</p>}
  </div></section>;
}
