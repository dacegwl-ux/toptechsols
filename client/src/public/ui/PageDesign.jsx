import { artDescriptions } from '../../../../shared/serviceCards.js';
import { createContext, useContext } from 'react';
import { SmartLink as Link } from './SmartLink.jsx';
import { ArrowRight } from 'lucide-react';
import { Icon } from './Icon.jsx';
import { useSite } from '../site.jsx';
import { SOLUTIONS } from '../../../../shared/solutionCatalog.js';

// Shared page-level design metadata. Content itself remains sourced from published CMS records.
const profiles = {
  solutions: ['solutions', 'software', 'Digital solutions'],
  services: ['services', 'web', 'What we do'],
  'custom-solutions': ['systems', 'software', 'Business systems'],
  industries: ['industries', 'store', 'Industry expertise'],
  portfolio: ['portfolio', 'web', 'Selected work'],
  packages: ['packages', 'software', 'Engagement options'],
  blog: ['editorial', 'seo', 'Knowledge hub'],
  guides: ['editorial', 'seo', 'Practical guides'],
  about: ['company', 'consult', 'About TopTechSolutions'],
  technology: ['technology', 'cloud', 'Engineering capabilities'],
  process: ['process', 'ai', 'How we work'],
  challenges: ['challenges', 'audit', 'Business challenges'],
  'free-website-audit': ['audit', 'audit', 'Free website audit'],
  'free-consultation': ['consultation', 'consult', 'Free consultation'],
  contact: ['contact', 'consult', 'Start a project'],
  privacy: ['legal', null, 'Legal'],
  terms: ['legal', null, 'Legal'],
};
export const PageDesignContext = createContext({ kind: 'general', art: 'web', label: '', slug: '' });
export const usePageDesign = () => useContext(PageDesignContext);

export function pageDesign(page, site) {
  const slug = page.slug;
  const article = (site.articles || []).find(a => a.slug === slug);
  let profile = profiles[slug];
  if (!profile && slug.startsWith('solution-')) {const sol=SOLUTIONS.find(s=>`solution-${s.slug}`===slug);if(sol)profile=['solutions',sol.art,'Digital solutions'];}
  if (!profile && (article || page.category || page.sections?.some(s => s.id === 'article' || (s.id === 'cover' && s.type === 'image_text')))) profile = ['article', 'seo', article?.category || page.category || 'Practical guide'];
  if (!profile && /website-design|website-development|software-development/.test(slug)) profile = ['industry-detail', 'web', 'Industry solutions'];
  if (!profile && /privacy|terms|cookie/.test(slug)) profile = ['legal', null, 'Legal'];
  const [kind, art, label] = profile || ['general', 'web', page.title];
  return {kind, art, label, slug, article, publishedAt:page.publishedAt};
}
export const serviceDesign = (service) => SOLUTIONS.find(s => s.matches.includes(service.slug)) || SOLUTIONS.find(s => s.icon === service.icon);
export function ProductArt({ art = 'web', className = '', priority = false }) {
  return <img className={className} src={`/tts/${art}.svg`} width="360" height="215" alt={artDescriptions[art] || ""} loading={priority?"eager":"lazy"} fetchPriority={priority?"high":undefined} decoding="async"/>;
}
export function HeroActions({ kind }) {
  if (['legal','article','audit','consultation','contact'].includes(kind)) return null;
  return <div className="tts-inner-actions"><Link to="/free-consultation" className="btn btn-primary">Free Consultation <ArrowRight size={17}/></Link><Link to={kind === 'portfolio' ? '/contact' : '/free-website-audit'} className="btn btn-outline">{kind === 'portfolio' ? 'Request a quote' : 'Free Website Audit'}</Link></div>;
}
export function ReadingAside({ slug }) {
  const { articles = [] } = useSite();
  const related = articles.filter(a => a.slug !== slug).slice(0, 3);
  return <aside className="tts-reading-aside" aria-label="Related resources"><div className="tts-aside-card"><p className="eyebrow">Need help?</p><h2>Turn insights into action.</h2><p>Discuss your website or software requirements with our team.</p><Link className="btn btn-primary" to="/free-consultation">Free Consultation <ArrowRight size={16}/></Link><Link className="tts-aside-link" to="/free-website-audit">Free Website Audit <ArrowRight size={15}/></Link></div>{related.length > 0 && <div className="tts-aside-card tts-aside-neutral"><h2>More insights</h2>{related.map(a => <Link className="tts-related-link" key={a.slug} to={`/${a.slug}`}><small>{a.category}</small>{a.title}<ArrowRight size={15}/></Link>)}<Link className="tts-aside-link" to="/blog">Browse all articles <ArrowRight size={15}/></Link></div>}</aside>;
}
export function DetailNextSteps({ title = 'Discuss your requirements' }) {
  return <aside className="tts-aside-card" aria-label="Project enquiry"><Icon name="messages" size={30}/><h2>{title}</h2><p>Tell us your goals and we’ll discuss an appropriate scope, technology and quotation.</p><Link to="/free-consultation" className="btn btn-primary">Free Consultation <ArrowRight size={16}/></Link><Link to="/contact" className="tts-aside-link">Request a custom quote <ArrowRight size={16}/></Link></aside>;
}
