import { useRef } from 'react';
import { Code2, LayoutTemplate, Rocket, Server } from 'lucide-react';
import { ToolLogo } from '../ui/BrandLogo.jsx';
import { useInView } from './CompanyCards.jsx';
import './company-cards.css';

// "Our technology stack": label, title and the group's tools in a tidy two-column list, with a
// large faint icon for the group in the corner (no mock-ups).
const MARKS = { languages: Code2, frontend: LayoutTemplate, backend: Server, delivery: Rocket };

export function StackCards({ buckets }) {
  const ref = useRef(null);
  const anim = useInView(ref);
  // Tools appear one by one, in reading order across the cards.
  const starts = buckets.reduce((acc, b, i) => [...acc, i ? acc[i - 1] + buckets[i - 1].list.length : 0], []);
  return (
    <ul ref={ref} className={`tcc-grid tsk-grid tcc-${anim}`}>
      {buckets.map(({ name, caption, art, list }, i) => {
        const Mark = MARKS[art] || Code2;
        return (
          <li key={name} className="tcc-card tsk-card" style={{ '--card': i }}>
            <Mark className="tsk-mark" size={112} strokeWidth={1.25} aria-hidden="true" />
            <div className="tcc-card-head">
              <div className="tcc-label"><span>{name}</span></div>
              {caption && <h3>{caption.replace(/\.$/, '')}</h3>}
            </div>
            <ul className="tsk-tools" aria-label={`${name} tools`}>
              {list.map((tool, t) => (
                <li key={tool.id} className={tool.label.length > 14 ? 'is-wide' : undefined} style={{ '--t': starts[i] + t }}>
                  {tool.logo ? <img src={tool.logo.thumbUrl || tool.logo.url} alt="" width="18" height="18" loading="lazy" /> : <ToolLogo logoKey={tool.logoKey} size={18} />}
                  <span>{tool.label}</span>
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}
