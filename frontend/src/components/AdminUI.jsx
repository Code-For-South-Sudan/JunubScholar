export function AdminPageHeader({ eyebrow = 'Administration', title, description, action }) {
  return <div className="admin-page-header"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>;
}

export function AdminState({ state, onRetry }) {
  if (state === 'loading') return <div className="admin-state" role="status">Loading records…</div>;
  if (state === 'error') return <div className="admin-state admin-state--error"><h2>We can’t load these records</h2><p>Check your connection and administrator access, then try again.</p>{onRetry && <button className="button button--navy" onClick={onRetry}>Try again</button>}</div>;
  return null;
}

export function AdminNotice({ notice, kind = 'success' }) {
  return notice ? <p className={`admin-notice admin-notice--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>{notice}</p> : null;
}

export function MetricCard({ label, value, note, icon }) {
  return <article className="admin-metric"><span className="admin-metric-icon" aria-hidden="true">{icon}</span><span className="admin-metric-label">{label}</span><strong>{value ?? '—'}</strong><span className="admin-metric-note">{note}</span></article>;
}
