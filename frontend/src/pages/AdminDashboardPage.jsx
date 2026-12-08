import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService, unwrapRecord } from '../services/api.js';
import { AdminNotice, AdminPageHeader, AdminState, MetricCard } from '../components/AdminUI.jsx';

export function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [state, setState] = useState('loading');
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let live = true;
    adminService.dashboard().then((response) => {
      if (live) { setDashboard(unwrapRecord(response)); setState('ready'); }
    }).catch(() => { if (live) setState('error'); });
    return () => { live = false; };
  }, [refresh]);
  const metrics = dashboard?.summary || dashboard?.stats || dashboard || {};
  const activityValue = dashboard?.recentActivity || dashboard?.activity;
  const activity = Array.isArray(activityValue) ? activityValue : [];
  return <div className="admin-page">
    <AdminPageHeader eyebrow="Overview" title="Admin dashboard" description="A current view of scholarship publishing and review activity." action={<Link className="button button--navy" to="/admin/scholarships/new">＋ Add scholarship</Link>} />
    <AdminState state={state} onRetry={() => setRefresh((n) => n + 1)} />
    {state === 'error' && <AdminNotice kind="error" notice="We couldn’t load the admin overview just now. Please try again." />}
    {state === 'ready' && <>
      <div className="admin-metric-grid"><MetricCard label="Total users" value={metrics.totalUsers ?? metrics.users} note="Registered accounts" icon="♙" /><MetricCard label="Published scholarships" value={metrics.publishedScholarships ?? metrics.published} note="Public listings" icon="▤" /><MetricCard label="Pending reviews" value={metrics.pendingReviews ?? metrics.pendingVerification} note="Waiting in the queue" icon="◷" /><MetricCard label="Expired opportunities" value={metrics.expiredScholarships ?? metrics.expired} note="Need a status review" icon="!" /></div>
      <div className="admin-overview-grid"><section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">Recent changes</span><h2>Activity</h2></div><Link to="/admin/verification">Open verification queue →</Link></div>{activity.length ? <div className="admin-activity-list">{activity.slice(0, 6).map((entry, index) => <article key={entry.id || index}><span className="admin-activity-mark" aria-hidden="true">↗</span><div><h3>{entry.action || entry.title || 'Record updated'}</h3><p>{entry.description || entry.targetName || 'Activity details unavailable'}</p></div><time>{entry.createdAt ? new Date(entry.createdAt).toLocaleDateString() : ''}</time></article>)}</div> : <div className="admin-empty-inline">No recent activity has been reported.</div>}</section>
      <section className="admin-panel admin-quick-panel"><span className="eyebrow">Shortcuts</span><h2>Keep content moving</h2><p>Review incoming opportunities, publish verified records, and update details that need attention.</p><Link to="/admin/verification" className="admin-quick-link"><span>Review submissions</span><span aria-hidden="true">→</span></Link><Link to="/admin/scholarships" className="admin-quick-link"><span>Manage scholarships</span><span aria-hidden="true">→</span></Link></section></div>
    </>}
  </div>;
}
