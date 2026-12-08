import { Link } from 'react-router-dom';

export function Brand({ compact = false }) {
  return (
    <Link className={`brand${compact ? ' brand--compact' : ''}`} to="/" aria-label="JunubScholar home">
      <img src="/assets/junubscholar-wordmark.png" alt="JunubScholar" />
    </Link>
  );
}
