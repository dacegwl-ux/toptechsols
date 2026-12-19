import { useRef } from 'react';
import { ArrowRight, Bell, Check, ClipboardList, FileInput, Search, Sparkles, Users } from 'lucide-react';
import { SmartLink } from '../ui/SmartLink.jsx';
import { useInView } from './CompanyCards.jsx';
import { challengeSymbol } from '../ui/CardSymbol.jsx';
import { CardGallery, challengeGallery } from '../ui/CardGallery.jsx';
import './company-cards.css';

// "What's holding your business back?" in the same card style as the company cards
// (label, title, small illustrative mock-up, text, link). Mock-ups are decoration only.

const LABELS = {
  conversion: 'Conversion',
  visibility: 'Search visibility',
  speed: 'Performance',
  workflow: 'Workflows',
  tailored: 'Custom software',
  'ai-opportunity': 'AI & automation',
};

function ConversionMock() {
  return (
    <div className="tcc-visual tcc-stack" aria-hidden="true">
      <div className="tch-funnel">
        {['Visitors', 'Enquiries', 'Customers'].map((label, i) => (
          <span key={label} style={{ '--i': i }}><b>{label}</b></span>
        ))}
      </div>
      <div className="tcc-event tch-toast">
        <span className="tcc-event-icon tcc-mint"><Bell size={15} /></span>
        <span className="tcc-event-text"><b>New enquiry received</b><small>Contact form</small></span>
      </div>
    </div>
  );
}

function VisibilityMock() {
  return (
    <div className="tcc-visual tcc-stack" aria-hidden="true">
      <div className="tch-search"><Search size={14} /><span>web design near me</span></div>
      <ol className="tch-results">
        <li className="tch-you"><i>1</i><span><b>Your business</b><small>yourbusiness.com</small></span></li>
        <li><i>2</i><span><em /><em className="short" /></span></li>
        <li><i>3</i><span><em /><em className="short" /></span></li>
      </ol>
    </div>
  );
}

function SpeedMock() {
  return (
    <div className="tcc-visual" aria-hidden="true">
      <div className="tch-gauge">
        <svg viewBox="0 0 120 70">
          <path d="M10 64 A50 50 0 0 1 110 64" className="tch-gauge-track" />
          <path d="M10 64 A50 50 0 0 1 110 64" className="tch-gauge-fill" pathLength="100" />
          <g className="tch-needle"><line x1="60" y1="64" x2="60" y2="26" /><circle cx="60" cy="64" r="5" /></g>
        </svg>
        <div className="tch-gauge-label"><b>Page speed check</b><small className="tch-fast">Fast</small></div>
      </div>
    </div>
  );
}

function WorkflowMock() {
  const steps = [
    [FileInput, 'Form submitted'],
    [ClipboardList, 'Task created'],
    [Users, 'Team notified'],
  ];
  return (
    <div className="tcc-visual" aria-hidden="true">
      <div className="tcc-flow">
        <div className="tcc-flow-head"><span>Automated workflow</span><span className="tcc-live"><i />Running</span></div>
        <ol>
          {steps.map(([Icon, label], i) => (
            <li key={label} style={{ '--i': i }}>
              <span className="tcc-node"><Icon size={14} /></span>
              <span className="tcc-node-label">{label}</span>
              <Check className="tcc-node-check" size={14} />
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function TailoredMock() {
  return (
    <div className="tcc-visual" aria-hidden="true">
      <div className="tch-app">
        <aside><b /><i className="on" /><i /><i /><i /></aside>
        <div className="tch-app-main">
          <div className="tch-app-head"><span>Orders</span><span className="tch-btn">+ New</span></div>
          {[0, 1, 2, 3].map((r) => (
            <div key={r} className="tch-row" style={{ '--i': r }}><em /><em className="short" /><span className={`tch-tag t${r % 3}`} /></div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AiMock() {
  return (
    <div className="tcc-visual tcc-stack tch-chat" aria-hidden="true">
      <div className="tch-bubble tch-user">Summarise today’s enquiries</div>
      <div className="tch-bubble tch-ai"><Sparkles size={14} /><span>Here’s a short summary, grouped by service.</span></div>
      <div className="tch-bubble tch-ai tch-typing"><i /><i /><i /></div>
    </div>
  );
}

const MOCKS = { conversion: ConversionMock, visibility: VisibilityMock, speed: SpeedMock, workflow: WorkflowMock, tailored: TailoredMock, 'ai-opportunity': AiMock };

export function ChallengeCards({ items }) {
  const ref = useRef(null);
  const anim = useInView(ref);
  return (
    <ul ref={ref} className={`tcc-grid tch-grid tcc-${anim}`}>
      {items.map((item, i) => {
        const kind = challengeSymbol(item);
        const Mock = MOCKS[kind] || TailoredMock;
        const photos = challengeGallery(kind);
        if (photos?.length) return (
          <li key={item.title + item.url} className="tcc-card tch-card tch-photo-card" style={{ '--card': i % 3 }}>
            <SmartLink to={item.url} className="tch-link">
              <span className="tch-photo"><CardGallery images={photos} alt={item.title} /></span>
              <div className="tcc-card-head">
                {LABELS[kind] && <div className="tcc-label"><span>{LABELS[kind]}</span></div>}
                <h3>{item.title}</h3>
              </div>
              <div className="tch-foot">
                {item.text && <p className="tcc-text">{item.text}</p>}
                <span className="tch-more">See how we help <ArrowRight size={16} aria-hidden="true" /></span>
              </div>
            </SmartLink>
          </li>
        );
        return (
          <li key={item.title + item.url} className="tcc-card tch-card" style={{ '--card': i % 3 }}>
            <SmartLink to={item.url} className="tch-link">
              <div className="tcc-card-head">
                {LABELS[kind] && <div className="tcc-label"><span>{LABELS[kind]}</span></div>}
                <h3>{item.title}</h3>
              </div>
              <Mock />
              <div className="tch-foot">
                {item.text && <p className="tcc-text">{item.text}</p>}
                <span className="tch-more">See how we help <ArrowRight size={16} aria-hidden="true" /></span>
              </div>
            </SmartLink>
          </li>
        );
      })}
    </ul>
  );
}
