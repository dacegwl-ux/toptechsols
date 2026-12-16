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

// A real case study: this website and the stack it actually runs on (taken from its own code).
const REAL_FLOW = [
  ['Request', 'Your browser asks the server for a page, for example /technology.'],
  ['Protect', 'Express adds security headers (Helmet) and compresses the reply.'],
  ['Read', 'The published page content is read from MariaDB.'],
  ['Render', 'React renders the page to HTML on the server, so it arrives ready to read.'],
  ['Hydrate', 'In the browser React takes over, so menus, forms and animations work.'],
];
export function RealSiteArchitecture() {
  const ref = useRef(null);
  const anim = useInView(ref);
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (anim !== 'play') return undefined;
    const t = setInterval(() => setStep((s) => (s + 1) % REAL_FLOW.length), 2200);
    return () => clearInterval(t);
  }, [anim]);
  return (
    <div ref={ref} className={`rsa rsa-${anim}`} style={{ '--s': step }}>
      <div className="rsa-top">
        <figure className="rsa-site">
          <span className="rsa-badge"><i />Live example · this website</span>
          <div className="rsa-browser">
            <div className="rsa-bar"><i /><i /><i /><span><Icon name="lock" size={11} />TopTechSolutions · Home page</span></div>
            <img src="/tts/case/toptech-home.webp" width="1200" height="717" loading="lazy" alt="The TopTechSolutions home page" />
          </div>
          <figcaption>
            <b>Our own website, as a live example.</b> Every part of the diagram is what this site really runs on.
            <span className="rsa-facts">{['Server-rendered React', 'Own admin CMS', 'WebP images', 'Rate-limited forms'].map((f) => <em key={f}><Icon name="check" size={12} />{f}</em>)}</span>
          </figcaption>
        </figure>

        <div className="rsa-stack">
          <div className="rsa-layer rsa-l-browser" data-on={step === 0 || step === 4 ? '' : undefined}>
            <span className="rsa-ic"><Icon name="globe" size={18} /></span>
            <span className="rsa-tx"><b>Visitor’s browser</b><small>Web and mobile</small></span>
            <ul className="rsa-chips"><li>React 19</li><li>React Router</li><li>GSAP · Motion</li><li>Tailwind CSS</li></ul>
          </div>
          <span className="rsa-wire"><i /></span>
          <div className="rsa-host">
            <span className="rsa-host-head"><Icon name="cloud" size={15} /><b>Hostinger managed Node.js</b><small>deployed from GitHub · SSL</small></span>
            <div className="rsa-layer rsa-l-server" data-on={step === 1 || step === 3 ? '' : undefined}>
              <span className="rsa-ic"><Icon name="code" size={18} /></span>
              <span className="rsa-tx"><b>Web server</b><small>Node.js 22 · Express 5</small></span>
              <ul className="rsa-chips"><li>Server-side rendering</li><li>Helmet</li><li>Compression</li><li>Rate limits</li><li>Zod validation</li></ul>
              <div className="rsa-split">
                <span><b>Public API</b><code>/api/public/*</code><code>POST /api/quotes</code></span>
                <span><b>Admin CMS</b><code>/api/admin/*</code><small>Argon2id sign-in · drafts &amp; revisions</small></span>
              </div>
            </div>
            <span className="rsa-wire"><i /></span>
            <div className="rsa-data">
              <span className="rsa-tile" data-on={step === 2 ? '' : undefined}><Icon name="lock" size={16} /><b>MariaDB</b><small>pages, revisions, services, projects, enquiries</small></span>
              <span className="rsa-tile"><Icon name="layers" size={16} /><b>Media</b><small>Sharp makes WebP sizes of every upload</small></span>
              <span className="rsa-tile"><Icon name="mail" size={16} /><b>Email</b><small>Nodemailer sends new enquiries</small></span>
            </div>
          </div>
        </div>
      </div>

      <ol className="rsa-flow" aria-label="What happens when you open a page">
        {REAL_FLOW.map(([title, text], i) => (
          <li key={title} className={i === step ? 'on' : ''}>
            <span>{String(i + 1).padStart(2, '0')}</span>
            <b>{title}</b>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
