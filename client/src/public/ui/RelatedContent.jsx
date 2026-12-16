import { CardThumbnail } from './CardThumbnail.jsx';
import { ArrowRight } from 'lucide-react';
import { SmartLink } from './SmartLink.jsx';
import { useSite } from '../site.jsx';
import { isPublicLink } from '../../../../shared/publicVisibility.js';

export function RelatedContent({ path }) {
  const site = useSite();
  const related = (site.relatedContent?.[path] || []).filter(item=>isPublicLink(site,item.path));
  if (!related.length) return null;
  return <section className="page-container tts-content-section" aria-label="Related content"><h2 className="section-title mb-4">Explore related content</h2><div className="tts-link-grid">{related.map(item=><SmartLink key={item.path} to={item.path} className="tts-preview-tile tts-inner-tile"><CardThumbnail topic={`${item.title} ${item.kind}`}/><small>{item.kind}</small><h3>{item.title}</h3><span>Explore details <ArrowRight size={16}/></span></SmartLink>)}</div></section>;
}
