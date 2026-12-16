import { useRef } from 'react';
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

const splitTech = (value = '') => String(value).split(/\s*[·•|,]\s*/).filter(Boolean);

const ROLE_RULES = [['user', /user|client|customer/i], ['fe', /front|interface|ui/i], ['api', /\bapi\b|integration/i], ['be', /back|server|logic/i], ['db', /data/i], ['cloud', /cloud|host|deploy/i]];
const roleOf = (title = '') => (ROLE_RULES.find(([, re]) => re.test(title)) || [])[0];

// Architecture: how a request really travels. The user's device calls the frontend, the frontend
// calls the API, the backend applies the rules and reads/writes the database; all of it runs inside
// the cloud hosting, deployed from GitHub. Falls back to a simple flow if the stages don't map.
export function ArchitectureFlow({ items }) {
  const ref = useRef(null);
  const anim = useInView(ref);
  const byRole = {};
  items.forEach((item, i) => { const r = roleOf(item.title); if (r && !byRole[r]) byRole[r] = { ...item, n: i + 1 }; });
  const complete = ['user', 'fe', 'api', 'be', 'db', 'cloud'].every((r) => byRole[r]);
  if (!complete) return <SimpleFlow items={items} />;
  const Tier = ({ role, className = '' }) => {
    const { title, text, icon, technology } = byRole[role];
    return (
      <div className={`saf2-tier saf2-${role} ${className}`}>
        <span className="saf2-icon"><Icon name={icon} size={20} /></span>
        <span className="saf2-copy"><b>{title}</b>{text && <small>{text}</small>}</span>
        {technology && <ul className="saf2-tech">{splitTech(technology).map((t) => <li key={t}>{t}</li>)}</ul>}
      </div>
    );
  };
  const cloud = byRole.cloud;
  return (
    <div ref={ref} className={`saf2 saf2-${anim}`}>
      <div className="saf2-users">
        <span className="saf2-label">{byRole.user.title}</span>
        {splitTech(byRole.user.technology || 'Web · Mobile · Desktop').map((d) => (
          <span key={d} className="saf2-device"><Icon name={/mobile|phone/i.test(d) ? 'smartphone' : /desk/i.test(d) ? 'monitor-code' : 'globe'} size={16} />{d}</span>
        ))}
        {byRole.user.text && <small>{byRole.user.text}</small>}
      </div>
      <div className="saf2-cloud">
        <div className="saf2-cloud-head">
          <span><Icon name="cloud" size={16} /><b>{cloud.title}</b>{cloud.text && <small> · {cloud.text}</small>}</span>
          {cloud.technology && <ul className="saf2-tech">{splitTech(cloud.technology).map((t) => <li key={t}>{t}</li>)}</ul>}
        </div>
        <div className="saf2-grid">
          <Tier role="fe" />
          <span className="saf2-link saf2-l1"><i /></span>
          <Tier role="api" />
          <span className="saf2-link saf2-l2"><i /></span>
          <Tier role="be" />
          <span className="saf2-link saf2-down"><i /></span>
          <div className="saf2-trace" aria-hidden="true">
            <span className="saf2-trace-head"><i />Example request</span>
            <code><em>GET</em> /orders<span>{byRole.fe.title}</span><u>12 ms</u></code>
            <code><em>GET</em> /api/orders<span>{byRole.api.title}</span><u>18 ms</u></code>
            <code><em>SQL</em> SELECT … FROM orders<span>{byRole.db.title}</span><u>6 ms</u></code>
            <code className="ok"><em>200</em> OK, page rendered<span /><u>36 ms</u></code>
          </div>
          <Tier role="db" className="saf2-dbtier" />
        </div>
      </div>
      <span className="saf2-entry" aria-hidden="true"><i /></span>
    </div>
  );
}

// Plain fallback when the admin's stages don't map onto the standard tiers.
function SimpleFlow({ items }) {
  return (
    <ol className="saf2-simple">
      {items.map(({ title, text, icon, technology }, i) => (
        <li key={`${title}-${i}`} className="saf2-tier">
          <span className="saf2-icon"><Icon name={icon} size={20} /></span>
          <span className="saf2-copy"><b>{title}</b>{text && <small>{text}</small>}</span>
          {technology && <ul className="saf2-tech">{splitTech(technology).map((t) => <li key={t}>{t}</li>)}</ul>}
        </li>
      ))}
    </ol>
  );
}
