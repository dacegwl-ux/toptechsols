import { useRef } from 'react';
import { Icon } from './Icon.jsx';
import { useInView } from '../sections/CompanyCards.jsx';
import './stack-visuals.css';

// Hero illustration for the technology page: the three layers of a typical build
// (interface, application/API, data) with requests travelling between them. Decoration only.
export function StackHeroVisual() {
  return (
    <div className="sth" aria-hidden="true">
      <div className="sth-grid" />
      <div className="sth-layer sth-ui">
        <div className="sth-bar"><i /><i /><i /><span>app.yourbusiness.com</span></div>
        <div className="sth-ui-body">
          <span className="sth-ui-side"><b /><b className="on" /><b /><b /></span>
          <span className="sth-ui-main"><em className="w60" /><span className="sth-ui-tiles"><u /><u /><u /></span><em className="w80" /><em className="w40" /></span>
        </div>
        <span className="sth-tag">Interface</span>
      </div>
      <div className="sth-wire sth-wire-a"><i /></div>
      <div className="sth-layer sth-api">
        <span className="sth-api-icon"><Icon name="layers" size={18} /></span>
        <span className="sth-api-text"><b>API &amp; business logic</b><small><code>GET</code> /api/projects <em>200</em></small></span>
        <span className="sth-tag">Application</span>
      </div>
      <div className="sth-wire sth-wire-b"><i /></div>
      <div className="sth-data">
        {['Database', 'Storage', 'Cloud'].map((label, i) => (
          <span key={label} className="sth-node" style={{ '--i': i }}>
            <Icon name={['lock', 'layers', 'cloud'][i]} size={17} />
            <b>{label}</b>
          </span>
        ))}
        <span className="sth-tag">Data &amp; hosting</span>
      </div>
    </div>
  );
}

const splitTech = (value = '') => String(value).split(/\s*[·•|,]\s*/).filter(Boolean);

// Architecture flow: each stage is a node on one connected rail, with the technologies as chips.
export function ArchitectureFlow({ items }) {
  const ref = useRef(null);
  const anim = useInView(ref);
  return (
    <div ref={ref} className={`saf saf-${anim}`}>
      <div className="saf-head" aria-hidden="true">
        <span><i />Request flow</span>
        <span className="saf-live"><i />Connected</span>
      </div>
      <ol className="saf-list" style={{ '--n': items.length }}>
        {items.map(({ title, text, icon, technology }, i) => (
          <li key={`${title}-${i}`} className="saf-stage" style={{ '--i': i }}>
            <span className="saf-node"><Icon name={icon} size={24} /></span>
            <span className="saf-step">{String(i + 1).padStart(2, '0')}</span>
            <h3>{title}</h3>
            {text && <p>{text}</p>}
            {technology && <ul className="saf-tech">{splitTech(technology).map((t) => <li key={t}>{t}</li>)}</ul>}
          </li>
        ))}
      </ol>
    </div>
  );
}
