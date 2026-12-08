import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../services/api.js';
import { AdminNotice, AdminPageHeader, AdminState } from '../components/AdminUI.jsx';

const recordId = (item) => item.id || item._id || item.slug;
const recordStatus = (item) => String(item.status || 'draft').toLowerCase();

export function AdminScholarshipsPage() {
  const [records, setRecords] = useState([]);
  const [state, setState] = useState('loading');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [notice, setNotice] = useState('');
  const [noticeKind, setNoticeKind] = useState('success');
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let live = true;
    setState('loading');
    adminService.scholarships({ q: query, status: statusFilter }).then((items) => {
      if (live) { setRecords(items); setState('ready'); }
    }).catch(() => { if (live) setState('error'); });
    return () => { live = false; };
  }, [query, statusFilter, refresh]);

  async function perform(action, item) {
    const id = recordId(item);
    if (!id) return;
    const names = { publish: 'publish this scholarship', unpublish: 'unpublish this scholarship', archive: 'archive this scholarship' };
    if (!window.confirm(`Are you sure you want to ${names[action]}?`)) return;
    setNotice('');
    try {
      await adminService[`${action}Scholarship`](id);
      setNotice(`Scholarship ${action === 'archive' ? 'archived' : `${action}ed`} successfully.`);
      setNoticeKind('success');
      setRefresh((n) => n + 1);
    } catch (error) {
      setNotice(error.message || `Could not ${action} this scholarship.`);
      setNoticeKind('error');
    }
  }

  return <div className="admin-page">
    <AdminPageHeader eyebrow="Content management" title="Scholarships" description="Search, review, and manage scholarship records." action={<Link className="button button--navy" to="/admin/scholarships/new">＋ Add scholarship</Link>} />
    <AdminNotice notice={notice} kind={noticeKind} />
    <div className="admin-filters"><label className="admin-search"><span aria-hidden="true">⌕</span><span className="sr-only">Search scholarships</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, provider, or destination" /></label><label className="admin-filter-select"><span className="sr-only">Filter by status</span><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="">All statuses</option><option value="draft">Draft</option><option value="submitted">Submitted</option><option value="under_review">Under review</option><option value="approved">Approved</option><option value="published">Published</option><option value="archived">Archived</option></select></label></div>
    <AdminState state={state} onRetry={() => setRefresh((n) => n + 1)} />
    {state === 'ready' && (records.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th scope="col">Scholarship</th><th scope="col">Destination</th><th scope="col">Deadline</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead><tbody>{records.map((item) => { const status = recordStatus(item); const id = recordId(item); return <tr key={id}><td><strong>{item.title || item.name || 'Untitled opportunity'}</strong><span>{item.provider || 'Provider not listed'}</span></td><td>{item.destination || item.destinationCountry || '—'}</td><td>{item.deadline ? new Date(item.deadline).toLocaleDateString() : '—'}</td><td><span className={`admin-status admin-status--${status.replace(/[^a-z0-9_-]/g, '')}`}>{status.replaceAll('_', ' ')}</span></td><td><div className="admin-row-actions"><Link to={`/admin/scholarships/${encodeURIComponent(id)}/edit`}>Edit</Link>{status === 'published' ? <button onClick={() => perform('unpublish', item)}>Unpublish</button> : <button disabled={status !== 'approved'} title={status !== 'approved' ? 'Only approved records can be published' : ''} onClick={() => perform('publish', item)}>Publish</button>}<button className="admin-danger-link" disabled={status === 'archived'} onClick={() => perform('archive', item)}>Archive</button></div></td></tr>; })}</tbody></table></div> : <div className="admin-empty"><span className="empty-star" aria-hidden="true">✳</span><h2>No scholarship records found</h2><p>Try another search or add a scholarship record to begin.</p><Link className="button button--navy" to="/admin/scholarships/new">Add scholarship</Link></div>)}
  </div>;
}
