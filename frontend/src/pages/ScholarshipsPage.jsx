import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { scholarshipService } from '../services/api.js';
import { OpportunityCard } from '../components/OpportunityCard.jsx';

export function ScholarshipsPage() {
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [state, setState] = useState('loading');
  const [refresh, setRefresh] = useState(0);
  const [draftQuery, setDraftQuery] = useState(params.get('q') || '');
  const query = params.get('q') || '';
  const destination = params.get('destination') || '';
  const studyLevel = params.get('studyLevel') || '';
  useEffect(() => setDraftQuery(query), [query]);
  useEffect(() => {
    setState('loading');
    scholarshipService.list({ q: query, destination, studyLevel }).then((rows) => { setItems(rows); setState(rows.length ? 'ready' : 'empty'); }).catch(() => setState('error'));
  }, [query, destination, studyLevel, refresh]);
  return <section className="directory-page"><div className="wrap"><div className="directory-heading"><span className="eyebrow">Explore opportunities</span><h1>Scholarships</h1><p>Find education opportunities and review the details that matter to you.</p></div><form className="directory-search" onSubmit={(e) => { e.preventDefault(); const next = {}; if (draftQuery.trim()) next.q = draftQuery.trim(); if (destination) next.destination = destination; if (studyLevel) next.studyLevel = studyLevel; setParams(next); }}><label className="search-field"><span className="field-icon" aria-hidden="true">⌕</span><span className="sr-only">Search opportunities</span><input value={draftQuery} onChange={(e) => setDraftQuery(e.target.value)} placeholder="Search scholarships, providers, or subjects" /></label><label className="select-field"><span className="sr-only">Destination</span><select value={destination} onChange={(e) => { const next = new URLSearchParams(params); e.target.value ? next.set('destination', e.target.value) : next.delete('destination'); setParams(next); }}><option value="">Any destination</option><option>Africa</option><option>Europe</option><option>North America</option><option>Asia</option><option>Oceania</option></select></label><label className="select-field"><span className="sr-only">Study level</span><select value={studyLevel} onChange={(e) => { const next = new URLSearchParams(params); e.target.value ? next.set('studyLevel', e.target.value) : next.delete('studyLevel'); setParams(next); }}><option value="">Any study level</option><option>Undergraduate</option><option>Postgraduate</option><option>Doctoral</option><option>Short course</option></select></label><button className="button" type="submit">Search</button></form><div className="directory-meta"><span>{state === 'ready' ? `${items.length} opportunities` : 'Scholarship directory'}</span><span>Listings and eligibility details come from published records.</span></div>{state === 'ready' ? <div className="opportunity-grid">{items.map((item) => <OpportunityCard key={item.id || item.slug} item={item} />)}</div> : <div className="directory-empty"><span className="empty-star" aria-hidden="true">✳</span><h2>{state === 'error' ? 'We can’t reach the directory right now' : state === 'loading' ? 'Loading opportunities' : 'No scholarships found'}</h2><p>{state === 'error' ? 'Please try again in a moment.' : state === 'loading' ? 'Published listings will be shown here.' : 'Try a different search, or check back as new opportunities are published.'}</p>{state === 'error' && <button className="button button--navy" onClick={() => setRefresh((n) => n + 1)}>Try again</button>}<Link className="text-link" to="/">Return to home <span aria-hidden="true">→</span></Link></div>}</div></section>;
}
