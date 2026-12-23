import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { useSite } from '../site.jsx';
import { SmartLink } from '../ui/SmartLink.jsx';
import { Wordmark } from '../ui/Logo.jsx';
import { isPublicLink } from '../../../../shared/publicVisibility.js';
import { distinctHeaderLabels } from '../../../../shared/headerNavigation.js';

// Logo + wordmark. Sizes and visibility come from Admin → Settings → Brand.
// An uploaded logo is shown at about 50px tall, so offer its 320px thumbnail as well:
// the browser then downloads about half the bytes instead of the full upload.
function logoSrcSet(media, height) {
  if (!media?.thumbUrl || !media.width || !media.height || media.width <= 320) return {};
  const shown = Math.ceil((height * media.width) / media.height);
  return { srcSet: `${media.thumbUrl} 320w, ${media.url} ${media.width}w`, sizes: `${shown}px` };
}

export function BrandMark({ brand, light = false, footer = false }) {
  const desktop = (footer ? brand.footerLogoHeight : brand.logoHeight) || 44;
  const mobile = footer ? desktop : brand.logoHeightMobile || Math.min(desktop, 40);
  const showName = brand.showName !== false;
  const showTagline = showName && brand.showTagline !== false && brand.tagline;
  const selectedLogo = footer ? (brand.footerLogo || brand.logo) : brand.logo;
  const useNavbarArtwork = !footer && !light && !selectedLogo?.url;
  const useFullNavbarArtwork = useNavbarArtwork && showTagline && String(brand.name || '').toLowerCase() === 'toptechsolutions' && String(brand.tagline || '').trim().toLowerCase() === 'full stack web development';
  if (useFullNavbarArtwork) {
    return <span className="brand-logo tts-navbar-lockup flex items-center" style={{ '--logo-h': `${desktop}px`, '--logo-h-sm': `${mobile}px` }}><img src="/tts-navbar-logo.webp" alt={`${brand.name} — ${brand.tagline}`} width="760" height="133" className="brand-img tts-navbar-logo object-contain" /></span>;
  }
  return (
    <span className="brand-logo flex items-center gap-3" style={{ '--logo-h': `${desktop}px`, '--logo-h-sm': `${mobile}px` }}>
      <img src={useNavbarArtwork ? "/tts-navbar-mark.webp" : (selectedLogo?.url || "/tts-brand.svg")} {...logoSrcSet(useNavbarArtwork ? null : selectedLogo, Math.max(desktop, mobile))} alt={showName ? '' : brand.name} width="100" height="48" className="brand-img tts-brand-img w-auto flex-none object-contain" />
      {showName ? (
        <span className="leading-none">
          <span className="block font-[family-name:var(--font-heading)] text-[1.3rem] font-extrabold tracking-[-0.03em]">
            <Wordmark name={brand.name} light={light} />
          </span>
          {showTagline ? (
            <span
              style={{ marginTop: `${brand.taglineGap ?? 6}px` }}
              className={`${footer ? 'block' : 'hidden 2xl:block'} text-xs font-semibold uppercase tracking-[0.14em] ${light ? 'text-white/80' : 'text-slate'}`}
            >
              {brand.tagline}
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}

export function Brand({ light = false, footer = false }) {
  const { brand } = useSite();
  return <BrandMark brand={brand} light={light} footer={footer} />;
}

// Solutions = what the visitor wants to achieve; Services = what we deliver. Each goal links to
// the matching service page when it exists, otherwise to a fixed page.
const GOALS = [
  ['Get more customers online', /digital marketing/i, '/solutions'],
  ['Rank higher on Google', /seo/i, '/free-website-audit'],
  ['Fix a slow or outdated website', null, '/free-website-audit'],
  ['Sell products online', /e-?commerce/i, '/solutions'],
  ['Automate repetitive work', /automation/i, '/custom-solutions'],
  ['Build software around my business', null, '/custom-solutions'],
  ['Launch a mobile app', /mobile app/i, '/solutions'],
  ['Move my business to the cloud', /cloud/i, '/solutions'],
];
function goalMenu(services) {
  const seen = new Set();
  return GOALS.map(([label, match, fallback]) => {
    const svc = match && services.find(s => match.test(s.title) && !s.parentServiceId);
    return [label, svc ? `/services/${svc.slug}` : fallback];
  }).filter(([label]) => !seen.has(label) && seen.add(label));
}

// 1 — Sticky, keyboard-accessible header with brand, navigation and the quote call to action.
export function Header() {
  const site = useSite();
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef(null);
  const desktopNavRef = useRef(null);
  const [desktopMenu, setDesktopMenu] = useState(null);
  // Kept out of the header menu (their pages stay live and reachable from menus, footer and content).
  const HIDDEN_IN_HEADER = new Set(['company', 'services', 'expertise']);
  const links = distinctHeaderLabels((site.navigation.header || []).filter(item => isPublicLink(site,item.url) && !HIDDEN_IN_HEADER.has(String(item.label || '').trim().toLowerCase())));
  const { headerCtaLabel, headerCtaUrl } = site.layout;
  const menus = { '/solutions': [...goalMenu(site.services || []), ['View all services', '/solutions']], '/services': [['All published services','/services'],...(site.services || []).filter(s=>!(site.services || []).some(p=>p.id===s.parentServiceId)).flatMap(s=>[[s.title,`/services/${s.slug}`],...(site.services || []).filter(child=>child.parentServiceId===s.id).map(child=>[`↳ ${child.title}`,`/services/${child.slug}`])]),['Customized business systems','/custom-solutions']], '/about': [['About us','/about'],['Development process','/process'],['Technology stack','/technology']], '/blog': [['Articles','/blog'],['Website guides','/guides']] }; 

  useEffect(() => {
    setOpen(false);
    setDesktopMenu(null);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (desktopMenu === null) return undefined;
    const onOutside = (event) => {
      if (!desktopNavRef.current?.contains(event.target)) setDesktopMenu(null);
    };
    const onEscape = (event) => {
      if (event.key !== 'Escape') return;
      const trigger = desktopNavRef.current?.querySelector(`[data-dropdown-id="${desktopMenu}"]`);
      if (desktopNavRef.current?.contains(document.activeElement)) trigger?.focus();
      setDesktopMenu(null);
    };
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, [desktopMenu]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const isCurrent = (url) => {
    if (url.includes('#')) return false;
    const path = location.pathname;
    const groups = { '/about': ['/process','/technology'], '/solutions': ['/custom-solutions','/challenges'], '/blog': ['/guides', ...(site.articles || []).map(a=>`/${a.slug}`)] };
    return url === '/' ? path === '/' : path === url || path.startsWith(`${url}/`) || Boolean(groups[url]?.includes(path));
  };

  return (
    <header className="site-header sticky top-0 z-50 bg-white text-navy">
      <div className="page-container flex min-h-[4.5rem] items-center justify-between gap-4 py-2">
        <Link to="/" className="tts-nav-brand min-w-0 rounded-lg xl:flex-none">
          <Brand />
          <span className="sr-only"> — home</span>
        </Link>

        <nav ref={desktopNavRef} aria-label="Main" className="tts-desktop-nav">
          <ul className="flex items-center">
            {links.map((item) => {
              const current = isCurrent(item.url);
              const children = (menus[item.url] || []).filter(([, url]) => isPublicLink(site, url));
              const expanded = desktopMenu === item.id && children.length > 0;
              return (
                <li key={item.id} className={`tts-nav-item${expanded ? ' tts-nav-expanded' : ''}`}
                  onPointerEnter={(event) => { if (event.pointerType === 'mouse') setDesktopMenu(children.length ? item.id : null); }}
                  onPointerLeave={(event) => {
                    if (event.pointerType === 'mouse' && !event.currentTarget.querySelector('.tts-dropdown-panel')?.contains(document.activeElement)) {
                      setDesktopMenu(previous => previous === item.id ? null : previous);
                    }
                  }}
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) setDesktopMenu(previous => previous === item.id ? null : previous);
                  }}>

                  <SmartLink
                    to={item.url}
                    newTab={item.newTab}
                    aria-current={current ? 'page' : undefined}
                    onClick={() => setDesktopMenu(null)}
                    className={`nav-link inline-flex min-h-11 items-center whitespace-nowrap px-1.5 font-[family-name:var(--font-heading)] text-[0.875rem] font-bold 2xl:px-2 2xl:text-[0.875rem] ${current ? 'nav-link-current' : ''}`}
                  >
                    {item.label}
                  </SmartLink>
                  {children.length > 0 && <div className="tts-dropdown">
                    <button type="button" className="tts-dropdown-trigger" data-dropdown-id={item.id}
                      aria-label={`${item.label} submenu`} aria-expanded={expanded} aria-controls={`desktop-submenu-${item.id}`}
                      onClick={() => setDesktopMenu(previous => previous === item.id ? null : item.id)}>
                      <ChevronDown size={15} aria-hidden="true" />
                    </button>
                    <div id={`desktop-submenu-${item.id}`} className="tts-dropdown-panel" hidden={!expanded}>
                      {children.map(([label,url]) => <SmartLink key={url} to={url} onClick={() => setDesktopMenu(null)}>{label}</SmartLink>)}
                    </div>
                  </div>}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex flex-none items-center gap-2">
          {isPublicLink(site,"/free-website-audit") && <Link to="/free-website-audit" className="tts-audit-link tts-nav-audit hidden min-[75rem]:inline-flex">Free Website Audit <ArrowRight size={15} aria-hidden="true" /></Link>}
          {headerCtaLabel && isPublicLink(site,headerCtaUrl) ? (
            <SmartLink to={headerCtaUrl} className="btn btn-primary btn-sm hidden min-[30rem]:inline-flex xl:!min-h-11 xl:!text-[0.9375rem]">
              {headerCtaLabel}
              <ArrowRight size={17} aria-hidden="true" />
            </SmartLink>
          ) : null}
          <button
            ref={toggleRef}
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full border border-line text-navy hover:bg-ice tts-mobile-only"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <m.nav
            id="mobile-menu"
            aria-label="Mobile"
            className="overflow-hidden border-t border-line bg-white tts-mobile-only"
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <ul className="page-container flex flex-col gap-1 py-3">
              {links.map((item) => {
                const current = isCurrent(item.url);
                return (
                  <li key={item.id}>
                    <SmartLink
                      to={item.url}
                      newTab={item.newTab}
                      aria-current={current ? 'page' : undefined}
                      onClick={() => setOpen(false)}
                      className={`flex min-h-12 items-center rounded-xl px-4 font-[family-name:var(--font-heading)] font-extrabold ${current ? 'bg-ice text-blue-strong' : 'hover:bg-ice'}`}
                    >
                      {item.label}
                    </SmartLink>
                    {menus[item.url]?.some(([,url])=>isPublicLink(site,url)) ? <details className="tts-mobile-dropdown"><summary>Explore {item.label.toLowerCase()} <ChevronDown size={14}/></summary>{menus[item.url].filter(([,url])=>isPublicLink(site,url)).map(([label,url])=><SmartLink key={url} to={url} onClick={()=>setOpen(false)}>{label}</SmartLink>)}</details> : null}
                  </li>
                );
              })}
              {isPublicLink(site,"/free-website-audit") && <li><Link to="/free-website-audit" className="flex min-h-12 items-center px-4 text-blue-strong font-bold">Free Website Audit</Link></li>}
              {headerCtaLabel && isPublicLink(site,headerCtaUrl) ? (
                <li className="pt-2">
                  <SmartLink to={headerCtaUrl} onClick={() => setOpen(false)} className="btn btn-primary w-full">
                    {headerCtaLabel}
                    <ArrowRight size={18} aria-hidden="true" />
                  </SmartLink>
                </li>
              ) : null}
            </ul>
          </m.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
