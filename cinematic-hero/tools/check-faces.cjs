// Checks that no caption panel covers a face at any moment (desktop, laptop and phone sizes).
// Serve this folder (python3 -m http.server 3600) and run: node tools/check-faces.cjs   (needs Playwright)
// Faces are the invisible head boxes (.tth-face) that follow the kit pose's camera view.
// The brand card at the very end is allowed to sit over the faded characters.
const { chromium, devices } = require('playwright');
const URL = process.env.URL || 'http://127.0.0.1:3600/index.html';
(async () => {
  const b = await chromium.launch(); let total = 0;
  for (const [tag, o] of [['desktop', { viewport: { width: 1440, height: 900 } }], ['laptop', { viewport: { width: 1280, height: 720 } }], ['phone', { ...devices['iPhone 13'] }]]) {
    const c = await b.newContext(o); const p = await c.newPage();
    await p.goto(URL); await p.waitForSelector('.tth-hero.is-live'); await p.waitForTimeout(3500);
    const hits = await p.evaluate(() => {
      const h = document.querySelector('.tth-hero'); h._tthDebug.setPlaying(false);
      const out = [];
      for (let T = 0; T < 58.8; T += 0.2) {
        h._tthDebug.render(T);
        const view = h.dataset.view;
        const faces = [...h.querySelectorAll('.tth-face')].map((f) => ({ who: f.dataset.who, r: f.getBoundingClientRect() }));
        const panels = [...h.querySelectorAll('.tth-fx > *, .tth-subtitle')].filter(n => { const cs = getComputedStyle(n); return n.tagName !== 'CANVAS' && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.35; })
          .map(n => ({ n: (n.className || '').toString().split(' ')[0] + (n.querySelector('h4') ? ':' + n.querySelector('h4').textContent.trim().slice(0, 18) : n.className.includes('message') ? ':' + n.textContent.trim().slice(0, 18) : ''), r: n.getBoundingClientRect() }));
        for (const f of faces) for (const pn of panels) {
          const ix = Math.max(0, Math.min(f.r.right, pn.r.right) - Math.max(f.r.left, pn.r.left)), iy = Math.max(0, Math.min(f.r.bottom, pn.r.bottom) - Math.max(f.r.top, pn.r.top));
          const frac = (ix * iy) / (f.r.width * f.r.height);
          if (frac > 0.06 && !pn.n.startsWith('tth-brand')) out.push(`${T.toFixed(1)} ${view} ${f.who} ${pn.n} ${(frac * 100).toFixed(0)}%`);
        }
      }
      return out;
    });
    total += hits.length;
    const seen = new Map(); for (const hh of hits) { const k = hh.split(' ').slice(1, -1).join(' '); if (!seen.has(k)) seen.set(k, []); seen.get(k).push(hh.split(' ')[0]); }
    console.log(`== ${tag}: ${hits.length} hits`); for (const [k, ts] of seen) console.log(`  ${k} at ${ts[0]}–${ts[ts.length - 1]}s (${ts.length})`);
    await c.close();
  }
  await b.close(); process.exit(total ? 1 : 0);
})();
