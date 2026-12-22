import { Fragment } from 'react';
import { MobileExperts, MobileSection, hasMobileVersion } from '../ui/MobileHome.jsx';
import { CardThumbnail } from '../ui/CardThumbnail.jsx';
import { cardSlotKey } from '../../../../shared/slotKeys.js';
import { RecentProjects } from '../sections/RecentProjects.jsx';
import { ArrowRight } from 'lucide-react';
import { useSite } from '../site.jsx';
import { SmartLink } from '../ui/SmartLink.jsx';
import { TopTechHero } from '../sections/launch-hero/TopTechHero.jsx';
import { SolutionGrid } from '../ui/SolutionGrid.jsx';
import { ArticleList, LeadChoices } from '../sections/leads.jsx';
import { CompanyHighlights, TechnologyHighlights } from './HomeHighlights.jsx';
import { Projects } from '../sections/home.jsx';
import { LinkGrid } from '../sections/more.jsx';
import { SectionBlock } from '../sections/index.jsx';
import { isPublicLink } from '../../../../shared/publicVisibility.js';
import { useMemo } from 'react';
import { ProcessStory } from '../sections/ProcessStory.jsx';
import { buildProcessStory } from '../sections/processStoryContent.js';

const destinations = {about:['Company','/about','user'],team:['Our team','/about','user'],process:['Development process','/process','rocket'],process_roadmap:['Development process','/process','rocket'],tools:['Technology stack','/technology','code'],architecture_diagram:['Technology stack','/technology','code'],packages:['Packages','/packages','layers'],quote:['Start a project','/contact','messages'],faq:['Frequently asked questions','/contact','messages'],audit_tool:['Free website audit','/free-website-audit','search'],consultation_form:['Free consultation','/free-consultation','calendar']};
function Preview({id,data,kind}) {
 const site=useSite(); const [label,to,icon]=destinations[kind];
 if (!isPublicLink(site,to)) return null;
 return <section id={id} className="tts-preview-band"><div className="page-container"><SmartLink to={to} className="tts-preview-tile"><CardThumbnail topic={`${label} ${icon}`} slot={cardSlotKey('homepage-tiles', data.heading || label)}/><h2 className="section-title">{data.heading || label}</h2>{(data.intro || data.eyebrow) && <p>{data.intro || data.eyebrow}</p>}<span>Explore {label.toLowerCase()} <ArrowRight size={15}/></span></SmartLink></div></section>;
}
function HomeProcess({id,data}) {
 const site=useSite();
 const consult=isPublicLink(site,'/free-consultation') ? '/free-consultation' : '/contact';
 const process=isPublicLink(site,'/process') ? '/process' : null;
 const content=useMemo(()=>buildProcessStory({heading:data?.heading,consultHref:consult,processHref:process}),[data?.heading,consult,process]);
 return <ProcessStory id={id} content={content}/>;
}
// Homepage portfolio: the sticky card stage (projects with a cover, featured first, at most four).
function HomeRecentProjects({id,data}) {
 const site=useSite();
 const withCover=site.projects.filter(p=>p.cover);
 const projects=[...withCover.filter(p=>p.featured),...withCover.filter(p=>!p.featured)].slice(0,4);
 const heading=!data.heading||data.heading==='Our Portfolio' ? 'Our Recent Projects' : data.heading;
 if(projects.length<2) return <Projects id={id} data={{...data,heading,limit:3}}/>;
 return <RecentProjects id={id} data={{...data,heading}} projects={projects}/>;
}
export function HomePreview({page,preview=false}) {
 const site=useSite();
 const sections=(page.sections||[]).filter(s=>s.visible!==false);
 const hasHero=sections.some(s=>s.type==='hero');
 // Phones and desktops share one section order. A section with a phone version (MobileHome.jsx)
 // shows that below 48rem and its desktop block above; the others use one block for both.
 const render=(s)=>{
  const {id,type,data}=s;
  if(type==='hero') return <TopTechHero key={id} id={id} data={data}/>;
  if(type==='capabilities' && hasHero) return null;
  if(type==='solution_grid'||type==='services'||type==='services_detail') return isPublicLink(site,'/solutions') ? <SolutionGrid key={id} id={id} data={data}/> : null;
  if(type==='about') return <CompanyHighlights key={id} id={id} data={data}/>;
  if(type==='tools') return <TechnologyHighlights key={id} id={id} data={data}/>;
  if(type==='projects') return isPublicLink(site,'/portfolio') ? <HomeRecentProjects key={id} id={id} data={data}/> : null;
  if(type==='article_list') return isPublicLink(site,'/blog') ? <ArticleList key={id} id={id} data={data}/> : null;
  if(type==='lead_choices') return <LeadChoices key={id} id={id} data={data}/>;
  if(type==='link_grid') return <LinkGrid key={id} id={id} data={data}/>;
  if(type==='process'||type==='process_roadmap') return <HomeProcess key={id} id={id} data={data}/>;
  if(destinations[type]) return <Preview key={id} id={id} data={data} kind={type}/>;
  return <SectionBlock key={id} section={s} preview={preview}/>;
 };
 return <>{!hasHero && <h1 className="page-container section-title py-8">{page.title}</h1>}{sections.map(s=>{
  const block=render(s);
  if(!block) return null;
  if(s.type==='hero') return <Fragment key={s.id}>{block}<div className="mh"><MobileExperts/></div></Fragment>;
  if(!hasHero || !hasMobileVersion(s)) return <Fragment key={s.id}>{block}</Fragment>;
  return <Fragment key={s.id}><div className="tts-desk-only">{block}</div><MobileSection section={s}/></Fragment>;
 })}</>;
}
