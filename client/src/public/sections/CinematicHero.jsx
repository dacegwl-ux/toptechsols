// Homepage hero: copy and CTAs on the left, the 53-second animated client story on the right.
// The player engine is the framework-free package in /cinematic-hero (hero.js + hero.css), so the
// standalone build and the site share one source. React renders the markup (SSR-safe); the engine
// is loaded and mounted in the browser only, and torn down on unmount.
import { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { SmartLink } from '../ui/SmartLink.jsx';
import { Icon } from '../ui/Icon.jsx';
import '../../../../cinematic-hero/hero.css';
import './cinematic-hero.css';

// Vite fingerprints every frame and hands the engine a path → URL map (no copies in /public).
const ASSET_URLS = import.meta.glob('../../../../cinematic-hero/assets/**/*.{webp,mp3}', { eager: true, query: '?url', import: 'default' });
const ASSETS = Object.fromEntries(Object.entries(ASSET_URLS).map(([path, url]) => [path.split('/cinematic-hero/assets/')[1], url]));

// "Your Challenge. / Our Technology. / Your Success." with the accent line in blue.
// If the accent is not one of the lines it is added as the last line (older CMS copy).
function headlineLines(data) {
  const lines = String(data.titleLine || '').split(' / ').map(s => s.trim()).filter(Boolean);
  const accent = String(data.titleAccent || '').trim();
  const out = lines.map(text => ({ text, accent: !!accent && text === accent }));
  if (accent && !lines.includes(accent)) out.push({ text: accent, accent: true });
  return out;
}

export function CinematicHero({ id, data = {}, trust = [] }) {
  const ref = useRef(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    let destroy = null, cancelled = false;
    root._tthAssets = ASSETS;
    // The player starts once the page has loaded and the browser is idle, so it never competes
    // with the headline and first paint (faster LCP and less blocking on phones).
    const start = () => import('../../../../cinematic-hero/hero.js').then(() => {
      if (!cancelled && window.TopTechCinematicHero) destroy = window.TopTechCinematicHero.mount(root);
    }).catch(err => console.error('[cinematic-hero]', err));
    const idle = (cb) => (window.requestIdleCallback ? window.requestIdleCallback(cb, { timeout: 2500 }) : window.setTimeout(cb, 600));
    let handle = null;
    const onLoad = () => { handle = idle(start); };
    if (document.readyState === 'complete') onLoad(); else window.addEventListener('load', onLoad, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener('load', onLoad);
      if (handle !== null) (window.cancelIdleCallback || window.clearTimeout)(handle);
      destroy?.();
    };
  }, []);

  const lines = headlineLines(data);
  const primary = data.primaryCta?.label ? data.primaryCta : null;
  const secondary = data.secondaryCta?.label ? data.secondaryCta : null;
  const titleId = `${id || 'hero'}-title`;

  return <section ref={ref} id={id} className="tth-hero tts-cine-hero" aria-labelledby={titleId} data-tth-manual=""
    data-consult-url={primary?.url || '/free-consultation'} data-services-url={secondary?.url || '/services'} data-assets="/">
    <div className="tth-hero__inner">
      <div className="tth-hero__copy">
        {data.eyebrow && <p className="tth-hero__eyebrow"><span aria-hidden="true"></span>{data.eyebrow}</p>}
        <h1 className="tth-hero__title" id={titleId}>{lines.map((l, i) => <span key={i} className={l.accent ? 'tth-hero__accent' : undefined}>{l.text}</span>)}</h1>
        {data.paragraph && <p className="tth-hero__lead">{data.paragraph}</p>}
        {(primary || secondary) && <div className="tth-hero__actions">
          {primary && <SmartLink className="tth-btn tth-btn--primary" to={primary.url}>{primary.label}<ArrowRight size={18} aria-hidden="true" /></SmartLink>}
          {secondary && <SmartLink className="tth-btn tth-btn--ghost" to={secondary.url}>{secondary.label}</SmartLink>}
        </div>}
        {data.note && <p className="tts-cine-hero__note">{data.note}</p>}
        {trust.length > 0 && <ul className="tth-hero__trust">{trust.slice(0, 4).map((t, i) => <li key={i}><Icon name={t.icon} size={20} />{t.title}</li>)}</ul>}
      </div>

      <div className="tth-hero__film">
        <figure className="tth-player" aria-roledescription="animated story" aria-label="How TopTechSolutions works: a client brings a business problem, our consultant listens, analyses it, builds and tests a solution, and delivers it.">
          <div className="tth-viewport" tabIndex={-1}>
            <img className="tth-poster" src={ASSETS['poster.webp']} alt="" width="1600" height="1000" fetchPriority="high" decoding="async" />
            <div className="tth-stage" aria-hidden="true"></div>
            <div className="tth-ui" aria-hidden="true">
              <div className="tth-chip-stage"><span className="tth-dot"></span><span data-stage-label="">Stage 01 · Connect</span></div>
            </div>
            <p className="tth-subtitle" aria-live="off"></p>
            <button type="button" className="tth-hit" data-act="play" aria-label="Pause animation"></button>
            <button type="button" className="tth-ctl tth-mute" data-act="sound" aria-pressed="false" aria-label="Turn sound on">
              <svg className="i-off" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg>
              <svg className="i-on" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>
            </button>
          </div>
          <figcaption className="tth-visually-hidden">Animated illustration. Click or tap the picture to pause or play it (or press Space or K); the button in its top-right corner turns the voices on or off.</figcaption>
        </figure>
      </div>
    </div>
  </section>;
}
