import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, CalendarCheck, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useSite } from '../site.jsx';
import { Icon } from './Icon.jsx';
import { CardGallery, challengeGallery, industryGallery, sectionGallery, serviceGallery } from './CardGallery.jsx';
import { challengeSymbol } from './CardSymbol.jsx';
import { Picture } from './Picture.jsx';
import { SmartLink } from './SmartLink.jsx';
import { SocialLogo, ToolLogo } from './BrandLogo.jsx';
import { isPublicLink } from '../../../../shared/publicVisibility.js';
import { SOCIAL_LABELS } from '../../../../shared/constants.js';
import './mobile-home.css';

/*
  Compact homepage for phones (shown below 48rem; the full homepage sections are hidden there).
  Order follows a classic agency mobile layout: "experts in" strip, short intro, solutions as
  two-column icon tiles, a swipeable case study, industries as a tile wall, expertise tabs with
  technology logos, a "ready to get started" call to action and a contact block.
  Everything comes from the CMS: homepage section texts, services, projects, tools and the
  verified contact details. Nothing is shown that is not in the admin.
*/

const TOOL_GROUPS = [
  ['Frontend', ['react', 'nextjs', 'javascript', 'typescript', 'html5', 'css', 'tailwindcss', 'reactrouter', 'threejs', 'vite']],
  ['Backend', ['nodejs', 'express', 'python', 'prisma']],
  ['Databases', ['mariadb', 'mysql', 'mongodb', 'postgresql']],
  ['Tools & hosting', ['github', 'git', 'hostinger', 'searchconsole', 'docker', 'aws']],
];

function Head({ eyebrow, title, dark = false, center = false }) {
  return (
    <div className={`mh-head${dark ? ' is-dark' : ''}${center ? ' is-center' : ''}`}>
      {eyebrow ? <p className="mh-eyebrow"><i aria-hidden="true" />{eyebrow}</p> : null}
      <h2 className="mh-title">{title}</h2>
    </div>
  );
}

function ToolMark({ tool, size = 28 }) {
  return tool.logo ? <img src={tool.logo.thumbUrl} alt="" width={size} height={size} loading="lazy" decoding="async" /> : <ToolLogo logoKey={tool.logoKey} size={size} />;
}

function Experts({ tools }) {
  if (!tools.length) return null;
  const row = [...tools, ...tools];
  return (
    <section className="mh-experts" aria-label="Technologies we work with">
      <p className="mh-experts-label"><span>Experts in</span></p>
      <div className="mh-marquee">
        <ul>
          {row.map((t, i) => (
            <li key={`${t.id}-${i}`} aria-hidden={i >= tools.length ? 'true' : undefined}>
              <ToolMark tool={t} size={22} /><span>{t.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Intro({ about, hero }) {
  const heading = about?.heading || hero?.eyebrow;
  const body = about?.body;
  if (!heading && !body) return null;
  return (
    <section className="mh-intro">
      <h2>{heading}</h2>
      {body ? <p>{body}</p> : null}
      {about?.points?.length ? (
        <div className="mh-mission">
          <p className="mh-mission-label">What we focus on</p>
          <p>{about.points.map((pt) => pt.label || pt.title).filter(Boolean).join(' · ')}</p>
        </div>
      ) : null}
      {about?.points?.some((pt) => sectionGallery(pt.title)) ? (
        <ul className="mh-focus">
          {about.points.filter((pt) => sectionGallery(pt.title)).map((pt) => (
            <li key={pt.title} className="mh-focus-card">
              <CardGallery images={sectionGallery(pt.title)} alt={pt.title} host=".mh-focus-card" />
              <h3>{pt.title}</h3>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

function Solutions({ data, services }) {
  const top = services.filter((s) => !s.parentServiceId);
  if (!top.length) return null;
  return (
    <section className="mh-sec mh-solutions">
      <Head eyebrow={data?.eyebrow || 'What we do'} title={data?.heading || 'Our Services'} />
      <ul className="mh-cards">
        {top.map((s) => {
          const photos = serviceGallery(s.slug);
          return (
            <li key={s.id}>
              <SmartLink to={`/services/${s.slug}`} className="mh-card">
                {photos ? <CardGallery images={photos} alt={s.title} host=".mh-card" /> : <span className="mh-card-ic"><Icon name={s.icon} size={28} /></span>}
                <span className="mh-card-title">{s.title}</span>
              </SmartLink>
            </li>
          );
        })}
      </ul>
      <p className="mh-more"><SmartLink to="/services" className="mh-btn is-outline">View all services <ArrowRight size={16} aria-hidden="true" /></SmartLink></p>
    </section>
  );
}

/*
  Advances an index every `delay` ms while the block is on screen. It stops for good once the
  visitor touches or taps it (they are in control from then on), pauses while it is off screen
  or the tab is hidden, and never runs for visitors who ask for reduced motion.
*/
function useAutoplay(ref, count, delay, onTick) {
  const [stopped, setStopped] = useState(false);
  const tick = useRef(onTick);
  useEffect(() => { tick.current = onTick; });
  useEffect(() => {
    const el = ref.current;
    if (!el || stopped || count < 2) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let visible = false;
    let timer = 0;
    const run = () => {
      window.clearInterval(timer);
      if (visible && !document.hidden) timer = window.setInterval(() => tick.current(), delay);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }, { threshold: 0.35 });
    io.observe(el);
    document.addEventListener('visibilitychange', run);
    const stop = () => setStopped(true);
    el.addEventListener('pointerdown', stop);
    el.addEventListener('keydown', stop);
    return () => {
      window.clearInterval(timer);
      io.disconnect();
      document.removeEventListener('visibilitychange', run);
      el.removeEventListener('pointerdown', stop);
      el.removeEventListener('keydown', stop);
    };
  }, [ref, count, delay, stopped]);
}

function Challenges({ data }) {
  const site = useSite();
  const items = (data?.items || []).filter((it) => it.title && isPublicLink(site, it.url));
  if (!items.length) return null;
  return (
    <section className="mh-sec">
      <Head eyebrow={data.eyebrow} title={data.heading || 'What’s holding your business back?'} />
      <ul className="mh-cards">
        {items.map((it) => {
          const photos = challengeGallery(challengeSymbol(it));
          return (
            <li key={it.title + it.url}>
              <SmartLink to={it.url} className="mh-card">
                {photos ? <CardGallery images={photos} alt={it.title} host=".mh-card" /> : <span className="mh-card-ic"><Icon name={it.icon} size={28} /></span>}
                <span className="mh-card-title">{it.title}</span>
              </SmartLink>
            </li>
          );
        })}
      </ul>
      {data.cta?.label && data.cta?.url ? <p className="mh-more"><SmartLink to={data.cta.url} className="mh-btn is-outline">{data.cta.label} <ArrowRight size={16} aria-hidden="true" /></SmartLink></p> : null}
    </section>
  );
}

// A project's website screenshots, cross-fading while its card is the one on screen.
function CaseSlides({ project, active }) {
  const slides = project.slides;
  const [idx, setIdx] = useState(0);
  const [seen, setSeen] = useState(0);
  useEffect(() => {
    if (!active || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setInterval(() => setIdx((i) => { const n = (i + 1) % slides.length; setSeen((v) => Math.max(v, n)); return n; }), 2600);
    return () => clearInterval(t);
  }, [active, slides.length]);
  return (
    <div className="mh-case-media mh-case-slides">
      {slides.map((s, i) => (i <= seen + 1 ? <Picture key={i} media={s.media} alt={i === idx ? s.alt || `${project.name} website screenshot ${i + 1}` : ''} sizes="92vw" className={i === idx ? 'is-on' : undefined} /> : null))}
    </div>
  );
}

function CaseStudy({ data, projects }) {
  const list = [...projects.filter((p) => p.featured && p.cover), ...projects.filter((p) => !(p.featured && p.cover))];
  const track = useRef(null);
  const box = useRef(null);
  const [at, setAt] = useState(0);
  const go = (i) => { const el = track.current; if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' }); };
  useAutoplay(box, list.length, 5500, () => go((at + 1) % list.length));
  if (!list.length) return null;
  const onScroll = () => {
    const el = track.current;
    if (el) setAt(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
  };
  return (
    <section className="mh-sec mh-case" ref={box}>
      <Head eyebrow={data?.eyebrow || 'Our work'} title="Case Study" dark />
      <div className="mh-case-track" ref={track} onScroll={onScroll} aria-live="off">
        {list.map((p, pi) => (
          <article key={p.id} className="mh-case-card">
            {p.slides?.length > 1 ? <CaseSlides project={p} active={pi === at} /> : <div className="mh-case-media">
              {p.cover ? <Picture media={p.cover} alt={p.coverAlt || `Preview of the ${p.name} website`} sizes="92vw" imgClassName="mh-case-img" /> : <span className="mh-case-initial">{p.name.slice(0, 1)}</span>}
            </div>}
            <div className="mh-case-body">
              <h3>{p.name}</h3>
              {p.category ? <p className="mh-case-cat">{p.category}</p> : null}
              {p.tags?.length ? <ul className="mh-case-tags">{p.tags.slice(0, 5).map((t) => <li key={t}>{t}</li>)}</ul> : null}
              {p.summary ? <p className="mh-case-text">{p.summary}</p> : null}
              <div className="mh-case-actions">
                <SmartLink to={`/portfolio/${p.slug}`} className="mh-btn is-light">View case study <ArrowRight size={15} aria-hidden="true" /></SmartLink>
                {p.liveUrl ? <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="mh-btn is-ghost">Launch website <ArrowUpRight size={15} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a> : null}
              </div>
            </div>
          </article>
        ))}
      </div>
      {list.length > 1 ? (
        <div className="mh-dots" role="group" aria-label="Choose a project">
          {list.map((p, i) => <button key={p.id} type="button" className={i === at ? 'is-on' : ''} aria-label={`Show ${p.name}`} aria-pressed={i === at} onClick={() => go(i)} />)}
        </div>
      ) : null}
      <p className="mh-more"><SmartLink to="/portfolio" className="mh-btn is-light-outline">View all work <ArrowRight size={16} aria-hidden="true" /></SmartLink></p>
    </section>
  );
}

function Industries({ data }) {
  const site = useSite();
  const items = (data?.items || []).filter((it) => it.title && (!it.url || isPublicLink(site, it.url)));
  if (!items.length) return null;
  return (
    <section className="mh-sec mh-industries">
      <Head eyebrow={data.eyebrow || 'Industries'} title={data.heading || 'Industries We Serve'} />
      <ul className="mh-wall">
        {items.map((it) => {
          const photos = industryGallery(it.title);
          const own = !photos && it.image?.media ? <span className="mh-wall-photo"><Picture media={it.image.media} alt={it.image.alt || ''} sizes="45vw" imgClassName="mh-wall-img" /></span> : null;
          const inner = photos ? <><span className="mh-wall-photo"><CardGallery images={photos} alt={it.title} host=".mh-wall-tile" /></span><strong>{it.title}</strong></> : own ? <>{own}<strong>{it.title}</strong></> : <><span className="mh-wall-ic"><Icon name={it.icon} size={22} /></span><strong>{it.title}</strong></>;
          return <li key={it.title}>{it.url ? <SmartLink to={it.url} className="mh-wall-tile">{inner}</SmartLink> : <span className="mh-wall-tile">{inner}</span>}</li>;
        })}
      </ul>
    </section>
  );
}

function Expertise({ tools }) {
  const site = useSite();
  const groups = TOOL_GROUPS.map(([label, keys]) => [label, tools.filter((t) => keys.includes(t.logoKey))]).filter(([, list]) => list.length);
  const known = new Set(TOOL_GROUPS.flatMap(([, keys]) => keys));
  const rest = tools.filter((t) => !known.has(t.logoKey));
  if (rest.length) groups.push(['More', rest]);
  const [tab, setTab] = useState(0);
  const box = useRef(null);
  const strip = useRef(null);
  const show = (i) => {
    setTab(i);
    const btn = strip.current?.children[i];
    if (btn) strip.current.scrollTo({ left: btn.offsetLeft - strip.current.offsetLeft - 16, behavior: 'smooth' });
  };
  useAutoplay(box, groups.length, 3500, () => show((tab + 1) % groups.length));
  if (!groups.length) return null;
  const [, current] = groups[Math.min(tab, groups.length - 1)];
  return (
    <section className="mh-sec mh-expertise" ref={box}>
      <Head eyebrow="Why us" title="Our Expertise" dark />
      <div className="mh-tabs" role="tablist" aria-label="Technology groups" ref={strip}>
        {groups.map(([label], i) => (
          <button key={label} type="button" role="tab" aria-selected={i === tab} className={i === tab ? 'is-on' : ''} onClick={() => show(i)}>{label}</button>
        ))}
      </div>
      <div role="tabpanel">
        <ul className="mh-logos" key={tab}>
          {current.map((t) => <li key={t.id}><ToolMark tool={t} size={30} /><span>{t.label}</span></li>)}
        </ul>
      </div>
      {isPublicLink(site, '/technology') ? <p className="mh-more"><SmartLink to="/technology" className="mh-btn is-light">View our expertise <ArrowRight size={16} aria-hidden="true" /></SmartLink></p> : null}
    </section>
  );
}

function ReadyCta({ data }) {
  const site = useSite();
  const consult = isPublicLink(site, '/free-consultation');
  return (
    <section className="mh-ready">
      <h2>Ready to get started?</h2>
      <p className="mh-ready-lead">{data?.heading || 'Have a project or an idea?'}</p>
      <p>{data?.text || 'Tell us about your idea and explore the right technical approach.'}</p>
      <SmartLink to={consult ? '/free-consultation' : data?.cta?.url || '/contact'} className="mh-btn is-primary"><CalendarCheck size={17} aria-hidden="true" />{consult ? 'Request a meeting' : data?.cta?.label || 'Get in touch'}</SmartLink>
    </section>
  );
}

function ContactBlock() {
  const { brand, contact, social, layout } = useSite();
  const items = [
    contact.email ? { icon: Mail, value: contact.email, href: `mailto:${contact.email}` } : null,
    contact.phone ? { icon: Phone, value: contact.phone, href: `tel:${contact.phone.replace(/[^\d+]/g, '')}` } : null,
    contact.whatsapp ? { icon: MessageCircle, value: contact.whatsapp, href: `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`, external: true } : null,
    contact.location ? { icon: MapPin, value: contact.location } : null,
  ].filter(Boolean);
  return (
    <section className="mh-sec mh-contact">
      <Head eyebrow="Get in touch" title="Contact Us" />
      <p className="mh-contact-name">{brand.name}{brand.tagline ? <span>{brand.tagline}</span> : null}</p>
      {items.length ? (
        <ul className="mh-contact-list">
          {items.map((it) => (
            <li key={it.value}>
              <span className="mh-contact-ic"><it.icon size={18} aria-hidden="true" /></span>
              {it.href ? <a href={it.href} {...(it.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{it.value}</a> : <span>{it.value}</span>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mh-contact-note">{layout.footerBlurb || 'Tell us about your project and we’ll reply with a tailored proposal.'}</p>
      )}
      {social.length ? (
        <ul className="mh-contact-social">
          {social.map((s) => (
            <li key={s.id}><a href={s.url} target="_blank" rel="noopener noreferrer me" aria-label={`${s.label || SOCIAL_LABELS[s.platform] || s.platform} (opens in a new tab)`}><SocialLogo platform={s.platform} size={18} /></a></li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

export function MobileHome({ sections = [] }) {
  const site = useSite();
  const byType = (type, id) => sections.find((s) => s.type === type && (!id || s.id === id) && s.visible !== false)?.data;
  const industries = sections.find((s) => s.type === 'link_grid' && s.visible !== false && /industr/i.test(`${s.id} ${s.data?.heading || ''}`))?.data;
  const services = (site.services || []).filter((s) => isPublicLink(site, `/services/${s.slug}`));
  const tools = site.tools || [];
  return (
    <div className="mh" data-mobile-home="">
      <Experts tools={tools} />
      <Intro about={byType('about')} hero={byType('hero')} />
      <Solutions data={byType('solution_grid')} services={services} />
      <Challenges data={sections.find((s) => s.id === 'business-challenges' && s.visible !== false)?.data} />
      <CaseStudy data={byType('projects')} projects={site.projects || []} />
      <Industries data={industries} />
      <Expertise tools={tools} />
      <ReadyCta data={byType('cta_banner')} />
      <ContactBlock />
    </div>
  );
}
