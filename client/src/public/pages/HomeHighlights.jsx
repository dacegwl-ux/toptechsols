import { ArrowRight, Code2, PanelsTopLeft, Database, Layers } from 'lucide-react';
import { useSite } from '../site.jsx';
import { SmartLink } from '../ui/SmartLink.jsx';
import { Picture } from '../ui/Picture.jsx';
import { CompanyCards } from '../sections/CompanyCards.jsx';
import { StackCards } from '../sections/StackCards.jsx';

function AccentHeading({ heading, phrase }) {
  const index = heading.toLowerCase().lastIndexOf(phrase);
  return index < 0 ? heading : <>{heading.slice(0,index)}<span className="tts-home-accent">{heading.slice(index)}</span></>;
}
// About: heading, text and button on the left; the photo on the right is exactly as tall as
// the text column, with a small caption card.
export function CompanyHighlights({ id, data }) {
  const hasPhoto = Boolean(data.image?.media);
  return <section id={id} className="tts-preview-band tts-about-refresh"><div className="page-container">
    <div className={`abx${hasPhoto ? ' has-photo' : ''}`}>
      <div className="abx-copy">
        {data.eyebrow && <p className="eyebrow tts-about-label">{data.eyebrow}</p>}
        <h2 className="section-title"><AccentHeading heading={data.heading || 'Technology built around your business'} phrase="your business" /></h2>
        {data.body && <p className="tts-about-body">{data.body}</p>}
        {data.cta?.label && data.cta?.url && <SmartLink className="btn btn-primary" to={data.cta.url}>{data.cta.label}<ArrowRight size={18}/></SmartLink>}
      </div>
      {hasPhoto && <figure className="abx-visual">
        <Picture media={data.image.media} alt={data.image.alt || ''} sizes="(min-width: 64rem) 46vw, 92vw" imgClassName="abx-photo" />
        <figcaption className="abx-card" aria-hidden="true">
          <span className="abx-card-icon"><Layers size={18}/></span>
          <span><b>Websites, web apps &amp; automation</b><small>Planned around your business, easy to extend</small></span>
        </figcaption>
      </figure>}
    </div>
    {data.points?.length > 0 && <CompanyCards points={data.points}/>}
  </div></section>;
}
const groups = [
  ['Languages', ['javascript','typescript','python','html5','css'], 'languages', 'The languages behind our applications.', Code2],
  ['Frontend', ['react','nextjs','reactrouter','tailwindcss','threejs'], 'frontend', 'Interfaces, interactions, and motion.', PanelsTopLeft],
  ['Backend & databases', ['nodejs','express','mariadb','mysql','mongodb','prisma'], 'backend', 'Server-side APIs, data storage, and access.', Database],
  ['Build, test & deploy', ['figma','vscode','vite','git','github','hostinger','searchconsole'], 'delivery', 'Version control, automated tests, and releases.', Layers],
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
