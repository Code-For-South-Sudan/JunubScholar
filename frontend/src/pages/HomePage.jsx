import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { scholarshipService } from '../services/api.js';
import { OpportunityCard } from '../components/OpportunityCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const steps = [
  ['01', 'Discover opportunities', 'Explore scholarships and education opportunities from around the world.'],
  ['02', 'Check the details', 'Review eligibility, funding, required documents, and important dates.'],
  ['03', 'Prepare your application', 'Understand the steps and materials an opportunity asks for.'],
  ['04', 'Keep your progress moving', 'Create an account to save opportunities and organise applications.'],
];

export function HomePage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [featured, setFeatured] = useState([]);
  const [status, setStatus] = useState('loading');
  const [term, setTerm] = useState('');
  const [destination, setDestination] = useState('');
  const [studyLevel, setStudyLevel] = useState('');
  useEffect(() => {
    scholarshipService.list({ limit: 3 })
      .then((items) => { setFeatured(items.slice(0, 3)); setStatus(items.length ? 'ready' : 'empty'); })
      .catch(() => setStatus('unavailable'));
  }, []);

  function search(event) {
    event.preventDefault();
    const filters = new URLSearchParams();
    if (term) filters.set('q', term);
    if (destination) filters.set('destination', destination);
    if (studyLevel) filters.set('studyLevel', studyLevel);
    navigate(`/scholarships${filters.size ? `?${filters}` : ''}`);
  }

  return (
    <>
      <section className="hero">
        <div className="hero-image" role="img" aria-label="Students walking together on a university campus" />
        <div className="hero-shade" />
        <div className="wrap hero-content">
          <p className="hero-kicker"><span /> A brighter path starts here</p>
          <h1>Your Gateway to<br /><em>Global Education</em></h1>
          <p className="hero-copy">Discover scholarships and education opportunities around the world. Find the details, plan your next steps, and move toward the future you want.</p>
          <div className="hero-actions"><Link className="button button--gold" to="/scholarships">Explore scholarships <span aria-hidden="true">↗</span></Link>{!authLoading && !user && <Link className="button button--outline-light" to="/register">Create a free account</Link>}</div>
          <div className="hero-note"><span className="note-line" /> Built with South Sudanese students in mind, open to opportunity worldwide.</div>
        </div>
        <div className="hero-index" aria-hidden="true"><span>01</span><span className="index-rule" /><span>04</span></div>
      </section>

      <section className="search-section wrap" aria-label="Search scholarships">
        <div className="search-heading"><span className="eyebrow">Start exploring</span><h2>Find an opportunity<br />that fits your goals.</h2></div>
        <form className="search-panel" onSubmit={search}>
          <label className="search-field"><span className="field-icon" aria-hidden="true">⌕</span><span className="sr-only">Keyword</span><input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Scholarship, subject, or provider" /></label>
          <label className="select-field"><span className="sr-only">Destination</span><select value={destination} onChange={(e) => setDestination(e.target.value)}><option value="">Any destination</option><option>Africa</option><option>Europe</option><option>North America</option><option>Asia</option><option>Oceania</option></select></label>
          <label className="select-field"><span className="sr-only">Study level</span><select value={studyLevel} onChange={(e) => setStudyLevel(e.target.value)}><option value="">Any study level</option><option>Undergraduate</option><option>Postgraduate</option><option>Doctoral</option><option>Short course</option></select></label>
          <button className="button search-button" type="submit">Search <span aria-hidden="true">→</span></button>
        </form>
      </section>

      <section className="featured-section section-pad">
        <div className="wrap">
          <div className="section-heading-row"><div><span className="eyebrow">A place to begin</span><h2>Featured opportunities</h2><p>Explore opportunities selected from published listings.</p></div><Link className="text-link" to="/scholarships">Browse all scholarships <span aria-hidden="true">→</span></Link></div>
          {status === 'ready' ? <div className="opportunity-grid">{featured.map((item) => <OpportunityCard key={item.id || item.slug} item={item} />)}</div> : <div className="empty-featured"><span className="empty-star" aria-hidden="true">✳</span><div><h3>{status === 'unavailable' ? 'Scholarship listings will appear here' : 'New opportunities are on their way'}</h3><p>{status === 'unavailable' ? 'The opportunity service is not connected yet. You can still explore the rest of JunubScholar.' : 'Published scholarships will be featured here once they are available.'}</p></div><Link className="text-link" to="/scholarships">Explore the directory <span aria-hidden="true">→</span></Link></div>}
        </div>
      </section>

      <section className="steps-section section-pad">
        <div className="wrap steps-layout"><div className="steps-intro"><span className="eyebrow eyebrow--light">The JunubScholar way</span><h2>Make your next step<br /><em>feel possible.</em></h2><p>Finding the right opportunity can feel like a lot. We make the information easier to explore, understand, and act on.</p><Link className="button button--outline-light" to="/about">Get to know us <span aria-hidden="true">→</span></Link></div><div className="steps-list">{steps.map(([number, title, copy]) => <div className="step-item" key={number}><span className="step-number">{number}</span><div><h3>{title}</h3><p>{copy}</p></div><span className="step-arrow" aria-hidden="true">↗</span></div>)}</div></div>
      </section>

      <section className="audience-section section-pad"><div className="wrap audience-card"><div className="audience-mark" aria-hidden="true">JS<span>✦</span></div><div className="audience-copy"><span className="eyebrow">Rooted in South Sudan</span><h2>Local understanding.<br />A world of possibility.</h2><p>JunubScholar is designed with South Sudanese students in mind, while helping learners explore education opportunities across the globe.</p></div><Link className="button button--navy" to="/scholarships">See what’s possible <span aria-hidden="true">→</span></Link></div></section>

      <section className="closing-cta"><div className="wrap closing-inner"><div><span className="eyebrow eyebrow--light">Your next chapter</span><h2>Start with a search.<br /><em>Go wherever it leads.</em></h2></div><Link className="button button--gold" to="/scholarships">Explore scholarships <span aria-hidden="true">↗</span></Link></div></section>
    </>
  );
}
