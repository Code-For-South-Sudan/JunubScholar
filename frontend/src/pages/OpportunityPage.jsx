import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { scholarshipService, studentService } from '../services/api.js';
import { RichContent } from '../components/RichContent.jsx';

function DetailSection({ title, children }) {
  return <section className="detail-section"><h2>{title}</h2>{children || <p>The provider has not published this information.</p>}</section>;
}

export function OpportunityPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [state, setState] = useState('loading');
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState('');
  useEffect(() => {
    scholarshipService.get(slug).then((result) => {
      setItem(result?.data || result?.scholarship || result);
      setState('ready');
    }).catch((error) => setState(error.status === 404 ? 'missing' : 'error'));
  }, [slug]);

  async function handleStudentAction(action) {
    setPending(action);
    setNotice('');
    try {
      const id = item.id || item._id || slug;
      if (action === 'save') await studentService.saveScholarship(id);
      else await studentService.trackApplication(id);
      setNotice(action === 'save' ? 'Scholarship saved to your account.' : 'This opportunity is now in My Applications.');
    } catch (error) {
      if (error.status === 401) navigate(`/login?returnTo=${encodeURIComponent(`/scholarships/${slug}`)}`);
      else setNotice(error.message || 'We could not complete that action. Please try again.');
    } finally {
      setPending('');
    }
  }

  if (state !== 'ready') return <section className="directory-empty"><span className="eyebrow">Scholarship details</span><h1>{state === 'loading' ? 'Loading opportunity' : state === 'missing' ? 'Opportunity not found' : 'We can’t load this opportunity right now'}</h1><p>{state === 'loading' ? 'We’re retrieving the published opportunity details.' : state === 'missing' ? 'This opportunity may have been unpublished or its link may have changed.' : 'Please try again in a moment.'}</p><Link className="button button--navy" to="/scholarships">Back to scholarships</Link></section>;

  const title = item.title || item.name || 'Scholarship opportunity';
  const parsedDeadline = item.deadline ? new Date(item.deadline) : null;
  const deadline = parsedDeadline && !Number.isNaN(parsedDeadline.getTime()) ? parsedDeadline : null;
  const expired = deadline && deadline < new Date();
  const sourceUrl = item.officialUrl || item.applicationUrl || item.sourceUrl;
  const sourceIsValid = sourceUrl && /^https?:\/\//i.test(sourceUrl);
  const list = (value) => Array.isArray(value) && value.length ? <ul>{value.map((entry, index) => <li key={index}>{typeof entry === 'string' ? entry : entry.label || entry.name || 'Requirement'}</li>)}</ul> : null;
  return <section className="detail-page"><div className="wrap"><Link className="back-link" to="/scholarships">← Back to scholarships</Link><div className="detail-heading"><div><span className="eyebrow">Scholarship opportunity</span><h1>{title}</h1><p>{item.provider || 'Provider not listed'}{item.destination || item.destinationCountry ? ` · ${item.destination || item.destinationCountry}` : ''}</p></div><span className={`status-pill${item.verified ? ' status-pill--verified' : ''}`}>{expired ? 'Deadline passed' : item.verified ? 'Verified source' : 'Not verified'}</span></div><div className="detail-layout"><div className="detail-content"><DetailSection title="About this opportunity"><RichContent html={item.summary || item.description} /></DetailSection><DetailSection title="Eligibility"><RichContent html={item.eligibility} />{!item.eligibility && list(item.eligibilityRequirements)}</DetailSection><DetailSection title="Funding"><RichContent html={item.fundingDetails || item.fundingCoverage || item.funding} /></DetailSection><DetailSection title="Required documents">{list(item.requiredDocuments)}</DetailSection><DetailSection title="Application instructions"><RichContent html={item.applicationInstructions} /></DetailSection><DetailSection title="Official source">{sourceIsValid ? <p><a href={sourceUrl} target="_blank" rel="noreferrer">Visit the official scholarship source ↗</a></p> : <p>Official application information is not available.</p>}</DetailSection></div><aside className="detail-summary"><span className="eyebrow">At a glance</span><dl><div><dt>Funding</dt><dd>{item.funding || item.fundingCoverage || 'Not listed'}</dd></div><div><dt>Destination</dt><dd>{item.destination || item.destinationCountry || 'Not listed'}</dd></div><div><dt>Study level</dt><dd>{item.studyLevel || 'Not listed'}</dd></div><div><dt>Deadline</dt><dd>{deadline ? deadline.toLocaleDateString() : 'Not listed'}{expired ? ' · passed' : ''}</dd></div><div><dt>Provider</dt><dd>{item.provider || 'Not listed'}</dd></div><div><dt>Verification</dt><dd>{item.verified ? 'Verified source' : 'Not verified'}</dd></div></dl><button className="button button--navy" disabled={!!pending} onClick={() => handleStudentAction('save')}>{pending === 'save' ? 'Saving…' : 'Save scholarship'}</button><button className="button button--outline-navy" disabled={!!pending} onClick={() => handleStudentAction('track')}>{pending === 'track' ? 'Adding…' : 'Track application'}</button>{notice && <p className="action-notice" role="status">{notice}</p>}{sourceIsValid && <a className="official-link" href={sourceUrl} target="_blank" rel="noreferrer">Apply on official website ↗</a>}<p className="external-note">Application opens on an external website. Confirm all requirements with the provider.</p></aside></div></div></section>;
}
