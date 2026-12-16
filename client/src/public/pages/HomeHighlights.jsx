import { useRef } from 'react';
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
export function CompanyHighlights({ id, data }) {
  const leadRef = useRef(null);
  const view = useInView(leadRef);
  const highlights = (data.highlights || []).filter(item => item?.title);
  const hasPhoto = Boolean(data.image?.media);
  // With a photo, the highlights sit in a navy panel floating over the photo's corner.
  const list = highlights.length > 0 ? <ul className="tab-list">{highlights.map((item, i) => { const Icon = highlightIcons[i % highlightIcons.length]; return <li key={i} style={{ '--i': i }}><span className="tab-icon" aria-hidden="true"><Icon size={20} strokeWidth={2}/></span><div><h3>{item.title}</h3>{item.text && <p>{item.text}</p>}</div></li>; })}</ul> : null;
  return <section id={id} className="tts-preview-band tts-about-refresh"><div className="page-container">
    <div className={`tts-company-lead tab-lead${hasPhoto ? ' tab2' : ''} is-${view}`} ref={leadRef}>
      <div className="tts-company-copy">
        {data.eyebrow && <p className="eyebrow tts-about-label">{data.eyebrow}</p>}
        <h2 className="section-title"><AccentHeading heading={data.heading || 'Technology built around your business'} phrase="your business" /></h2>
        {data.body && <p className="tts-about-body">{data.body}</p>}
        {!hasPhoto && list}
        {data.cta?.label && data.cta?.url && <SmartLink className="btn btn-primary" to={data.cta.url}>{data.cta.label}<ArrowRight size={18}/></SmartLink>}
      </div>
      {hasPhoto && <div className="tts-about-visual tab-visual tab2-visual">
        <div className="tab2-photo"><Picture media={data.image.media} alt={data.image.alt || ''} sizes="(min-width: 51rem) 50vw, 92vw" imgClassName="tts-company-lead-photo" /></div>
        {list && <div className="tab2-panel">{list}</div>}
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
