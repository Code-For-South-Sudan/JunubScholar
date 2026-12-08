import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../services/api.js';
import { AdminNotice, AdminPageHeader, AdminState } from '../components/AdminUI.jsx';

export function AdminVerificationPage() {
  const [items, setItems] = useState([]);
  const [state, setState] = useState('loading');
  const [refresh, setRefresh] = useState(0);
  const [activeReview, setActiveReview] = useState(null);
  const [notes, setNotes] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [noticeKind, setNoticeKind] = useState('success');
  useEffect(() => {
    let live = true;
    setState('loading');
    adminService.verificationQueue().then((records) => {
      if (live) { setItems(records); setState('ready'); }
    }).catch(() => { if (live) setState('error'); });
    return () => { live = false; };
  }, [refresh]);

  function beginReview(record, decision) {
    setActiveReview({ id: record.id || record._id, decision, title: record.title || record.scholarship?.title || 'this submission' });
    setNotes('');
    setEvidenceUrl(record.verificationEvidenceUrl || '');
    setNotice('');
  }

  async function submitReview(event) {
    event.preventDefault();
    if (!activeReview?.id || !notes.trim()) {
      setNotice('Add a review note before recording this decision.');
      setNoticeKind('error');
      return;
    }
    if (activeReview.decision === 'approve' && !/^https?:\/\//i.test(evidenceUrl.trim())) {
      setNotice('Add a valid evidence URL before approving this opportunity.');
      setNoticeKind('error');
      return;
    }
    setBusy(true);
    try {
      await adminService.reviewSubmission(activeReview.id, { decision: activeReview.decision, notes: notes.trim(), evidenceUrl: evidenceUrl.trim() });
      setNotice(`Decision recorded for ${activeReview.title}.`);
      setNoticeKind('success');
      setActiveReview(null);
      setRefresh((n) => n + 1);
    } catch (error) {
      setNotice(error.message || 'The review decision could not be saved. Please try again.');
      setNoticeKind('error');
    } finally {
      setBusy(false);
    }
  }

  return <div className="admin-page">
    <AdminPageHeader eyebrow="Review and verification" title="Verification queue" description="Check official sources and record an evidence-based decision for each submission." />
    <AdminNotice notice={notice} kind={noticeKind} />
    <AdminState state={state} onRetry={() => setRefresh((n) => n + 1)} />
    {state === 'ready' && (items.length ? <div className="verification-list">{items.map((entry, index) => {
      const record = entry.scholarship || entry;
      const id = entry.id || entry._id || record.id || record._id || index;
      const sourceUrl = record.officialUrl || record.sourceUrl;
      const review = activeReview?.id === id ? activeReview : null;
      return <article className="verification-card" key={id}><div className="verification-card-top"><div><span className="admin-status admin-status--submitted">{String(entry.status || 'submitted').replaceAll('_', ' ')}</span><h2>{record.title || 'Untitled submission'}</h2><p>{record.provider || 'Provider not listed'}{record.destination ? ` · ${record.destination}` : ''}</p></div><Link to={`/admin/scholarships/${encodeURIComponent(entry.scholarshipId || record.id || record._id || id)}/edit`}>Review details ↗</Link></div><div className="verification-details"><div><span>Official source</span>{sourceUrl && /^https?:\/\//i.test(sourceUrl) ? <a href={sourceUrl} target="_blank" rel="noreferrer">Open source ↗</a> : <strong>Not provided</strong>}</div><div><span>Deadline</span><strong>{record.deadline ? new Date(record.deadline).toLocaleDateString() : 'Not listed'}</strong></div><div><span>Submitted by</span><strong>{entry.contributorName || entry.submittedBy?.name || 'Contributor details unavailable'}</strong></div></div>{review ? <form className="verification-review-form" onSubmit={submitReview}><div><span className="eyebrow">Record decision · {review.decision.replaceAll('_', ' ')}</span><h3>{review.title}</h3></div><label>Review notes<textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} required placeholder="Record what you checked and why you made this decision." /></label><label>Evidence URL {review.decision === 'approve' && <span className="required-note">required for approval</span>}<input type="url" value={evidenceUrl} onChange={(e) => setEvidenceUrl(e.target.value)} placeholder="https://official-provider.example/..." required={review.decision === 'approve'} /></label><div className="verification-form-actions"><button className="button button--quiet" type="button" onClick={() => setActiveReview(null)}>Cancel</button><button className="button button--navy" type="submit" disabled={busy}>{busy ? 'Recording…' : 'Record decision'}</button></div></form> : <div className="verification-actions"><button className="verification-action verification-action--approve" onClick={() => beginReview(entry, 'approve')}>Approve</button><button className="verification-action" onClick={() => beginReview(entry, 'request_changes')}>Request changes</button><button className="verification-action verification-action--reject" onClick={() => beginReview(entry, 'reject')}>Reject</button></div>}</article>;
    })}</div> : <div className="admin-empty"><span className="empty-star" aria-hidden="true">✓</span><h2>Verification queue is clear</h2><p>New submissions will appear here when contributors send them for review.</p><Link className="text-link" to="/admin/scholarships">Manage scholarship records →</Link></div>)}
  </div>;
}
