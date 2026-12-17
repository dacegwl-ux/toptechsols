import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { useInView } from '../sections/CompanyCards.jsx';
import './stack-visuals.css';

// Hero illustration for the technology page: a realistic slice of a working build. A business
// admin screen (interface), the live API call behind it (application) and where the data lives
// (database, file storage, hosting). Sample data only; decoration.
const ORDERS = [['#1042', 'Website redesign', 'Paid', 'ok'], ['#1041', 'Mobile app MVP', 'In review', 'wait'], ['#1040', 'SEO audit', 'Paid', 'ok']];
export function StackHeroVisual() {
  return (
    <div className="sth" aria-hidden="true">
      <div className="sth-grid" />
      <div className="sth-layer sth-ui">
        <div className="sth-bar"><i /><i /><i /><span><Icon name="lock" size={10} />admin.yourbusiness.com/orders</span></div>
        <div className="sth-ui-body">
          <span className="sth-ui-side">
            {['Dashboard', 'Orders', 'Customers', 'Settings'].map((t) => <b key={t} className={t === 'Orders' ? 'on' : ''}>{t}</b>)}
          </span>
          <span className="sth-ui-main">
            <span className="sth-ui-head"><b>Orders</b><em>+ New order</em></span>
            <span className="sth-ui-stats">
              <u><small>Today</small>24</u><u><small>In review</small>6</u><u><small>Revenue</small>$3,480</u>
            </span>
            <span className="sth-ui-table">
              {ORDERS.map(([id, name, status, tone], i) => (
                <span key={id} className="sth-row" style={{ '--i': i }}><code>{id}</code><span>{name}</span><mark className={tone}>{status}</mark></span>
              ))}
            </span>
          </span>
        </div>
        <span className="sth-tag">Interface</span>
      </div>
      <div className="sth-wire sth-wire-a"><i /></div>
      <div className="sth-layer sth-api">
        <span className="sth-api-line"><code>GET</code> /api/orders?status=review <em>200 OK · 42 ms</em></span>
        <pre className="sth-json">{'{ "id": 1041, "status": "review", "total": 1200 }'}</pre>
        <span className="sth-tag">API &amp; business logic</span>
      </div>
      <div className="sth-wire sth-wire-b"><i /></div>
      <div className="sth-data">
        {[['lock', 'Database', 'orders · customers'], ['file-text', 'File storage', 'invoices · uploads'], ['cloud', 'Hosting', 'SSL · daily backups']].map(([icon, label, note], i) => (
          <span key={label} className="sth-node" style={{ '--i': i }}>
            <Icon name={icon} size={16} />
            <b>{label}</b>
            <small>{note}</small>
          </span>
        ))}
        <span className="sth-tag">Data &amp; hosting</span>
      </div>
    </div>
  );
}

// Demo project for the architecture section: a fictional dental clinic booking site and the stack
// behind it. Pick an action to light up the route its request takes through the system.
const DEMO_NODES = {
  web: ['globe', 'Patient website', 'Web · mobile'],
  staff: ['monitor-code', 'Staff dashboard', 'Desktop'],
  host: ['cloud', 'Cloud hosting', 'SSL · CDN · GitHub deploys'],
  fe: ['layers', 'Next.js frontend', 'React · TypeScript · Tailwind'],
  api: ['code', 'Node.js API', 'Express · REST · sign-in'],
  jobs: ['clock', 'Scheduled jobs', 'Runs every hour'],
  db: ['lock', 'MySQL database', 'patients · slots · bookings'],
  mail: ['mail', 'Email service', 'confirmations · reminders'],
};
const DEMO_COLS = [['Users', ['web', 'staff']], ['Hosting', ['host']], ['Application', ['fe', 'api', 'jobs']], ['Data & services', ['db', 'mail']]];
const DEMO_FLOWS = [
  { id: 'book', label: 'Book a visit', icon: 'calendar', path: ['web', 'host', 'fe', 'api', 'db', 'mail'], steps: [
    ['GET', '/book', 'Booking page is rendered and sent'],
    ['POST', '/api/appointments', 'Chosen slot is checked and held'],
    ['SQL', 'INSERT INTO bookings', 'Booking is saved'],
    ['MAIL', 'Confirmation email', 'Patient gets the details'],
    ['201', 'Created', 'Page shows “You’re booked”'],
  ] },
  { id: 'staff', label: 'Staff dashboard', icon: 'user', path: ['staff', 'host', 'fe', 'api', 'db'], steps: [
    ['POST', '/api/login', 'Receptionist signs in'],
    ['GET', '/api/bookings?day=today', 'Only signed-in staff may ask'],
    ['SQL', 'SELECT … FROM bookings', 'Today’s list is read'],
    ['200', 'OK', 'Dashboard shows the day'],
  ] },
  { id: 'remind', label: 'Reminder email', icon: 'mail', path: ['jobs', 'db', 'mail'], steps: [
    ['CRON', 'Every hour', 'The reminder job wakes up'],
    ['SQL', 'Bookings in 24 h', 'Finds tomorrow’s visits'],
    ['MAIL', 'Reminder sent', 'One email per patient'],
    ['SQL', 'UPDATE reminded = 1', 'Never sent twice'],
  ] },
];

function DemoSite({ flow }) {
  return (
    <div className="dsa-browser" aria-hidden="true">
      <div className="dsa-bar"><i /><i /><i /><span><Icon name="lock" size={10} />brightsmile-demo.com/book</span></div>
      <div className="dsa-page">
        <div className="dsa-nav"><b><span>✦</span>BrightSmile</b><em>Treatments</em><em>Dentists</em><em>Prices</em><u>Book now</u></div>
        <div className="dsa-hero">
          <div className="dsa-copy">
            <small>Family dental clinic</small>
            <h4>Book your check-up in under a minute.</h4>
            <p>Pick a day and time that suits you. We’ll email a confirmation and a reminder.</p>
            <span className="dsa-rating">★★★★★ <em>Demo reviews</em></span>
          </div>
          <div className={`dsa-book ${flow === 'book' ? 'is-live' : ''}`}>
            <b>Choose a time</b>
            <span className="dsa-days">{['Mon 14', 'Tue 15', 'Wed 16', 'Thu 17'].map((d, i) => <em key={d} className={i === 1 ? 'on' : ''}>{d}</em>)}</span>
            <span className="dsa-slots">{['09:00', '09:30', '11:00', '14:30', '15:00', '16:30'].map((t, i) => <em key={t} className={i === 1 ? 'on' : i === 4 ? 'off' : ''}>{t}</em>)}</span>
            <u>Confirm booking</u>
            <span className="dsa-toast"><Icon name="check" size={11} />You’re booked · Tue 15, 09:30</span>
          </div>
        </div>
        <div className="dsa-cards">{[['Check-up', 'from $60'], ['Whitening', 'from $180'], ['Emergency', 'same day']].map(([t, p]) => <span key={t}><b>{t}</b><small>{p}</small></span>)}</div>
      </div>
    </div>
  );
}

export function DemoStackArchitecture() {
  const ref = useRef(null);
  const anim = useInView(ref);
  const [flowId, setFlowId] = useState('book');
  const [step, setStep] = useState(0);
  const flow = DEMO_FLOWS.find((f) => f.id === flowId);
  useEffect(() => {
    if (anim !== 'play') return undefined;
    setStep(0);
    const t = setInterval(() => setStep((s) => (s + 1) % (flow.steps.length + 1)), 1400);
    return () => clearInterval(t);
  }, [anim, flow]);
  const on = new Set(flow.path);
  const colOn = DEMO_COLS.map(([, ids]) => ids.some((id) => on.has(id)));
  return (
    <div ref={ref} className={`dsa dsa-${anim}`}>
      <div className="dsa-top">
        <figure className="dsa-site">
          <span className="dsa-badge">Demo project · fictional clinic</span>
          <DemoSite flow={flowId} />
          <figcaption><b>BrightSmile Dental</b> is a made-up clinic we use to show how a booking website is put together.</figcaption>
        </figure>
        <div className="dsa-panel">
          <span className="dsa-kicker">Pick an action</span>
          <div className="dsa-tabs" role="tablist" aria-label="Demo actions">
            {DEMO_FLOWS.map((f) => (
              <button key={f.id} type="button" role="tab" aria-selected={f.id === flowId} className={f.id === flowId ? 'on' : ''} onClick={() => setFlowId(f.id)}>
                <Icon name={f.icon} size={15} />{f.label}
              </button>
            ))}
          </div>
          <ol className="dsa-trace" key={flowId}>
            {flow.steps.map(([verb, what, note], i) => (
              <li key={what} className={i < step ? 'done' : i === step ? 'now' : ''}>
                <code>{verb}</code><span><b>{what}</b><small>{note}</small></span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="dsa-map" role="img" aria-label={`Architecture of the demo site. Highlighted route for “${flow.label}”: ${flow.path.map((id) => DEMO_NODES[id][1]).join(', ')}.`}>
        {DEMO_COLS.map(([title, ids], c) => (
          <div key={title} className={`dsa-col ${colOn[c] ? 'on' : ''}`}>
            <span className="dsa-col-title">{title}</span>
            {ids.map((id) => {
              const [icon, name, note] = DEMO_NODES[id];
              return (
                <span key={id} className={`dsa-node ${on.has(id) ? 'on' : ''}`}>
                  <span className="dsa-ic"><Icon name={icon} size={17} /></span>
                  <span><b>{name}</b><small>{note}</small></span>
                </span>
              );
            })}
            {c < DEMO_COLS.length - 1 && <span className={`dsa-link ${colOn[c] && colOn[c + 1] ? 'on' : ''}`}><i /></span>}
          </div>
        ))}
      </div>
    </div>
  );
}
