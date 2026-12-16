import { useRef } from 'react';
import { Check, Database, Monitor, Smartphone } from 'lucide-react';
import { ToolLogo } from '../ui/BrandLogo.jsx';
import { useInView } from './CompanyCards.jsx';
import './company-cards.css';

// "Our technology stack" in the same card style as the company and challenge cards:
// label, title, an illustrative mock-up, then the group's tools as pills.

function CodeMock() {
  return (
    <div className="tcc-visual" aria-hidden="true">
      <div className="tsk-editor">
        <div className="tsk-editor-bar"><i /><i /><i /><span className="on">app.ts</span><span>index.html</span><span>styles.css</span></div>
        <div className="tsk-code">
          {[['k', 'v', 'f'], ['k', 'f'], ['p', 'v', 's'], ['p', 'f', 's'], ['k', 'v']].map((line, i) => (
            <div className="tsk-line" key={i} style={{ '--l': i }}>
              <em>{i + 1}</em>
              {line.map((t, j) => <b key={j} className={`t-${t}`} />)}
              {i === 4 && <span className="tsk-caret" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function UiMock() {
  return (
    <div className="tcc-visual" aria-hidden="true">
      <div className="tsk-ui">
        <div className="tcc-browser-bar"><i /><i /><i /><span /></div>
        <div className="tsk-ui-body">
          <div className="tsk-ui-nav"><b /><span /><span /><span /></div>
          <div className="tsk-ui-hero"><b /><em /><span className="tsk-ui-btn" /></div>
          <div className="tsk-ui-tiles"><span /><span /><span /></div>
        </div>
        <div className="tsk-ui-devices"><span className="on"><Monitor size={13} /></span><span><Smartphone size={13} /></span></div>
      </div>
    </div>
  );
}

function ApiMock() {
  return (
    <div className="tcc-visual tsk-api" aria-hidden="true">
      <div className="tsk-req"><span className="tsk-verb">GET</span><code>/api/orders</code><span className="tsk-ok">200 OK</span></div>
      <div className="tsk-table">
        <div className="tsk-table-head"><Database size={14} /><span>orders</span></div>
        {[0, 1, 2].map((r) => <div className="tsk-row" key={r} style={{ '--r': r }}><b /><span /><em /></div>)}
      </div>
    </div>
  );
}

function DeployMock() {
  const steps = ['Code pushed', 'Tests passed', 'Live on the server'];
  return (
    <div className="tcc-visual" aria-hidden="true">
      <ol className="tsk-pipe">
        {steps.map((s, i) => <li key={s} style={{ '--s': i }}><span className="tsk-pipe-dot"><Check size={13} /></span>{s}</li>)}
      </ol>
    </div>
  );
}

const MOCKS = { languages: CodeMock, frontend: UiMock, backend: ApiMock, delivery: DeployMock };

export function StackCards({ buckets }) {
  const ref = useRef(null);
  const anim = useInView(ref);
  // Tools appear one by one, in reading order across the cards.
  const starts = buckets.reduce((acc, b, i) => [...acc, i ? acc[i - 1] + buckets[i - 1].list.length : 0], []);
  return (
    <ul ref={ref} className={`tcc-grid tsk-grid tcc-${anim}`}>
      {buckets.map(({ name, caption, art, list }, i) => {
        const Mock = MOCKS[art] || CodeMock;
        return (
          <li key={name} className="tcc-card tsk-card" style={{ '--card': i }}>
            <div className="tcc-card-head">
              <div className="tcc-label"><span>{name}</span></div>
              {caption && <h3>{caption.replace(/\.$/, '')}</h3>}
            </div>
            <Mock />
            <ul className="tsk-tools" aria-label={`${name} tools`}>
              {list.map((tool, t) => (
                <li key={tool.id} style={{ '--t': starts[i] + t }}>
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
