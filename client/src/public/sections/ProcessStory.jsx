// Scroll-driven process story for the home page.
// Adapted from the "Dimensional workflow hero" on 21st.dev:
// - JSX instead of TypeScript, styles in process-story.css, site theme + copy.
// - GSAP loads on demand (dynamic import) when the section gets close, so it never
//   weighs on the first page load; until then (and with reduced motion) the section
//   renders as a plain, readable list of chapters.
// - Pins below the sticky site header.
import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  MessageSquare, Check, UserRound, ShieldCheck, Database, GitBranch, LayoutGrid, Settings, Play,
  Target, ClipboardList, Code2, Rocket, Wrench, Search, Layers, Server, LifeBuoy, PenTool, FlaskConical, Plug,
} from 'lucide-react';
import { SmartLink } from '../ui/SmartLink.jsx';
import './process-story.css';

const icons = {
  'message-square': MessageSquare, check: Check, 'user-round': UserRound, 'shield-check': ShieldCheck,
  database: Database, target: Target, clipboard: ClipboardList, code: Code2, rocket: Rocket, wrench: Wrench,
  search: Search, layers: Layers, server: Server, lifebuoy: LifeBuoy, pen: PenTool, flask: FlaskConical, plug: Plug,
};

// Server render + first client render use the same markup; layout effects only run in the browser.
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// Timeline units: intro [0, INTRO), each chapter CHAPTER units, finale starts FINALE_OFFSET into
// the last chapter and holds FINALE_HOLD before the pin releases.
const INTRO = 1;
const CHAPTER = 8;
const FINALE_OFFSET = 7.2;
const FINALE_HOLD = 0.8;

function RichLines({ text }) {
  return text.lines.map((line, i) => {
    const at = text.emphasis ? line.indexOf(text.emphasis) : -1;
    return (
      <Fragment key={i}>
        {i > 0 && <br />}
        {at < 0 ? line : <>{line.slice(0, at)}<em>{text.emphasis}</em>{line.slice(at + text.emphasis.length)}</>}
      </Fragment>
    );
  });
}

function WorkflowPanel({ chapter }) {
  const canvas = useRef(null);
  const wires = useRef(null);
  const gradientId = `flow-gradient-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const { diagram } = chapter;
  const [g0, g1, g2] = diagram.gradient ?? [chapter.color, chapter.color, chapter.color];

  useIsoLayoutEffect(() => {
    const root = canvas.current;
    if (!root) return undefined;
    const update = () => {
      const nodes = [...root.querySelectorAll('.node')];
      const point = (i, side) => {
        const n = nodes[i];
        return {
          x: n.offsetLeft + (side === 'right' ? n.offsetWidth : side === 'left' ? 0 : n.offsetWidth / 2),
          y: n.offsetTop + (side === 'bottom' ? n.offsetHeight : side === 'top' ? 0 : n.offsetHeight / 2),
        };
      };
      const parts = diagram.edges
        .map(({ from, to, out = 'right', in: input = 'left' }) => {
          if (!nodes[from] || !nodes[to]) return '';
          const a = point(from, out), b = point(to, input);
          return out === 'bottom'
            ? `M${a.x} ${a.y} C${a.x} ${(a.y + b.y) / 2},${b.x} ${(a.y + b.y) / 2},${b.x} ${b.y}`
            : `M${a.x} ${a.y} C${(a.x + b.x) / 2} ${a.y},${(a.x + b.x) / 2} ${b.y},${b.x} ${b.y}`;
        });
      const d = parts.filter(Boolean).join(' ');
      wires.current?.querySelectorAll('path[data-wire]').forEach((path) => path.setAttribute('d', d));
      wires.current?.querySelectorAll('path[data-edge]').forEach((path) => path.setAttribute('d', parts[Number(path.dataset.edge)] || 'M0 0'));
    };
    const observer = new ResizeObserver(update);
    observer.observe(root);
    update();
    return () => observer.disconnect();
  }, [diagram]);

  return (
    <>
      <div className="panel-top">
        <span className="panel-mark"><GitBranch /></span>
        <strong>{chapter.name}</strong>
        <span className="panel-tabs" aria-hidden="true"><span className="on">Flow</span><span>Brief</span><span>Timeline</span></span>
        <span className="panel-status"><b />{chapter.panelLabel ?? chapter.status}</span>
        <span className="panel-menu">···</span>
      </div>
      <div className="panel-body">
        <aside className="rail"><LayoutGrid /><GitBranch /><MessageSquare /><span /><Settings /></aside>
        <div className="canvas" ref={canvas}>
          <div className="canvas-caption"><GitBranch />{chapter.tag}</div>
          <div className="canvas-tools" aria-hidden="true"><span>Auto-layout</span><span className="zoom"><i>−</i>100%<i>+</i></span></div>
          <svg className="connections" ref={wires} shapeRendering="geometricPrecision">
            <defs>
              <linearGradient id={gradientId}>
                <stop stopColor={g0} /><stop offset=".5" stopColor={g1} /><stop offset="1" stopColor={g2} />
              </linearGradient>
              {/* soft bloom around the travelling dots */}
              <filter id={`${gradientId}-glow`} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
                <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="b1" />
                <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b2" />
                <feMerge><feMergeNode in="b2" /><feMergeNode in="b1" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>
            <path data-wire className="wire-shadow" />
            <path data-wire className="main-wire" stroke={`url(#${gradientId})`} />
            <path data-wire className="wire-shine" />
            {/* one travelling dot per connection; pathLength=100 makes every dot cross its whole line */}
            <g filter={`url(#${gradientId}-glow)`}>
              {diagram.edges.map(({ from, to }, e) => (
                <g key={e} className="signal-set" data-from={from} data-to={to}>
                  <path data-edge={e} pathLength="100" className="signal-trail" stroke={g1} />
                  <path data-edge={e} pathLength="100" className="signal-halo" stroke={g1} />
                  <path data-edge={e} pathLength="100" className="signal" />
                </g>
              ))}
            </g>
          </svg>
          <div className="nodes">
            {diagram.nodes.map((node, i) => {
              const Icon = icons[node.icon] ?? GitBranch;
              return (
                <div className={`node node-${i}`} data-step={node.step} key={`${node.label}-${i}`}
                  style={{ left: `${node.x}%`, top: `${node.y}%`, '--node-color': node.color }}>
                  <span className="node-plate" />
                  <div className="node-face">
                    <span className="node-glow" />
                    <span className="node-shine" />
                    <div className="node-icon"><Icon /></div>
                    <strong>{node.label}</strong>
                    <small>{node.caption}</small>
                  </div>
                  {['left', 'right', 'top', 'bottom'].map((side) => (
                    <span key={side} className={`port ${side}`}
                      hidden={!diagram.edges.some(({ from, to, out = 'right', in: input = 'left' }) =>
                        (from === i && out === side) || (to === i && input === side))} />
                  ))}
                </div>
              );
            })}
          </div>
          <p className="diagram-note">{diagram.note}</p>
        </div>
      </div>
      <div className="panel-bottom">
        <span><ShieldCheck />{chapter.status}</span>
        <span>{chapter.footerLabel}</span>
        <span className="run-mark"><Play /></span>
      </div>
    </>
  );
}

// Illustrative code for the "Design & build" panel: [text, colour] tokens per line.
const CODE_LINES = [
  [['export default function', 'purple'], [' '], ['HomePage', 'blue'], ['() {']],
  [['  '], ['const', 'purple'], [' leads = '], ['useEnquiries', 'blue'], ['();']],
  [['  '], ['return', 'purple'], [' (']],
  [['    <'], ['Layout', 'gold'], ['>']],
  [['      <'], ['Hero', 'gold'], [' cta='], ['"Get a quote"', 'blue'], [' />']],
  [['      <'], ['Services', 'gold'], [' />']],
  [['      <'], ['ContactForm', 'gold'], [' onSubmit={leads.create} />']],
  [['    </'], ['Layout', 'gold'], ['>']],
  [['  );']],
  [['}']],
];

function DevelopmentPanel({ chapter }) {
  const site = chapter.finishedSite;
  return (
    <>
      <div className="panel-top"><span className="panel-mark"><Code2 /></span><strong>{chapter.name}</strong><span className="panel-status"><b />{chapter.status}</span></div>
      <div className="build-scenes">
        <section className="build-scene data-scene">
          <div className="build-label">DESIGN <span>{chapter.tag}</span></div>
          <h3>{chapter.title.join(' ')}</h3>
          <div className="db-toolbar"><b>{chapter.name}</b><span>{chapter.status}</span></div>
          <table>
            <thead><tr><th>Step</th><th>What happens</th></tr></thead>
            <tbody>{chapter.steps.map((step, index) => <tr key={`${step.title}-${index}`}><td>{step.title}</td><td>{step.body}</td></tr>)}</tbody>
          </table>
        </section>
        <section className="build-scene code-scene">
          <div className="build-label">DEVELOPMENT <span>Illustrative code</span></div>
          <div className="code-tab">HomePage.jsx <span>React</span></div>
          <pre className="code-editor"><code>
            {CODE_LINES.map((line, n) => (
              <span className="code-line" key={n}>
                <span className="ln" aria-hidden="true">{n + 1}</span>
                {line.map(([text, cls], k) => (
                  <span key={k} className={cls ? `code-${cls}` : undefined}>
                    {[...text].map((ch, c) => <span className="ch" key={c}>{ch}</span>)}
                  </span>
                ))}
                {'\n'}
              </span>
            ))}
          </code></pre>
        </section>
        <section className="build-scene frontend-scene">
          <div className="build-label">FINISHED WEBSITE <span>{site?.label ?? 'Your finished site'}</span></div>
          {site ? <img src={site.src} alt={site.alt} width={site.width} height={site.height} loading="lazy" decoding="async" /> : (
            <div className="site-mock"><div className="site-mock-nav"><i /><span /><span /><span /></div><div className="site-mock-hero"><span /><span /><span /><b /></div><div className="site-mock-cards"><span /><span /><span /></div></div>
          )}
        </section>
      </div>
      <div className="panel-bottom"><span><ShieldCheck />{chapter.footer}</span></div>
    </>
  );
}

/**
 * Builds the pinned GSAP timeline. Runs inside a gsap.context (so every tween/trigger it makes
 * is reverted together) and returns its own cleanup.
 */
function setupStory({ gsap, ScrollTrigger, element, content, motion, refs, setGeometryRevision }) {
  const { timeline, position, restorePosition, stableProgress, stableActive, resizeProgress, rebuilding } = refs;
  const chapters = content.chapters;
  const count = chapters.length;
  const viewportsPerChapter = motion.viewportsPerChapter;
  const maxChapterScroll = motion.maxChapterScroll;
  const scrub = motion.scrub;
  const finaleAt = INTRO + (count - 1) * CHAPTER + FINALE_OFFSET;
  const timeFor = (tl, at) => (at < 0 ? 0 : at >= count ? finaleAt + 0.85 : tl.labels[`flow-${at}`]);

  const viewport = element.querySelector('.viewport');
  const scene = element.querySelector('.scene');
  const headerOffset = () => Math.round(document.querySelector('.site-header')?.getBoundingClientRect().height || 0);
  let panelFit = 0.85, stageY = 0.45, layout = 'desktop';
  let fittedWidth = 0, fittedHeight = 0, fittedCopyBottom = 0, fittedWindowWidth = 0, fittedWindowHeight = 0, fittedHeader = 0;
  // In hero mode the intro is gone before any panel is centred, so only chapter copy limits the panel size.
  const copySelector = element.classList.contains('is-hero') ? '.flow-copy' : '.intro,.flow-copy';
  const copyBottom = () => Math.max(...Array.from(element.querySelectorAll(copySelector), (copy) => copy.offsetTop + copy.offsetHeight));

  const fitScene = () => {
    fittedHeader = headerOffset();
    element.style.setProperty('--story-top', `${fittedHeader}px`);
    const width = element.clientWidth;
    const height = window.innerHeight - fittedHeader;
    layout = height < 500 ? 'short' : width <= 900 ? 'phone' : 'desktop';
    element.dataset.layout = layout;
    const sceneHeight = viewport.clientHeight;
    fittedWidth = width; fittedHeight = sceneHeight;
    fittedWindowWidth = window.innerWidth; fittedWindowHeight = window.innerHeight;
    fittedCopyBottom = copyBottom();
    if (layout === 'phone') {
      const top = fittedCopyBottom + 35;
      const bottom = sceneHeight - 90;
      panelFit = Math.max(0.2, Math.min((width * 0.85) / 800, (bottom - top) / 470, 0.75));
      stageY = Math.min(sceneHeight - 90 - 235 * panelFit, Math.max(top + 235 * panelFit, sceneHeight * 0.61)) / sceneHeight;
    } else if (layout === 'short') {
      panelFit = Math.min((width * 0.48) / 800, (sceneHeight - 100) / 470);
      stageY = 0.43;
    } else {
      panelFit = width < 1100 ? 0.65 : 0.85;
      stageY = 0.45;
    }
    element.style.setProperty('--panel-fit', String(panelFit));
    element.style.setProperty('--stage-y', `${stageY * 100}%`);
  };
  fitScene();

  const media = gsap.matchMedia(element);
  const sections = [...element.querySelectorAll('.service-chapter')];
  let scaleFrame = 0;
  const resize = new ResizeObserver(() => {
    cancelAnimationFrame(scaleFrame);
    scaleFrame = requestAnimationFrame(() => {
      sections.forEach((section) => {
        const width = section.querySelector('.stage')?.clientWidth ?? section.clientWidth;
        const scale = String(Math.min(1, width / 800));
        if (section.style.getPropertyValue('--panel-scale') !== scale) section.style.setProperty('--panel-scale', scale);
      });
    });
  });
  sections.forEach((section) => resize.observe(section.querySelector('.stage')));

  media.add({ motion: '(prefers-reduced-motion: no-preference)' }, (context) => {
    const animated = context.conditions?.motion;
    element.classList.toggle('simple', !animated);
    element.classList.remove('booting');
    if (!animated) return undefined;
    fitScene();

    const panels = [...element.querySelectorAll('.flow-panel')];
    const copies = [...element.querySelectorAll('.flow-copy')];
    const stages = [...element.querySelectorAll('.stage')];
    const nav = [...element.querySelectorAll('.chapter-nav button')];
    const mid = (count - 1) / 2;
    const midIndex = Math.round(mid);
    const stageAt = (left, top) => ({
      x: (_, el) => scene.clientWidth * left - el.offsetLeft,
      y: (_, el) => scene.clientHeight * top - el.offsetTop,
    });

    gsap.set(stages, { xPercent: -50, yPercent: -50, x: 0, y: 0 });
    gsap.set(panels, { xPercent: -50, yPercent: -50, transformPerspective: 1500, transformOrigin: '50% 50%' });
    panels.forEach((p, i) => gsap.set(p, {
      x: layout === 'desktop' ? 60 + (i - mid) * (scene.clientWidth < 1100 ? 120 : 230) : (i - mid) * Math.min(40, scene.clientWidth * 0.08),
      y: layout === 'desktop' ? 35 + (i === midIndex ? -10 : 35) : (i === midIndex ? -6 : 10),
      z: -i * 100, rotationY: -32, rotationX: 12, rotationZ: -3,
      scale: layout === 'desktop' ? (scene.clientWidth < 1100 ? 0.52 : 0.68) : panelFit * 0.8,
      autoAlpha: i === 0 ? 1 : 0.9, zIndex: count - i,
    }));
    // Keep the fanned deck inside the viewport.
    for (let pass = 0; pass < 3 && count > 1; pass++) {
      const overflow = (panels[count - 1].getBoundingClientRect().right - viewport.getBoundingClientRect().right) + (layout === 'desktop' ? 40 : 12);
      if (overflow <= 1) break;
      panels.forEach((p, i) => gsap.set(p, { x: `-=${(overflow * i) / (count - 1)}` }));
    }
    gsap.set(copies, { autoAlpha: 0, y: 20 });
    gsap.set('.flow-finale', { autoAlpha: 0, y: 30 });
    chapters.forEach((chapter, i) => {
      if (chapter.kind !== 'build') return;
      const scenes = panels[i].querySelectorAll('.build-scene');
      gsap.set(scenes, { autoAlpha: 0, x: 35 });
      gsap.set(scenes[0], { autoAlpha: 1, x: 0 });
    });

    const tl = gsap.timeline({
      defaults: { ease: 'sine.inOut' },
      onUpdate() {
        if (!rebuilding.current && element.clientWidth === fittedWidth && viewport.clientHeight === fittedHeight) {
          stableProgress.current = this.progress();
          stableActive.current = !!this.scrollTrigger?.isActive;
        }
        const time = this.time();
        const active = time < INTRO - 0.3 || time >= finaleAt ? -1 : Math.min(count - 1, Math.max(0, Math.floor((time - INTRO) / CHAPTER)));
        position.current = time >= finaleAt ? count : active;
        nav.forEach((button, i) => {
          button.classList.toggle('active', i === active);
          if (i === active) button.setAttribute('aria-current', 'step');
          else button.removeAttribute('aria-current');
        });
        copies.forEach((copy, i) => copy.setAttribute('aria-hidden', String(i !== active)));
      },
      scrollTrigger: {
        trigger: element.querySelector('.experience-section'),
        start: () => `top top+=${headerOffset()}`,
        end: () => `+=${Math.min(viewport.clientHeight * viewportsPerChapter, maxChapterScroll) * count}`,
        pin: viewport,
        scrub,
        invalidateOnRefresh: true,
      },
    });
    timeline.current = tl;

    const deckAfterIntro = element.classList.contains('is-hero') && layout === 'phone';
    if (deckAfterIntro) gsap.set(stages, { autoAlpha: 0 });
    tl.to('.intro', { autoAlpha: 0, y: -40, duration: 0.65 }, 0)
      .to(stages, { ...stageAt(layout === 'phone' ? 0.5 : layout === 'short' ? 0.75 : 0.67, stageY), duration: 1 }, 0);
    if (deckAfterIntro) tl.to(stages, { autoAlpha: 1, duration: 0.6 }, 0.35);
    if (element.classList.contains('is-hero')) {
      // Hero intro owns the screen; the chapter tabs arrive with the first chapter.
      gsap.set('.chapter-nav', { autoAlpha: 0 });
      tl.to('.chapter-nav', { autoAlpha: 1, duration: 0.4 }, 0.5);
    }

    chapters.forEach((chapter, i) => {
      const t = INTRO + i * CHAPTER;
      tl.addLabel(`flow-${i}`, t + 0.6);
      panels.forEach((panel, j) => tl.to(panel, {
        x: j === i ? 0 : j < i ? -580 : 530,
        y: j === i ? 0 : 40,
        z: j === i ? 50 : -500,
        rotationY: j === i ? -8 : j < i ? 35 : -35,
        rotationX: j === i ? 5 : 12,
        rotationZ: 0,
        scale: () => (j === i ? panelFit : panelFit * 0.74),
        autoAlpha: j === i ? 1 : 0,
        zIndex: j === i ? 10 : 1,
        duration: 1,
      }, t - 0.7));
      tl.to(copies[i], { autoAlpha: 1, y: 0, duration: 0.55 }, t);
      const items = copies[i].querySelectorAll('li');

      if (chapter.kind === 'build') {
        const scenes = [...panels[i].querySelectorAll('.build-scene')];
        // Scene starts (design → code → finished site); the code scene gets room to type itself out.
        const starts = [0.35, 1.9, 5.0];
        scenes.forEach((scn, j) => {
          const at = t + (starts[j] ?? 0.35 + j * 1.08);
          if (j > 0) tl.to(scenes[j - 1], { autoAlpha: 0, x: -35, duration: 0.35 }, at).to(scn, { autoAlpha: 1, x: 0, duration: 0.45 }, at + 0.1);
          if (items[j]) tl.to(items[j], { opacity: 1, duration: 0.3 }, at);
        });
        // Typewriter: reveal the code character by character while scrolling (reverses when scrolling back).
        const chars = [...panels[i].querySelectorAll('.code-scene .ch')];
        if (chars.length) {
          let shown = -1;
          const reveal = (count) => {
            const n = Math.round(count);
            if (n === shown) return;
            chars.forEach((ch, k) => { ch.classList.toggle('on', k < n); ch.classList.toggle('caret', k === n - 1 || (n === 0 && k === 0)); });
            shown = n;
          };
          const typing = { n: 0 };
          reveal(0);
          tl.to(typing, { n: chars.length, duration: 2.4, ease: 'none', onUpdate: () => reveal(typing.n) }, t + 2.3);
        }
      } else {
        // Relay: a card lifts and settles back; only then do glowing dots travel along the line(s)
        // into the next card, which lifts as they arrive — and so on through the board.
        const sets = [...panels[i].querySelectorAll('.signal-set')];
        gsap.set(sets, { opacity: 0 });
        const nodes = [...panels[i].querySelectorAll('.node')]
          .map((node, k) => ({ node, k, step: Number(node.dataset.step) || 0 }))
          .sort((a, b) => a.step - b.step || a.k - b.k);
        const RISE = 0.42, HOLD = 0.08, SETTLE = 0.42, DOT = 0.5, GAP = 0.06;
        const firstOfStep = new Map();
        let at = t + 0.4;
        nodes.forEach(({ node, k, step }, n) => {
          const incoming = sets.filter((set) => Number(set.dataset.to) === k);
          if (n > 0 && incoming.length) {
            const go = at;
            tl.set(incoming, { opacity: 1 }, go)
              .fromTo(incoming.flatMap((set) => [...set.querySelectorAll('.signal,.signal-halo')]), { strokeDashoffset: 0 }, { strokeDashoffset: -100, duration: DOT, ease: 'sine.inOut', immediateRender: false }, go)
              .fromTo(incoming.map((set) => set.querySelector('.signal-trail')), { strokeDashoffset: 16 }, { strokeDashoffset: -84, duration: DOT, ease: 'sine.inOut', immediateRender: false }, go)
              .set(incoming, { opacity: 0 }, go + DOT);
            at += DOT - 0.04;
          }
          if (!firstOfStep.has(step)) firstOfStep.set(step, at);
          const face = node.querySelector('.node-face');
          const glow = node.querySelector('.node-glow');
          const plate = node.querySelector('.node-plate');
          const shine = node.querySelector('.node-shine');
          // a glossy highlight sweeps across the glass as the tile lifts
          if (shine) tl.fromTo(shine, { xPercent: -160 }, { xPercent: 160, duration: RISE + HOLD + 0.2, ease: 'sine.inOut', immediateRender: false }, at);
          tl.to(face, { y: -22, z: 28, scale: 1.07, duration: RISE, ease: 'power2.out' }, at)
            .to(glow, { opacity: 1, duration: RISE, ease: 'power2.out' }, at)
            .to(plate, { opacity: 0.3, scale: 0.92, y: 10, duration: RISE, ease: 'power2.out' }, at)
            .to(face, { y: 0, z: 0, scale: 1, duration: SETTLE, ease: 'sine.inOut' }, at + RISE + HOLD)
            .to(glow, { opacity: 0, duration: SETTLE, ease: 'sine.inOut' }, at + RISE + HOLD)
            .to(plate, { opacity: 0, scale: 1, y: 0, duration: SETTLE, ease: 'sine.inOut' }, at + RISE + HOLD);
          at += RISE + HOLD + SETTLE + GAP;
        });
        chapter.steps.forEach((_, j) => {
          if (items[j] && firstOfStep.has(j)) tl.to(items[j], { opacity: 1, duration: 0.3 }, firstOfStep.get(j));
        });
      }
      tl.to(copies[i], { autoAlpha: 0, y: -20, duration: 0.4 }, t + CHAPTER - 0.85);
    });

    tl.to(stages, { ...stageAt(0.5, 0.48), duration: 1.1 }, finaleAt)
      .to('.chapter-nav,.scroll-hint', { autoAlpha: 0, duration: 0.5 }, finaleAt);
    panels.forEach((p, i) => tl.to(p, {
      x: () => (i - mid) * Math.min(320, scene.clientWidth * 0.25),
      y: i === midIndex ? 145 : -95,
      z: -200,
      scale: () => (layout === 'desktop' ? 0.57 : panelFit * 0.8),
      rotationY: (i - mid) * -12, rotationX: 5, rotationZ: (i - mid) * 2,
      autoAlpha: 0.16, duration: 1.1,
    }, finaleAt));
    tl.to('.flow-finale', { autoAlpha: 1, y: 0, duration: 0.85 }, finaleAt + 0.55).to({}, { duration: FINALE_HOLD });

    const trigger = tl.scrollTrigger;
    let resumeProgress = null;
    const rememberProgress = () => {
      resumeProgress = !rebuilding.current && element.clientWidth === fittedWidth && viewport.clientHeight === fittedHeight && stableActive.current ? stableProgress.current : null;
    };
    const restoreProgress = () => {
      if (resumeProgress === null) return;
      const progress = resumeProgress;
      resumeProgress = null;
      window.scrollTo({ top: trigger.start + progress * (trigger.end - trigger.start), behavior: 'instant' });
    };
    ScrollTrigger.addEventListener('refreshInit', rememberProgress);
    ScrollTrigger.addEventListener('refresh', restoreProgress);

    return () => {
      element.classList.add('simple');
      ScrollTrigger.removeEventListener('refreshInit', rememberProgress);
      ScrollTrigger.removeEventListener('refresh', restoreProgress);
      timeline.current = null;
      copies.forEach((c) => c.removeAttribute('aria-hidden'));
      nav.forEach((n) => { n.classList.remove('active'); n.removeAttribute('aria-current'); });
    };
  });

  let mounted = true;
  let rebuildTimer;
  const scheduleRebuild = () => {
    if (!mounted || element.classList.contains('simple')) return;
    if (!rebuilding.current) resizeProgress.current = stableActive.current ? stableProgress.current : null;
    rebuilding.current = true;
    clearTimeout(rebuildTimer);
    rebuildTimer = setTimeout(() => { if (mounted) setGeometryRevision((r) => r + 1); }, 120);
  };
  const viewportResize = new ResizeObserver(() => {
    if (Math.abs(element.clientWidth - fittedWidth) > 1 || Math.abs(viewport.clientHeight - fittedHeight) > 1) scheduleRebuild();
  });
  viewportResize.observe(element);
  viewportResize.observe(viewport);
  // Phone browsers resize the window when the address bar slides; only react to real changes
  // in width, or height changes big enough to be a rotation / split screen.
  const browserResize = () => {
    if (Math.abs(window.innerWidth - fittedWindowWidth) > 1 || Math.abs(window.innerHeight - fittedWindowHeight) > 140 || Math.abs(headerOffset() - fittedHeader) > 1) scheduleRebuild();
  };
  window.addEventListener('resize', browserResize);
  window.addEventListener('orientationchange', scheduleRebuild);

  let frame = 0;
  if (resizeProgress.current !== null) {
    const progress = resizeProgress.current;
    resizeProgress.current = null;
    restorePosition.current = null;
    frame = requestAnimationFrame(() => {
      if (!mounted) return;
      ScrollTrigger.refresh();
      const tl = timeline.current;
      const trigger = tl?.scrollTrigger;
      if (tl && trigger) {
        trigger.scroll(trigger.start + progress * (trigger.end - trigger.start));
        tl.progress(progress);
        stableProgress.current = progress;
        stableActive.current = trigger.isActive;
      }
      rebuilding.current = false;
    });
  } else if (restorePosition.current !== null) {
    const at = restorePosition.current;
    restorePosition.current = null;
    frame = requestAnimationFrame(() => {
      if (!mounted) return;
      ScrollTrigger.refresh();
      const tl = timeline.current, trigger = tl?.scrollTrigger;
      if (tl && trigger) window.scrollTo({ top: trigger.start + (timeFor(tl, at) / tl.duration()) * (trigger.end - trigger.start), behavior: 'instant' });
      rebuilding.current = false;
    });
  } else rebuilding.current = false;

  document.fonts?.ready.then(() => {
    if (!mounted) return;
    if (Math.abs(copyBottom() - fittedCopyBottom) > 1) scheduleRebuild();
    else ScrollTrigger.refresh();
  });

  return () => {
    if (!rebuilding.current && timeline.current && restorePosition.current === null) restorePosition.current = position.current;
    mounted = false;
    clearTimeout(rebuildTimer);
    cancelAnimationFrame(frame);
    cancelAnimationFrame(scaleFrame);
    resize.disconnect();
    viewportResize.disconnect();
    window.removeEventListener('resize', browserResize);
    window.removeEventListener('orientationchange', scheduleRebuild);
    media.revert();
  };
}

// Smooth wheel scrolling (desktop / precise pointers only; touch keeps native momentum).
let lenis = null;
const wantsSmoothWheel = () => typeof window !== 'undefined'
  && window.matchMedia('(pointer: fine)').matches
  && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
async function startLenis(gsap, ScrollTrigger) {
  if (lenis || !wantsSmoothWheel()) return null;
  const { default: Lenis } = await import('lenis');
  if (lenis) return null;
  const instance = new Lenis({ lerp: 0.075, wheelMultiplier: 0.9, smoothWheel: true, allowNestedScroll: true });
  const raf = (time) => instance.raf(time * 1000);
  instance.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  lenis = instance;
  return () => {
    gsap.ticker.remove(raf);
    gsap.ticker.lagSmoothing(500, 33);
    instance.destroy();
    if (lenis === instance) lenis = null;
  };
}

let gsapPromise = null;
const loadGsap = () => (gsapPromise ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([g, st]) => {
  const gsap = g.gsap || g.default;
  const ScrollTrigger = st.ScrollTrigger || st.default;
  gsap.registerPlugin(ScrollTrigger);
  return { gsap, ScrollTrigger };
}));

/**
 * @param {{ id?: string, content: object, motion?: object, className?: string }} props
 * content: { ariaLabel, intro:{eyebrow,title:{lines,emphasis},description[],cta}, chapters[], finale:{eyebrow,title,cta:{label,href},secondary?}, navLabel, footer:{disclaimer,scrollHint} }
 */
export function ProcessStory({ id, content, motion: motionProp, className = '', hero = false }) {
  const TitleTag = hero ? 'h1' : 'h2';
  const instanceId = `story-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const chapters = content.chapters;
  const count = chapters.length;
  const motion = {
    viewportsPerChapter: Math.max(0.5, motionProp?.viewportsPerChapter ?? 3.2),
    maxChapterScroll: Math.max(400, motionProp?.maxChapterScroll ?? 2900),
    scrub: Math.max(0, motionProp?.scrub ?? 1.4),
  };
  const finaleAt = INTRO + (count - 1) * CHAPTER + FINALE_OFFSET;

  const root = useRef(null);
  const refs = {
    timeline: useRef(null),
    position: useRef(-1),
    restorePosition: useRef(null),
    stableProgress: useRef(0),
    stableActive: useRef(false),
    resizeProgress: useRef(null),
    rebuilding: useRef(false),
  };
  const [geometryRevision, setGeometryRevision] = useState(0);
  const [near, setNear] = useState(hero);
  const stopLenis = useRef(null);
  useEffect(() => () => { stopLenis.current?.(); stopLenis.current = null; }, []);

  // Only fetch GSAP once the section is within ~1.5 screens.
  useEffect(() => {
    const el = root.current;
    if (!el || near) return undefined;
    if (!('IntersectionObserver' in window)) { setNear(true); return undefined; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setNear(true); io.disconnect(); }
    }, { rootMargin: '150% 0px 150% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  useIsoLayoutEffect(() => {
    if (!near || !count || !root.current) return undefined;
    let cancelled = false;
    let ctx = null;
    const element = root.current;
    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      startLenis(gsap, ScrollTrigger).then((stop) => { if (!stop) return; if (cancelled) stop(); else stopLenis.current = stop; });
      // Switching from the reading layout to the pinned one changes the page height. If the
      // visitor is already below the section (e.g. jumped to #faq), keep what they see in place.
      const anchor = element.nextElementSibling;
      const before = anchor && anchor.getBoundingClientRect().top < 0 ? anchor.getBoundingClientRect().top : null;
      ctx = gsap.context(() => setupStory({ gsap, ScrollTrigger, element, content, motion, refs, setGeometryRevision }), element);
      if (before !== null) {
        ScrollTrigger.refresh();
        const after = anchor.getBoundingClientRect().top;
        if (Math.abs(after - before) > 1) window.scrollBy({ top: after - before, behavior: 'instant' });
      }
    });
    return () => { cancelled = true; ctx?.revert(); };
  }, [near, content, geometryRevision]);

  const scrollToPosition = (at, behavior) => {
    const tl = refs.timeline.current, trigger = tl?.scrollTrigger;
    if (tl && trigger) {
      const time = at < 0 ? 0 : at >= count ? finaleAt + 0.85 : tl.labels[`flow-${at}`];
      const top = trigger.start + (time / tl.duration()) * (trigger.end - trigger.start);
      if (lenis && behavior === 'smooth') lenis.scrollTo(top, { duration: 2.2, easing: (x) => 1 - Math.pow(1 - x, 3) });
      else window.scrollTo({ top, behavior });
      return;
    }
    const element = root.current;
    const target = at < 0 ? element : at >= count ? element?.querySelector('.flow-finale') : element?.querySelector(`[data-chapter="${at}"]`);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (!count) return null;
  const endId = `${id || instanceId}-end`;
  return (
    <>
      <div ref={root} id={id} className={`af-experience ${hero ? 'is-hero booting' : 'simple'} tts-process-story ${className}`}>
        <a className="skip" href={`#${endId}`}>{content.skip}</a>
        <section className="experience-section" id={instanceId} aria-label={content.ariaLabel}>
          <div className="viewport">
            <div className="scene">
              <div className="ambient" />
              <div className="intro">
                {content.intro.eyebrow && <p className="eyebrow"><span />{content.intro.eyebrow}</p>}
                <TitleTag className="story-title"><RichLines text={content.intro.title} /></TitleTag>
                {content.intro.description && <p className="intro-description">{content.intro.description}</p>}
                <div className="story-links story-intro-links">
                  {(content.intro.actions || []).map((a, i) => (
                    <SmartLink key={a.href + i} to={a.href} className={a.primary ? 'primary' : 'secondary'}>
                      {a.label} {a.primary && <span aria-hidden="true">→</span>}
                    </SmartLink>
                  ))}
                  {content.intro.cta && (
                    <button type="button" className={content.intro.actions?.length ? 'secondary' : 'primary'} onClick={() => scrollToPosition(0, 'smooth')}>
                      {content.intro.cta} <span aria-hidden="true">↓</span>
                    </button>
                  )}
                </div>
                {content.intro.note && <p className="story-note">{content.intro.note}</p>}
              </div>
              <div className="chapter-copy">
                {chapters.map((chapter, i) => (
                  <section className="service-chapter" id={`${instanceId}-flow-${i}`} data-chapter={i} key={chapter.name} style={{ '--accent': chapter.color }}>
                    <article className="flow-copy">
                      <p className="eyebrow">{chapter.tag}</p>
                      <h2>{chapter.title.map((line, j) => <span key={line}>{j > 0 && <br />}{line}</span>)}</h2>
                      <p className="flow-description">{chapter.description}</p>
                      <ol>
                        {chapter.steps.map((step) => (
                          <li key={step.title}>
                            <span aria-hidden="true" className="step-no">{step.no}</span>
                            <div><h3>{step.title}</h3><p>{step.body}</p></div>
                          </li>
                        ))}
                      </ol>
                    </article>
                    <div className="stage" aria-hidden="true">
                      <div className="world">
                        <div className={`flow-panel diagram-${i}${chapter.kind === 'build' ? ' development-panel' : ''}`}>
                          {chapter.kind === 'build' ? <DevelopmentPanel chapter={chapter} /> : <WorkflowPanel chapter={chapter} />}
                        </div>
                      </div>
                    </div>
                  </section>
                ))}
              </div>
              <div className="flow-finale">
                <p className="eyebrow">{content.finale.eyebrow}</p>
                <h2><RichLines text={content.finale.title} /></h2>
                {content.finale.description && <p className="finale-description">{content.finale.description}</p>}
                <div className="story-links">
                  <SmartLink className="primary" to={content.finale.cta.href}>{content.finale.cta.label} <span aria-hidden="true">→</span></SmartLink>
                  {content.finale.secondary && <SmartLink className="secondary" to={content.finale.secondary.href}>{content.finale.secondary.label}</SmartLink>}
                </div>
              </div>
              <nav className="chapter-nav" aria-label={content.navLabel}>
                {chapters.map((chapter, i) => (
                  <button type="button" aria-controls={`${instanceId}-flow-${i}`} key={chapter.name} onClick={() => scrollToPosition(i, 'smooth')}>
                    {chapter.name}<i />
                  </button>
                ))}
              </nav>
              <div className="experience-footer">
                <span className="demo-label">{content.footer.disclaimer}</span>
                <span className="scroll-hint">{content.footer.scrollHint} <b aria-hidden="true">↓</b></span>
              </div>
            </div>
          </div>
        </section>
      </div>
      <span id={endId} tabIndex={-1} />
    </>
  );
}
