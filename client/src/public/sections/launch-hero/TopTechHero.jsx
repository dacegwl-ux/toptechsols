// Homepage hero: copy and CTAs on the left, four 3D service models around the TopTechSolutions
// box on the right (Showcase). Adapted from the TopTech Launch hero package. The site header
// stays, so the package's own navigation is not used. All texts come from the CMS hero block,
// with the package's original copy as the fallback.
import { Fragment, useEffect, useState } from 'react';
import { motion, MotionConfig, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { SmartLink } from '../../ui/SmartLink.jsx';
import Showcase from './Showcase.jsx';
import logo from './assets/toptech.webp';
import './hero.css';

// Order matches the models in Studio.js and the images in Showcase.jsx.
const services = [
  { name: 'Full-stack development', link: '/services/web-application-development' },
  { name: 'Custom web solutions', link: '/custom-solutions' },
  { name: 'Social media marketing', link: '/services/social-media-management' },
  { name: 'SEO', link: '/services/seo-services' },
];
const ease = [0.18, 0.8, 0.22, 1];
const url = (path) => path;

// "Get online. / Get noticed." — the accent line is drawn in the blue gradient.
function headline(data) {
  const lines = String(data.titleLine || 'Get online. / Get noticed.').split(' / ').map((s) => s.trim()).filter(Boolean);
  const accent = String(data.titleAccent ?? 'Get noticed.').trim();
  const out = lines.map((text) => ({ text, accent: !!accent && text === accent }));
  if (accent && !lines.includes(accent)) out.push({ text: accent, accent: true });
  return out;
}

export function TopTechHero({ id, data = {} }) {
  const initialPreference = !!useReducedMotion();
  const [reduced, setReduced] = useState(initialPreference);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(preference.matches);
    sync();
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);
  // Copy is visible in the server HTML; only a small rise plays on load (no fade, for LCP).
  const enter = (delay) => ({
    initial: reduced ? false : { y: 12 },
    animate: { y: 0 },
    transition: { ease, delay, duration: reduced ? 0 : 0.55 },
  });
  const lines = headline(data);
  const eyebrow = data.eyebrow || 'Development & marketing';
  const paragraph = data.paragraph || 'We build custom websites and web apps, then help customers find you through search and social media.';
  const primary = data.primaryCta?.label ? data.primaryCta : { label: 'Free consultation', url: '/free-consultation' };
  const secondary = data.secondaryCta?.label ? data.secondaryCta : { label: 'View our work', url: '/portfolio' };
  const titleId = `${id || 'hero'}-title`;

  return (
    <MotionConfig reducedMotion="user">
      <div className="tt-hero">
        <section id={id} className="tt-stage" aria-labelledby={titleId}>
          <div className="tt-inner">
            <div className="tt-copy">
              <motion.div {...enter(0)} className="tt-eyebrow">
                <i aria-hidden="true"><b /><b /><b /></i>
                {eyebrow}
              </motion.div>
              <motion.h1 {...enter(0.06)} id={titleId}>
                {lines.map((l, i) => (l.accent ? <span key={i}>{l.text}</span> : <Fragment key={i}>{l.text}{' '}</Fragment>))}
              </motion.h1>
              <motion.p {...enter(0.11)}>{paragraph}</motion.p>
              <motion.div {...enter(0.16)} className="tt-cta">
                <SmartLink to={primary.url} className="tt-primary">
                  {primary.label} <ArrowUpRight size={19} aria-hidden="true" />
                </SmartLink>
                <SmartLink to={secondary.url} className="tt-more">
                  {secondary.label} <ArrowRight size={19} aria-hidden="true" />
                </SmartLink>
              </motion.div>
            </div>
            <Showcase services={services} url={url} reduced={reduced} logo={logo} />
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}

export default TopTechHero;
