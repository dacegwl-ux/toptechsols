import { ArrowRight } from 'lucide-react';
import { Icon } from './Icon.jsx';
import { ARCHITECTURE_STAGES,PROCESS_STEPS } from '../../../../shared/journeyContent.js';
export function ArchitectureDiagram({id,data={}}) {
 const items=data.items ?? ARCHITECTURE_STAGES;
 if(!items.length) return null;
 return <section id={id} className="page-container tts-content-section">{data.heading && <h2 className="section-title">{data.heading}</h2>}{data.intro && <p className="mt-3 text-slate">{data.intro}</p>}<ol className="tts-architecture mt-7">{items.map(({title,text,icon,technology},i)=><li key={i}><Icon name={icon} size={34}/><h3>{title}</h3><p>{text}</p><small>{technology}</small>{i<items.length-1?<ArrowRight className="tts-architecture-arrow" size={18} aria-hidden="true"/>:null}</li>)}</ol></section>;
}
export function ProcessRoadmap({id,data={}}) {
 const items=data.steps ?? PROCESS_STEPS;
 if(!items.length) return null;
 return <section id={id} className="page-container tts-content-section">{data.heading && <h2 className="section-title">{data.heading}</h2>}{data.intro && <p className="text-slate mt-3">{data.intro}</p>}<ol className="tts-roadmap tts-roadmap-detailed mt-8">{items.map(({title,text,icon},i)=><li key={i}><div className="tts-roadmap-icon"><Icon name={icon} size={32}/></div><span className="tts-step-number">{String(i+1).padStart(2,'0')}</span><h3>{title}</h3><p>{text}</p></li>)}</ol></section>;
}
