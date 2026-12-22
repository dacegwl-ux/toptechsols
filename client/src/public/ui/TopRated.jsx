import { ArrowUpRight, Award } from 'lucide-react';
import { useSite } from '../site.jsx';
import { SocialLogo } from './BrandLogo.jsx';
import './top-rated.css';

const PLATFORMS = [
  ['fiverr', 'Fiverr'],
  ['upwork', 'Upwork'],
];

/*
  "Top Rated" badges for Fiverr and Upwork. Each badge links to the profile once its address is
  added in Admin → Social links (platform Fiverr / Upwork); until then it shows without a link.
*/
export function TopRatedBadges({ compact = false, className = '' }) {
  const { social = [] } = useSite();
  return (
    <ul className={`trb${compact ? ' is-compact' : ''} ${className}`} aria-label="Top Rated profiles">
      {PLATFORMS.map(([platform, name]) => {
        const url = social.find((s) => s.platform === platform)?.url;
        const inner = (
          <>
            <span className={`trb-logo is-${platform}`} aria-hidden="true"><SocialLogo platform={platform} size={compact ? 18 : 22} /></span>
            <span className="trb-text">
              <strong><Award size={compact ? 13 : 15} aria-hidden="true" />Top Rated</strong>
              <small>on {name}</small>
            </span>
            {url ? <ArrowUpRight size={16} className="trb-arrow" aria-hidden="true" /> : null}
          </>
        );
        return (
          <li key={platform}>
            {url ? (
              <a href={url} target="_blank" rel="noopener noreferrer me" className="trb-badge">
                {inner}
                <span className="sr-only"> (our {name} profile, opens in a new tab)</span>
              </a>
            ) : (
              <span className="trb-badge">{inner}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
