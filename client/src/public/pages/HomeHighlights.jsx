import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Code2, PanelsTopLeft, Database, Layers, Target, TrendingUp } from 'lucide-react';
import { useSite } from '../site.jsx';
import { SmartLink } from '../ui/SmartLink.jsx';
import { Picture } from '../ui/Picture.jsx';
import { CompanyCards, useInView } from '../sections/CompanyCards.jsx';
import { StackCards } from '../sections/StackCards.jsx';

function AccentHeading({ heading, phrase }) {
  const index = heading.toLowerCase().lastIndexOf(phrase);
  return index < 0 ? heading : <>{heading.slice(0,index)}<span className="tts-home-accent">{heading.slice(index)}</span></>;
}
const highlightIcons = [Target, Layers, TrendingUp];
const CYCLE_MS = 5200;

// Highlights as tabs: one is open at a time and they advance on their own while the section is
// on screen (paused on hover/focus). The photo caption follows the open tab.
function HighlightTabs({ items, active, onPick, running }) {
  return <ul className="tab3-list">{items.map((item, i) => {
    const Icon = highlightIcons[i % highlightIcons.length];
    const open = i === active;
    return <li key={i} className={open ? 'is-open' : ''} style={{ '--i': i }}>
      <button type="button" className="tab3-trigger" aria-expanded={open} onClick={() => onPick(i)} onMouseEnter={() => onPick(i)}>
        <span className="tab3-icon" aria-hidden="true"><Icon size={19} strokeWidth={2}/></span>
        <span className="tab3-title">{item.title}</span>
        <span className="tab3-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
      </button>
      <div className="tab3-body"><div>{item.text && <p>{item.text}</p>}</div></div>
      {open && running && <span key={`bar-${active}`} className="tab3-bar" aria-hidden="true" style={{ '--ms': `${CYCLE_MS}ms` }}/>}
    </li>;
  })}</ul>;
}

export function CompanyHighlights({ id, data }) {
  const leadRef = useRef(null);
  const view = useInView(leadRef);
  const highlights = (data.highlights || []).filter(item => item?.title);
  const hasPhoto = Boolean(data.image?.media);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const running = view === 'play' && !paused && highlights.length > 1;
  useEffect(() => {
    if (!running) return undefined;
    const t = setTimeout(() => setActive(a => (a + 1) % highlights.length), CYCLE_MS);
    return () => clearTimeout(t);
  }, [running, active, highlights.length]);
  const current = highlights[active] || highlights[0];
  const CurrentIcon = highlightIcons[active % highlightIcons.length];
  return <section id={id} className="tts-preview-band tts-about-refresh"><div className="page-container">
    <div className={`tts-company-lead tab-lead tab3${hasPhoto ? ' has-photo' : ''} is-${view}`} ref={leadRef}>
      <div className="tts-company-copy">
        {data.eyebrow && <p className="eyebrow tts-about-label">{data.eyebrow}</p>}
        <h2 className="section-title"><AccentHeading heading={data.heading || 'Technology built around your business'} phrase="your business" /></h2>
        {data.body && <p className="tts-about-body">{data.body}</p>}
        {highlights.length > 0 && <div className="tab3-tabs" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
          <HighlightTabs items={highlights} active={active} onPick={setActive} running={running}/>
        </div>}
        {data.cta?.label && data.cta?.url && <SmartLink className="btn btn-primary" to={data.cta.url}>{data.cta.label}<ArrowRight size={18}/></SmartLink>}
      </div>
      {hasPhoto && <div className="tts-about-visual tab3-visual">
        <div className="tab3-photo"><Picture media={data.image.media} alt={data.image.alt || ''} sizes="(min-width: 51rem) 50vw, 92vw" imgClassName="tts-company-lead-photo" /></div>
        <span className="tab3-corner" aria-hidden="true"/>
        {current && <div className="tab3-caption" aria-hidden="true" key={active}>
          <span className="tab3-caption-icon"><CurrentIcon size={18}/></span>
          <span><small>{String(active + 1).padStart(2, '0')} / {String(highlights.length).padStart(2, '0')}</small><b>{current.title}</b></span>
        </div>}
      </div>}
    </div>
    {data.points?.length > 0 && <CompanyCards points={data.points}/>}
  </div></section>;
}
const groups = [
  ['Languages', ['javascript','typescript','python','html5','css'], 'languages', 'The languages behind our applications.', Code2],
  ['Frontend', ['react','nextjs','reactrouter','tailwindcss','threejs'], 'frontend', 'Interfaces, interactions, and motion.', PanelsTopLeft],
  ['Backend & databases', ['nodejs','express','mariadb','mysql','mongodb','postgresql','prisma','mongoose'], 'backend', 'Server-side APIs, data storage, and access.', Database],
  ['Build, test & deploy', ['figma','vscode','vite','git','github','hostinger','vitest','playwright','searchconsole'], 'delivery', 'Version control, automated tests, and releases.', Layers],
];
export function TechnologyHighlights({ id, data }) {
  const {tools=[]}=useSite();
  if(!tools.length)return null;
  const buckets=groups.map(g=>({...{name:g[0],keys:g[1],art:g[2],caption:g[3],Glyph:g[4]},list:tools.filter(t=>g[1].includes(t.logoKey))}));
  const other=tools.filter(t=>!groups.some(g=>g[1].includes(t.logoKey)));
  if(other.length)buckets.push({name:'Other tools',list:other,Glyph:Layers});
  return <section id={id} className="tts-preview-band tts-stack-refresh"><div className="page-container">
    <div className="tts-stack-heading"><div>{data.eyebrow && <p className="eyebrow">{data.eyebrow}</p>}<h2 className="section-title"><AccentHeading heading={data.heading || 'Our technology stack.'} phrase="stack"/></h2>{data.intro && <p className="tts-about-body">{data.intro}</p>}</div><SmartLink to="/technology" className="tts-text-action">Explore our stack <ArrowRight size={16}/></SmartLink></div>
    <StackCards buckets={buckets.filter(b=>b.list.length)}/>
  </div></section>;
}
