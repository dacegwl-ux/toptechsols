import { ArrowRight } from 'lucide-react';
import { solutionCardVisible } from '../../../../shared/serviceCards.js';
import { isPublicLink } from '../../../../shared/publicVisibility.js';
import { useSite } from '../site.jsx';
import { SmartLink } from './SmartLink.jsx';
import { ServiceMorphGrid, ServiceMorphCarousel } from './ServiceMorphCard.jsx';
import { usePageDesign } from './PageDesign.jsx';
import { SolutionsCatalog } from './SolutionsPage.jsx';

export function SolutionGrid({ id, data = {}, embedded = false }) {
  const site = useSite();
  const design = usePageDesign();
  const services = (site.services || []).filter((service) => solutionCardVisible(service) && isPublicLink(site, `/services/${service.slug}`));
  if (!services.length) return null;

  if (embedded) return <ServiceMorphGrid services={services} />;
  if (design.slug === 'solutions') return <SolutionsCatalog id={id} data={data} />;
  // Homepage: every public service, four at a time, the main four first.
  const all = (site.services || []).filter((service) => isPublicLink(site, `/services/${service.slug}`));
  const grid = <ServiceMorphCarousel services={all} withHelp={isPublicLink(site, '/contact')} />;
  return (
    <section id={id} className="tts-preview-band">
      <div className="page-container">
        {data.eyebrow && <p className="eyebrow">{data.eyebrow}</p>}
        <h2 className="section-title">{data.heading || 'Explore all solutions'}</h2>
        {data.intro && <p className="text-slate mt-2">{data.intro}</p>}
        {grid}
        <p className="mt-8 text-center">
          <SmartLink className="btn btn-outline" to="/services">
            View All Services <ArrowRight size={16} />
          </SmartLink>
        </p>
      </div>
    </section>
  );
}
