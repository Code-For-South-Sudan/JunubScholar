import { Link } from 'react-router-dom';

export function OpportunityCard({ item }) {
  const title = item.title || item.name || 'Scholarship opportunity';
  const slug = item.slug || item.id;
  return (
    <article className="opportunity-card">
      <div className="opportunity-top"><span className="opportunity-mark" aria-hidden="true">✦</span><span className={`status-pill ${item.verified ? 'status-pill--verified' : ''}`}>{item.verified ? 'Verified source' : 'Not verified'}</span></div>
      <p className="opportunity-provider">{item.provider || 'Provider not listed'}</p>
      <h3>{slug ? <Link to={`/scholarships/${slug}`}>{title}</Link> : title}</h3>
      <div className="opportunity-facts">
        <span>{item.destination || item.destinationCountry || 'Destination not listed'}</span>
        <span>{item.studyLevel || 'Study level not listed'}</span>
      </div>
      <div className="opportunity-bottom"><span><b>{item.funding || item.fundingCoverage || 'Funding not listed'}</b></span><span>Deadline: {item.deadline ? new Date(item.deadline).toLocaleDateString() : 'Not listed'}</span></div>
      {slug && <Link className="text-link" to={`/scholarships/${slug}`}>View details <span aria-hidden="true">↗</span></Link>}
    </article>
  );
}
