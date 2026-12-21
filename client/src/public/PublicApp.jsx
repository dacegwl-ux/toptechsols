import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { LazyMotion } from 'motion/react';
import { loadMotionFeatures } from './ui/loadMotion.js';
import { SiteContext, useSite } from './site.jsx';
import { SocialLogo } from './ui/BrandLogo.jsx';
import { applyHead } from './head.js';
import { Header } from './layout/Header.jsx';
import { Footer } from './layout/Footer.jsx';
import { PageSections } from './sections/index.jsx';

import { LoadError, NotFound, ProjectView, ServiceView, SolutionView } from './pages/views.jsx';
import { HomePreview } from './pages/HomePreview.jsx';
import { AnalyticsConsent } from './ui/AnalyticsConsent.jsx';
import { themeVariables } from '../../../shared/contrast.js';
import { isPublicLink } from '../../../shared/publicVisibility.js';
import { RelatedContent } from './ui/RelatedContent.jsx';
import { publicDestination } from '../../../shared/serviceArchitecture.js';
import { apiPathForRoute, normalizePath, resolveRoute, legacyHomeDestination } from '../../../shared/routes.js';

// Fetches the data for a public path through the REST API (the server uses the same mapping for SSR).
async function loadRoute(pathname, signal) {
  const route = resolveRoute(pathname);
  const apiPath = apiPathForRoute(route);
  if (!apiPath) return { kind: 'notfound' };
  const res = await fetch(apiPath, { signal, cache:'no-store', headers: { Accept: 'application/json' } });
  if (res.status === 404) return { kind: 'notfound' };
  if (!res.ok) throw new Error(`Request failed with status ${res.status}`);
  const data = (await res.json()).data;
  return data;
}

async function loadSite(signal) {
  const response = await fetch('/api/public/site',{signal,cache:'no-store',headers:{Accept:'application/json'}});
  if (response.status===503 && (await response.clone().json().catch(()=>null))?.error?.code==='maintenance') { window.location.reload(); throw new Error('Maintenance mode'); }
  if (!response.ok) throw new Error(`Site request failed: ${response.status}`);
  return (await response.json()).data;
}

export function RouteContent({ route, preview = false }) {
  if (route.kind === 'page' && route.page.slug === 'home') return <HomePreview page={route.page} preview={preview} />;
  if (route.kind === 'page') return <PageSections page={route.page} preview={preview} />;
  if (route.kind === 'solution') return <SolutionView solution={route.solution} />;
  if (route.kind === 'project') return <ProjectView project={route.project} />;
  if (route.kind === 'service') return <ServiceView service={route.service} />;
  return <NotFound />;
}

// Use the verified, CMS-managed WhatsApp number. Never generate a placeholder recipient.
function WhatsAppAction() {
  const site = useSite();
  const { contact } = site;
  const number = String(contact?.whatsapp || '').replace(/\D/g, '');
  const content = <><SocialLogo platform="whatsapp" size={25}/><span>Chat for Quote<small>WhatsApp</small></span></>;
  return /^[1-9]\d{7,14}$/.test(number)
    ? <a className="tts-whatsapp" href={`https://wa.me/${number}?text=${encodeURIComponent('Hello TopTechSolutions, I would like to discuss a project and get a quote.')}`} target="_blank" rel="noopener noreferrer" aria-label="Chat for a quote on WhatsApp">{content}</a>
    : isPublicLink(site,"/contact") ? <Link className="tts-whatsapp" to="/contact" aria-label="Contact us for a quote"><SocialLogo platform="whatsapp" size={25}/><span>Discuss / Get a Quote<small>Contact us</small></span></Link> : null;
}

// Shared chrome (header, main, footer) used by the live site and by the admin preview.
export function SiteFrame({ site, children, mainRef }) {
  const { pathname } = useLocation();
  const isHome = pathname === "/" || pathname === "/home";
  return (
    <SiteContext.Provider value={site}>
      <LazyMotion features={loadMotionFeatures}>
        <div className={`tts-public${isHome ? " tts-home-fluent" : ""}`} style={themeVariables(site.theme)}>
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <Header />
        <main id="main" ref={mainRef} tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
        <WhatsAppAction />
        </div>
      </LazyMotion>
    </SiteContext.Provider>
  );
}

// The public website. The first render uses data embedded by the server (so the HTML is
// complete and indexable); later navigations fetch published content from the API.
export function PublicApp({ initialData }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [site,setSite] = useState(initialData.site);
  const current = `${location.pathname}${location.search}${location.hash}`;
  const target = publicDestination(legacyHomeDestination(current),site.publicRedirects);
  useEffect(() => {
    if (target && target !== current) {
      if (/^\/(?!\/)/.test(target)) navigate(target,{replace:true});
      else window.location.replace(target);
    }
  }, [target,current,navigate]);
  const pathname = normalizePath(target && /^\/(?!\/)/.test(target) ? target : location.pathname);
  const [state, setState] = useState({ path: initialData.path, route: initialData.route });
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const mainRef = useRef(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (pathname === state.path && !failed && attempt === 0) return undefined;
    const controller = new AbortController();
    setLoading(true);
    Promise.all([loadRoute(pathname, controller.signal), loadSite(controller.signal)])
      .then(([route,freshSite]) => {
        setSite(freshSite);
        setFailed(false);
        setState({ path: pathname, route });
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setFailed(true);
        setLoading(false);
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, attempt]);

  useEffect(() => {
    const controller = new AbortController();
    let running = false;
    const refresh = async () => {
      if (running || document.visibilityState === 'hidden') return;
      running = true;
      try {
        const [freshSite,route] = await Promise.all([loadSite(controller.signal),loadRoute(pathname,controller.signal)]);
        if (!controller.signal.aborted) {
          setSite(old=>JSON.stringify(old)===JSON.stringify(freshSite)?old:freshSite);
          setState(old=>old.path===pathname && JSON.stringify(old.route)===JSON.stringify(route)?old:{path:pathname,route});
        }
      } catch { /* Keep the last working page on transient errors. */ }
      finally { running=false; }
    };
    const timer = window.setInterval(refresh,15000);
    window.addEventListener('focus',refresh);
    document.addEventListener('visibilitychange',refresh);
    return ()=>{controller.abort();window.clearInterval(timer);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);};
  },[pathname]);

  useEffect(() => {
    applyHead({ site, route: state.route, path: state.path });
  }, [site, state]);

  // After navigation: scroll to the anchor if there is one, otherwise to the top and move focus to <main>.
  useEffect(() => {
    if (state.path !== pathname) return;
    const hash = location.hash ? decodeURIComponent(location.hash.slice(1)) : '';
    if (hash) {
      const el = document.getElementById(hash);
      if (el) {
        el.scrollIntoView({ block: 'start' });
        return;
      }
    }
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (!hash) {
      window.scrollTo(0, 0);
      mainRef.current?.focus({ preventScroll: true });
    }
  }, [state.path, pathname, location.hash, location.key]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return (
    <SiteFrame site={site} mainRef={mainRef}>
      {loading ? (
        <div role="status" className="fixed inset-x-0 top-0 z-[70] h-1 overflow-hidden bg-ice">
          <div className="h-full w-1/3 animate-pulse bg-blue-strong" />
          <span className="sr-only">Loading page…</span>
        </div>
      ) : null}
      {failed ? <LoadError onRetry={retry} /> : <><RouteContent key={state.path} route={state.route} />{state.route.kind !== 'notfound' && <RelatedContent path={state.path}/>}</>}
      <AnalyticsConsent />
    </SiteFrame>
  );
}
