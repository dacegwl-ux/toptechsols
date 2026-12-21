/*!
 * TopTechSolutions — cinematic hero
 * One clock drives everything: camera, cast poses, motion graphics, subtitles, timeline and audio.
 * render(t) is a pure function of time, so seeking, pausing, looping and reduced motion all stay in sync.
 *
 * The footage: the characters are 38 illustrated poses from the TopTechSolutions motion kit, each a complete
 * picture of both people. The player cuts from pose to pose (no blends or warps): each speaker's mouth pose
 * follows the loudness of their own voice clip, the consultant types, clicks and points at the laptop, and the
 * story ends on a thumbs-up and a handshake. Camera work and parallax add the depth.
 */
(() => {
  'use strict';

  /* ------------------------------------------------------------------ *
   *  CONFIG — edit timings, copy and links here
   * ------------------------------------------------------------------ */
  const CONFIG = {
    duration: 58.8,                // real seconds, set by the voice-over (see WARP)
    castAspect: 1.3333,           // width / height of the cast poses (assets/poses/poses.json)
    castSize: [1308, 981],        // pixel size of the large poses; FACES below are in these pixels
    largeFrameMinWidth: 760,    // viewport CSS px × DPR above which the large poses are used
    brand: 'TopTechSolutions',
  };

  // Stage start times are in real seconds (what the visitor sees on the clock).
  const STAGES = [
    { id: 'connect',    label: 'Connect',    t: 0 },
    { id: 'understand', label: 'Understand', t: 4.8 },
    { id: 'design',     label: 'Design',     t: 15.9 },
    { id: 'plan',       label: 'Plan',       t: 20.4 },
    { id: 'build',      label: 'Build',      t: 28.8 },
    { id: 'test',       label: 'Test',       t: 34.8 },
    { id: 'launch',     label: 'Launch',     t: 40.0 },
    { id: 'grow',       label: 'Grow',       t: 49.6 },
  ];

  // The scenes below are choreographed on a 53.2 s "story clock". WARP maps real time → story time,
  // so each scene stretches to fit its recorded dialogue without retiming every animation.
  const STORY_END = 53.2;
  const WARP = [[0, 0], [4.8, 4], [11.4, 9.4], [15.9, 13], [20.4, 18], [22.6, 20.6], [28.8, 23], [31.0, 26], [34.8, 29], [40.0, 34], [45.6, 39.5], [49.6, 44], [55.0, 49.4], [58.8, 53.2]];
  const warp = (T) => {
    for (let i = 0; i < WARP.length - 1; i++) {
      const [a, sa] = WARP[i], [b, sb] = WARP[i + 1];
      if (T <= b) return sa + (sb - sa) * Math.max(0, (T - a) / (b - a));
    }
    return STORY_END;
  };

  // Camera: [time, focusX, focusY, zoom] in stage space. Holds drift slowly; scene changes glide.
  const CAMERA = [
    [0, 0.5, 0.56, 0.9], [3.5, 0.5, 0.56, 1.0],
    [4.5, 0.42, 0.58, 1.1], [8.6, 0.4, 0.58, 1.14],
    [9.5, 0.68, 0.58, 1.06], [12.6, 0.7, 0.57, 1.1], // agent framed left of the requirements panel
    [13.5, 0.44, 0.55, 1.1], [17.6, 0.44, 0.54, 1.14],
    [18.5, 0.5, 0.56, 1.0], [20.6, 0.5, 0.56, 1.04],
    // work view (real 22.85–39.55 s): the closer laptop shot is framed wider and lower, so the panels clear the heads
    [20.68, 0.5, 0.56, 1.04], [20.72, 0.5, 0.42, 0.86], [33.55, 0.5, 0.42, 0.9],
    [33.6, 0.5, 0.6, 1.0],
    [34.5, 0.5, 0.6, 1.0], [38.6, 0.5, 0.6, 1.03], // wide: both faces stay clear of the before/after card
    [39.5, 0.5, 0.57, 1.06], [43.6, 0.5, 0.57, 1.1],
    [44.4, 0.5, 0.57, 1.12], [48.8, 0.5, 0.56, 0.93],
    [53.2, 0.5, 0.56, 0.92],
  ];

  // The cast: 38 poses from the TopTechSolutions motion kit (assets/poses, built by tools/build_poses.py).
  // Each pose is a complete picture of both people. The player shows one at a time and cuts straight to the
  // next (no blends and no warping), like hand-drawn animation. The kit has three camera views.
  const GROUP = (id) => (id[0] === 'W' || id === 'S04' || id === 'S05' || id === 'S06' ? 'work' : id[0] === 'H' ? 'handshake' : 'front');
  const REST = { front: 'I01', work: 'W01', handshake: 'H05' };
  // Load order, roughly the order they first appear in the story.
  const POSE_IDS = ['I01', 'I07', 'S01', 'S02', 'S03', 'I04', 'C01', 'C02', 'C03', 'P01', 'I05', 'I02', 'I03', 'P03',
    'C04', 'C05', 'C06', 'W01', 'W02', 'W03', 'W04', 'W05', 'S04', 'S05', 'S06', 'W06', 'W07', 'W08',
    'A02', 'P02', 'A01', 'A03', 'H01', 'H02', 'H03', 'H04', 'H05', 'I06'];
  // Head boxes [x, y, w, h] in pose pixels for each view. Captions are kept off them (tools/check-faces.cjs).
  const FACES = {
    front: { client: [165, 220, 265, 250], agent: [850, 240, 300, 235] },
    handshake: { client: [165, 220, 265, 250], agent: [850, 240, 300, 235] },
    work: { client: [210, 170, 290, 255], agent: [575, 140, 270, 240] },
  };
  // How each line is acted: the speaker's mouth poses [closed, small, wide], chosen from the voice clip's own
  // loudness, and the gesture held in the line's longer pauses ('type' = keep typing).
  const ACT = {
    l01: ['S01', 'S02', 'S03', 'I07'], l02: ['C01', 'C02', 'C03', 'P01'], l03: ['S01', 'S02', 'S03', 'P03'],
    l04: ['C04', 'C05', 'C06', 'P01'], l05: ['C04', 'C05', 'C06'], l06: ['S04', 'S05', 'S06', 'type'],
    l07: ['S04', 'S05', 'S06', 'type'], l08: ['S04', 'S05', 'S06', 'W08'], l09: ['S01', 'S02', 'S03', 'P02'],
    l10: ['C01', 'C02', 'C03', 'A01'], l11: ['S01', 'S02', 'S03'],
  };
  // Real seconds. The work view (at the laptop) covers Plan → Build → Test; only the consultant touches the laptop.
  const WORK_VIEW = [22.85, 39.55];
  const TEST_AT = 34.8;
  const HANDSHAKE_AT = 53.55;
  const HOLDS = [[39.34, 39.55, 'W01'], [39.55, 40.35, 'A02'], [52.45, HANDSHAKE_AT, 'A03']]; // thumbs-up: tested / thank you
  // Kit action loops as [pose, milliseconds].
  const SEQ = {
    typing: [['W02', 150], ['W03', 150], ['W04', 150], ['W05', 150], ['W03', 150], ['W02', 150], ['W04', 150], ['W05', 150], ['W01', 300]],
    demo: [['W01', 300], ['W06', 400], ['W07', 180], ['W06', 270], ['W08', 1200], ['W01', 500]],
    handshake: [['H01', 350], ['H02', 350], ['H03', 300], ['H02', 250], ['H04', 300], ['H02', 250], ['H05', 1e9]],
  };
  const TYPING_POSES = /^W0[2-5]$/;

  // Dialogue in real seconds. Each line has its own recorded voice clip: assets/voice/<id>.mp3.
  const LINES = [
    /* LINES:BEGIN */
    { id: 'l01', a: 0.6, d: 4.14, who: 'agent', text: 'Hi, welcome to TopTechSolutions! How can we help you today?' },
    { id: 'l02', a: 5.1, d: 6.47, who: 'client', text: 'Well, customers keep asking for our website, and we don’t have one. We’re losing sales to competitors online.' },
    { id: 'l03', a: 11.8, d: 4.11, who: 'agent', text: 'Let’s get you online. Tell us your goals, and who your customers are.' },
    { id: 'l04', a: 16.2, d: 4.29, who: 'client', text: 'I want people to see what we offer, trust us, and contact us easily.' },
    { id: 'l05', a: 20.8, d: 1.95, who: 'client', text: 'So, what will the website include?' },
    { id: 'l06', a: 22.95, d: 5.57, who: 'agent', text: 'A fast front end, a secure back end and database, and an admin panel you control.' },
    { id: 'l07', a: 31.2, d: 3.47, who: 'agent', text: 'Your pages are built. Now we’re connecting your back end.' },
    { id: 'l08', a: 35.1, d: 4.23, who: 'agent', text: 'Every page is tested for speed, mobile, forms, and security.' },
    { id: 'l09', a: 40.4, d: 5.14, who: 'agent', text: 'Your website is live! Customers can find you, and contact you, day or night.' },
    { id: 'l10', a: 46.0, d: 4.47, who: 'client', text: 'Wow. This is exactly what my business needed. Thank you!' },
    { id: 'l11', a: 50.7, d: 1.69, who: 'agent', text: 'Your success is our success.' },
    /* LINES:END */
  ].map((l, i, all) => ({ ...l, b: Math.min(l.a + l.d + 0.35, all[i + 1] ? all[i + 1].a : Infinity) }));

  // Lip-sync: per line, 30 samples a second of mouth opening and roundness (0–f). Written by tools/build_voices.py.
  /* MOUTH:BEGIN */
  const MOUTH = { fps: 30, lines: {"l01":["0048ceeedddddcadfffe96aeddc9aa6569cdda6335bdb6666accddcabba85421232110000000000038ceeed88dddedbacefa658bb778baeeedb97532100000","00002156cffffffffffff07ffff0fff0017c8fa000cc70000ffffff000efff00000000000000000000007ff50fffff40bfff60fff305fffffffcc770000000"],"l02":["03befffd8799cda538bdeeec8444cea8ccddc8436cdc856cdedddceed96428bbbba8421158bbccbedca88acccb647887653211000000000000000000006cddfffd9cddb745ceefeed8436636bc989cddddbddb889bccccaabba86421100000000000","0ffffffee000beb000ffffff0000fffed947e600dfffd0cfdaacfffeff000fb97dffff008ffffffffed006476affffb9bff00000000000000000000000ffffffffcffff009fffffff7000e07fff10aefffffff4eb558fffb727acff0000000000000"],"l03":["027bdda66747dda89bdeeddcccccba9754311000000000000037ceddedbaaadc979dfffeecb987443317a986699cdb6579ba8745aba98778abba753211000","00fffff00006fff00fffc98efffd27425df000000000000000008fffff000cffff9fffffffffff000e0fef95ffeffc6000580005fffaad0ab750200000000"],"l04":["018ceddffec768add97ded89b8438deedffecdeeedeeed854acba8421157cdc9533abba84212138a877bdddb89bb9538a843359bca769a99986421100000000000","00afffff83bf00ffffbfff5ffc00fffffffffffffc6747006c9ddfdd0000ded8000ebaed000009fff008beff0860590eff01ffffffdefffffffd00000000000000"],"l05":["0019effeddefeccedbeddefeb743adcbbaa8765accba9854211000000000","000ffffffff5bffffffffebef00096498fff000ffffffff0000000000000"],"l06":["06b864adddcc9987543ceeda8bcddcb877642110005ca989b87667dfffb9eeed955acddddcdcca9effeddc89ba87545652110000006cdedeb6bcdeec8acdddb67779cddccb987687467886776beefecb864211000","09c000ff60002000005b5aff0ffffbefffa0000000ffb000ff0008fffffffca1300fffffffffff8fffffffffffff00000000000000fdfeffd80213cffffffffb0009efdebfffffff00bff0000ffffffffff000000"],"l07":["003bee989befeb9bcedb9cddda78deedb8532211000000000006addeeefecee987bcdedb635abbccb7cddca669cca9653232110000","00fffef009ffff00efff0fa8dffcfffeffff000000000000000ffc4427fffffd00dfffaab50ffffffffc92000eeedb8ff010000000"],"l08":["05ced9ced8679deefeaabcb8546bed963ab8646a9bab748ccddca986421100000049ceeffe9aeeec86432adeffeedcbb88a98657b84655adeddcb87642110000","0bcdb8dfff004dfffff06fe00006ba000ff7005a300003dffffffffb7000000000ffffffffffffffe0000fffff902fff0afff000fff000ffc978abca86000000"],"l09":["007deebdefe9987cccccba87adddddca865321100000000000069dc975ccbcddca769cda753bccddedda999889758aa8999deedb769cdd953678987421100002ceffedddcaaacccb863211000000","00ffffffffff000fffffff04ffb9600689be00000000000000006df000ffffff0000ffff000f9cbdfff60fffffffffff0005aaff00079200000dffff00000000ffffffffe7ffc4938a9000000000"],"l10":["05ceeeeeeeec9632110000000000008ca69dc9ddca87deeeda558cddcdeebacdeeb6aeeb7acb8536bbbba9aa8532110000000000000009deedb97ceffedcb96421100000","0fffddcffffffff000000000000000fff0fffffffeffff600470fffffffecdcbffffffffdfffc00fffffffffdfb000000000000000000ffefff00ffffffffffd00000000"],"l11":["006becabea886befedb766abadddb87a86546ddc974322110000","00fffd01ff000fffedf0ffffffbef00ff000fffecba000000000"]} };
  /* MOUTH:END */

  /* ------------------------------------------------------------------ *
   *  Choreography: which kit pose is on screen at real time T (pure)
   * ------------------------------------------------------------------ */
  const mouthAt = (id, s) => { // the line's lip-sync data at s seconds into the line: [open, round], 0…1
    const m = MOUTH.lines && MOUTH.lines[id]; if (!m || s < 0) return [0, 0];
    const f = s * MOUTH.fps, i = Math.floor(f), u = f - i, n = m[0].length;
    if (i >= n - 1) return [0, 0];
    const v = (str, j) => parseInt(str[j], 16) / 15;
    return [lerp(v(m[0], i), v(m[0], i + 1), u), lerp(v(m[1], i), v(m[1], i + 1), u)];
  };
  // Mouth pose 0 (closed), 1 (small) or 2 (wide) for each tenth of a second (so it never flickers). Syllables
  // are the peaks of the voice's loudness: a peak opens wide, a dip between syllables closes, the rest is small.
  // Where the voice is steady the mouth beats small-small-wide, like the kit's own speaking loops.
  const mouthLevel = (id, s) => {
    const b = Math.floor(s * 10) / 10, at = (x) => mouthAt(id, x)[0];
    const v = (at(b) + at(b + 0.05)) / 2;
    if (v < 0.18) return 0;
    let lo = 1, hi = 0;
    for (let k = -0.2; k <= 0.201; k += 0.1) { const u = at(b + k); if (u < lo) lo = u; if (u > hi) hi = u; }
    if (hi - lo < 0.2) return Math.round(b * 10) % 3 === 2 ? 2 : 1;
    const rel = (v - lo) / (hi - lo);
    return rel > 0.7 && v > 0.45 ? 2 : rel < 0.2 ? 0 : 1;
  };
  // Real pauses inside a line (between sentences): the voice is quiet for at least half a second, away from
  // the line's ends. A gesture is held for the whole pause, never flashed.
  const PAUSES = {};
  const pausesOf = (l) => {
    if (PAUSES[l.id]) return PAUSES[l.id];
    const out = [];
    let run = -1;
    for (let k = 0; k <= Math.ceil(l.d * 10); k++) {
      const quiet = k < l.d * 10 && mouthAt(l.id, k / 10)[0] < 0.18 && mouthAt(l.id, k / 10 + 0.05)[0] < 0.18;
      if (quiet && run < 0) run = k;
      if (!quiet && run >= 0) { const a = run / 10, b = k / 10; if (b - a >= 0.5 && a > 0.4 && b < l.d - 0.3) out.push([a + 0.05, b - 0.05]); run = -1; }
    }
    return (PAUSES[l.id] = out);
  };
  const seqAt = (seq, ms, loop) => {
    if (loop) ms %= seq.reduce((a, [, d]) => a + d, 0);
    for (const [p, d] of seq) { if (ms < d) return p; ms -= d; }
    return seq[seq.length - 1][0];
  };
  const poseAt = (T) => {
    if (T >= HANDSHAKE_AT) return seqAt(SEQ.handshake, (T - HANDSHAKE_AT) * 1000, false);
    for (const [a, b, p] of HOLDS) if (T >= a && T < b) return p;
    const li = LINES.findIndex((l) => T >= l.a && T < l.a + l.d);
    if (li >= 0) {
      const l = LINES[li], act = ACT[l.id], s = T - l.a;
      if (act[3] && pausesOf(l).some(([a, b]) => s >= a && s < b)) return act[3] === 'type' ? seqAt(SEQ.typing, s * 1000, true) : act[3];
      return act[mouthLevel(l.id, s)];
    }
    if (T >= WORK_VIEW[0] && T < WORK_VIEW[1]) {
      return T < TEST_AT ? seqAt(SEQ.typing, (T - WORK_VIEW[0]) * 1000, true) : seqAt(SEQ.demo, (T - TEST_AT) * 1000, true);
    }
    // Between lines the listener nods once, then both listen (and blink now and then).
    if (T >= 0.1 && T < LINES[0].a) return 'I07'; // the welcome, just before the first hello
    const pi = LINES.findIndex((l) => l.a + l.d > T) - 1, prev = LINES[pi < -1 ? LINES.length - 1 : pi];
    if (prev) { // a nod only if there is time to see it
      const end = prev.a + prev.d, next = LINES[LINES.indexOf(prev) + 1], room = (next ? next.a : Infinity) - end;
      if (room >= 0.34 && T - end > 0.04 && T - end < Math.min(0.42, room - 0.02)) return prev.who === 'agent' ? 'I04' : 'I05';
    }
    const k = (T + 1.3) % 4.1;
    return k < 0.1 ? 'I02' : Math.abs(k - 2.2) < 0.05 ? 'I03' : 'I01';
  };

  // Visual messages: [from, to, position, small label, text]
  const MESSAGES = [ // story-clock times
    [0.6, 3.9, 'tl', 'Scene 01', 'Every customer starts with a search.'],
    [9.5, 12.9, 'tl', 'Scene 03', 'Your goals come first.'],
    [13.6, 17.9, 'tc', 'Scene 04', 'Designed around your customers.'],
    [18.6, 22.9, 'tc', 'Scene 05', 'One plan. Full-stack technology.'],
    [29.6, 33.9, 'tl', 'Scene 07', 'Tested before it goes live.'],
    [44.8, 49.0, 'tl', 'Scene 10', 'Online.<br>Found.<br>Chosen.'],
  ];

  /* ------------------------------------------------------------------ *
   *  Icons (Lucide-style strokes, inline so nothing extra is fetched)
   * ------------------------------------------------------------------ */
  const ICON = {
    gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
    down: '<path d="M22 17 13.5 8.5 8.5 13.5 2 7"/><path d="M16 17h6v-6"/>',
    up: '<path d="M22 7 13.5 15.5 8.5 10.5 2 17"/><path d="M16 7h6v6"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    server: '<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><path d="M6 6h.01M6 18h.01"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    alert: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
    userCheck: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m16 11 2 2 4-4"/>',
    cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
    spark: '<path d="M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z"/><path d="M19 17v4M17 19h4"/>',
    flow: '<rect x="3" y="3" width="8" height="8" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    mega: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    phone: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/>',
    monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
    smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
    bot: '<rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4M8 16h.01M16 16h.01"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
    db: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  };
  const svg = (name, cls = 'tth-ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg>`;
  const MARK = `<span class="tth-mark">${svg('check', '')}</span>`;

  /* ------------------------------------------------------------------ *
   *  Maths
   * ------------------------------------------------------------------ */
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const lerp = (a, b, k) => a + (b - a) * k;
  /** 0→1→0 window with ease in/out. */
  const win = (t, a, b, fin = 0.5, fout = 0.4) => easeOut((t - a) / fin) * (1 - smooth((t - (b - fout)) / fout));
  /** Piecewise track of [t, ...values]; smooth between keys. */
  const track = (keys, t) => {
    if (t <= keys[0][0]) return keys[0].slice(1);
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (t <= b[0]) { const k = smooth((t - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k)); }
    }
    return keys[keys.length - 1].slice(1);
  };
  /** Deterministic pseudo-random, so particles look the same at the same time. */
  const rand = (seed) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  /* ------------------------------------------------------------------ *
   *  Audio — original, generated in the browser (muted by default)
   * ------------------------------------------------------------------ */
  function createAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    const ctx = new Ctx();
    const master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    // Ambient pad: soft detuned chord through a low-pass filter.
    const pad = ctx.createGain(); pad.gain.value = 0.05;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.3;
    pad.connect(lp); lp.connect(master);
    [130.81, 196.0, 246.94, 329.63].forEach((f, i) => {
      [-4, 4].forEach((det) => {
        const o = ctx.createOscillator(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = det;
        const g = ctx.createGain(); g.gain.value = 0.16 / (i + 1);
        const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07 + i * 0.03;
        const lg = ctx.createGain(); lg.gain.value = 0.06 / (i + 1);
        lfo.connect(lg); lg.connect(g.gain); lfo.start();
        o.connect(g); g.connect(pad); o.start();
      });
    });
    // Room tone: very quiet filtered noise.
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.5;
    const noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
    const nf = ctx.createBiquadFilter(); nf.type = 'lowpass'; nf.frequency.value = 500;
    const ng = ctx.createGain(); ng.gain.value = 0.012;
    noise.connect(nf); nf.connect(ng); ng.connect(master); noise.start();

    const blip = (freq = 880, len = 0.12, vol = 0.12, type = 'sine') => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, ctx.currentTime); o.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + len);
      g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + len);
      o.connect(g); g.connect(master); o.start(); o.stop(ctx.currentTime + len + 0.05);
    };
    const whoosh = () => {
      const src = ctx.createBufferSource(); src.buffer = buf;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8;
      f.frequency.setValueAtTime(300, ctx.currentTime); f.frequency.exponentialRampToValueAtTime(2400, ctx.currentTime + 0.5);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.15); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
      src.connect(f); f.connect(g); g.connect(master); src.start(); src.stop(ctx.currentTime + 0.7);
    };
    const keyClick = () => { // a soft laptop key: a short bright tick plus a low thock
      const t0 = ctx.currentTime, src = ctx.createBufferSource(); src.buffer = buf;
      const hp = ctx.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 2600 + Math.random() * 1400; hp.Q.value = 1.4;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.09, t0 + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.035);
      src.connect(hp); hp.connect(g); g.connect(master); src.start(t0, Math.random() * 0.5); src.stop(t0 + 0.05);
      const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = 180 + Math.random() * 40;
      og.gain.setValueAtTime(0.0001, t0); og.gain.exponentialRampToValueAtTime(0.03, t0 + 0.003); og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.04);
      o.connect(og); og.connect(master); o.start(t0); o.stop(t0 + 0.05);
    };
    const chime = () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => setTimeout(() => blip(f, 0.5, 0.1, 'triangle'), i * 110));
    return {
      on() { ctx.resume(); master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.4); },
      off() { master.gain.setTargetAtTime(0, ctx.currentTime, 0.15); },
      tick: () => blip(1320, 0.09, 0.08),
      type: keyClick,
      whoosh, chime,
      close() { ctx.close(); },
    };
  }

  /* Recorded voice-over: one clip per line, two different voices (consultant and client). */
  function createVoices(asset) {
    const clips = {};
    const get = (id) => { if (!clips[id]) { const a = new Audio(asset(`voice/${id}.mp3`)); a.preload = 'auto'; clips[id] = a; } return clips[id]; };
    let cur = null;
    return {
      preload() { LINES.forEach((l) => get(l.id)); },
      say(line, offset = 0) {
        this.stop();
        if (offset > line.d - 0.25) return; // too late in the line to start speaking
        const a = get(line.id); cur = a;
        try { a.currentTime = Math.max(0, offset); } catch (e) { /* not seekable yet: start from the top */ }
        const p = a.play(); if (p && p.catch) p.catch(() => {});
      },
      stop() { if (cur) { cur.pause(); cur = null; } },
    };
  }

  /* ------------------------------------------------------------------ *
   *  Build the hero
   * ------------------------------------------------------------------ */
  function init(root) {
    const assets = root.dataset.assets || 'assets/';
    const amap = root._tthAssets || window.TTH_ASSETS; // a bundler or the standalone build can map asset paths to URLs
    const asset = (p) => (amap && amap[p]) || assets + p;
    let dead = false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const $ = (s) => root.querySelector(s);
    const viewport = $('.tth-viewport');
    const stage = $('.tth-stage');
    const player = $('.tth-player');
    const subtitle = $('.tth-subtitle');
    const stageLabel = $('[data-stage-label]');
    const seekInput = $('[data-seek]');
    const fill = $('.tth-progress__fill');
    const timeEl = $('.tth-time');
    const journey = $('.tth-journey');

    // CTA destinations are configurable on the <section>.
    const urls = { consult: root.dataset.consultUrl || '/free-consultation', services: root.dataset.servicesUrl || '/services' };
    root.querySelectorAll('[data-cta]').forEach((a) => { a.href = urls[a.dataset.cta] || a.href; });

    /* ---------- the set (office) ---------- */
    const city = Array.from({ length: 16 }, (_, i) => {
      const w = 4 + rand(i) * 6, h = 18 + rand(i + 40) * 52;
      return `<i style="left:${i * 6.4 - 2}%;width:${w}%;height:${h}%"></i>`;
    }).join('');
    const mullions = [24, 49, 74].map((x) => `<b style="left:${x}%"></b>`).join('');
    const bokeh = Array.from({ length: 9 }, (_, i) => {
      const s = 1.2 + rand(i + 7) * 2.6;
      return `<span class="tth-bokeh" style="left:${6 + rand(i + 3) * 86}%;top:${8 + rand(i + 11) * 40}%;width:${s}%;aspect-ratio:1;opacity:${0.35 + rand(i + 19) * 0.5}"></span>`;
    }).join('');
    stage.innerHTML = `
      <div class="tth-layer tth-set">
        <div class="tth-wall"></div>
        <div class="tth-window">${city}${mullions}<em></em></div>
        <div class="tth-glass"></div>
        <div class="tth-brandwall">Top<span>Tech</span>Solutions</div>
        <div class="tth-screen" style="right:12%;top:34%;width:12%;height:12%"></div>
        <div class="tth-screen" style="right:25.5%;top:36%;width:8%;height:9%"></div>
        <div class="tth-led" style="left:10%;top:3%;width:34%"></div>
        <div class="tth-led" style="left:56%;top:3%;width:30%"></div>
        <div class="tth-team" style="left:66%;width:5%;height:20%"></div>
        <div class="tth-team" style="left:72.5%;width:4.4%;height:18%;opacity:.38"></div>
        <div class="tth-plant" style="left:1%;bottom:22%;width:12%;height:26%"></div>
        <div class="tth-plant" style="right:0%;bottom:24%;width:10%;height:22%"></div>
        <div class="tth-floor"></div>
        ${bokeh}
      </div>
      <div class="tth-layer tth-castlayer"><div class="tth-cast-wrap"><div class="tth-cast" style="aspect-ratio:${CONFIG.castAspect}"></div></div></div>
      <div class="tth-key"></div>
      <div class="tth-sweep"></div>
      <div class="tth-fx"></div>
      <div class="tth-grade"></div>
      <div class="tth-grain"></div>
      <div class="tth-fade"></div>`;
    const setLayer = stage.querySelector('.tth-set');
    const castLayer = stage.querySelector('.tth-castlayer');
    const cast = stage.querySelector('.tth-cast');
    const castWrap = stage.querySelector('.tth-cast-wrap');
    const keyLight = stage.querySelector('.tth-key');
    const sweep = stage.querySelector('.tth-sweep');
    const fx = stage.querySelector('.tth-fx');
    const fade = stage.querySelector('.tth-fade');

    /* ---------- cast poses: one complete picture at a time, loaded progressively ---------- */
    const big = () => viewport.clientWidth * Math.min(2, window.devicePixelRatio || 1) >= CONFIG.largeFrameMinWidth;
    const [CW, CH] = CONFIG.castSize;
    const poses = {};
    POSE_IDS.forEach((id) => {
      const img = new Image(); img.alt = ''; img.decoding = 'async'; img.draggable = false; img.style.display = 'none';
      cast.append(img);
      poses[id] = { id, img, ready: false };
    });
    // Invisible head boxes that follow the current view (used by the face check, never shown).
    const faceEls = ['client', 'agent'].map((who) => {
      const e = document.createElement('i'); e.className = 'tth-face'; e.dataset.who = who; e.setAttribute('aria-hidden', 'true');
      cast.append(e); return e;
    });
    const loadPose = (p) => new Promise((resolve) => {
      p.img.onload = () => {
        const done = () => { p.ready = true; resolve(!dead); };
        if (p.img.decode) p.img.decode().then(done, done); else done(); // decoded before its first cut
      };
      p.img.onerror = () => resolve(false);
      p.img.src = asset(`poses/${p.id}${big() ? '' : '-m'}.webp`);
    });
    let shownPose = null, shownGroup = '';
    // Hard cut to a pose. If it hasn't loaded yet, the view's rest pose (or the current picture) stays up.
    const showPose = (id) => {
      let p = poses[id];
      if (!p || !p.ready) { const r = poses[REST[GROUP(id)]]; p = r && r.ready ? r : shownPose || poses.I01; }
      if (p === shownPose) return p.id;
      if (shownPose) shownPose.img.style.display = 'none';
      p.img.style.display = ''; shownPose = p;
      const g = GROUP(p.id);
      if (g !== shownGroup) {
        shownGroup = g; root.dataset.view = g;
        faceEls.forEach((e) => {
          const [x, y, w, h] = FACES[g][e.dataset.who];
          Object.assign(e.style, { left: `${(x / CW) * 100}%`, top: `${(y / CH) * 100}%`, width: `${(w / CW) * 100}%`, height: `${(h / CH) * 100}%` });
        });
      }
      return p.id;
    };
    let lastPose = '';

    /* ---------- grain ---------- */
    (() => {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d'); if (!g) return;
      const img = g.createImageData(128, 128);
      for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() < 0.5 ? 255 : 0; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = Math.random() * 16; }
      g.putImageData(img, 0, 0);
      stage.querySelector('.tth-grain').style.backgroundImage = `url(${c.toDataURL()})`;
    })();

    /* ---------- motion graphics ---------- */
    const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); const n = t.content.firstElementChild; fx.appendChild(n); return n; };

    const ISSUES = [['search', 'Not found on Google', 0], ['users', 'Customers can’t see your work', 1], ['down', 'Losing sales to competitors', 0], ['clock', 'Missed enquiries after hours', 1], ['phone', 'No mobile presence', 1], ['alert', 'Hard to build trust', 0]];
    const issueEls = ISSUES.map(([ic, txt, amber]) => el(`<div class="tth-issue${amber ? ' is-amber' : ''}">${svg(ic)}${txt}</div>`));

    const REQS = [['target', 'Business goals'], ['users', 'Target customers'], ['monitor', 'Pages & content'], ['gear', 'Features & functions'], ['clock', 'Timeline & budget']];
    const reqPanel = el(`<div class="tth-panel"><h4>${svg('mic')}Your requirements</h4>${REQS.map(([ic, t]) => `<div class="tth-row">${svg(ic)}<span>${t}</span>${MARK}</div>`).join('')}</div>`);
    const reqRows = [...reqPanel.querySelectorAll('.tth-row')];

    // website wireframe drawn block by block while the design scene plays
    const WIRE = [
      'left:0;right:0;top:0;height:10%;border-radius:0;background:rgba(47,134,246,.75)',
      'left:7%;right:auto;top:18%;width:46%;height:10%;background:rgba(220,236,255,.85)',
      'left:7%;right:auto;top:32%;width:36%;height:6%',
      'left:7%;right:auto;top:43%;width:20%;height:9%;border-radius:99px;background:rgba(34,197,94,.8)',
      'left:58%;right:7%;top:18%;height:34%;background:linear-gradient(135deg,rgba(47,134,246,.8),rgba(34,211,238,.8))',
      'left:7%;right:auto;top:62%;width:26%;height:28%',
      'left:37%;right:auto;top:62%;width:26%;height:28%',
      'left:67%;right:7%;top:62%;height:28%',
    ];
    const DIAG = ['Home page', 'Services', 'Contact form', 'Mobile layout', 'Brand style'];
    const holo = el(`<div class="tth-panel tth-holo"><canvas></canvas><div class="tth-wire">${WIRE.map((st) => `<i style="${st}"></i>`).join('')}<i class="tth-beam"></i></div><div class="tth-diag">${DIAG.map((d) => `<span><b></b>${d}</span>`).join('')}</div><div class="tth-cap">UI/UX design</div></div>`);
    const holoCanvas = holo.querySelector('canvas');
    const beam = holo.querySelector('.tth-beam');
    const diagEls = [...holo.querySelectorAll('.tth-diag span')];
    const wireEls = [...holo.querySelectorAll('.tth-wire i:not(.tth-beam)')];
    const flowCanvas = el('<canvas class="tth-flow"></canvas>');

    const SOLUTIONS = [['monitor', 'Front end', 1], ['server', 'Back end', 1], ['db', 'Database', 1], ['gear', 'Admin panel', 1]];
    const cardEls = SOLUTIONS.map(([ic, t, key]) => el(`<div class="tth-card${key ? ' is-key' : ''}">${svg(ic)}${t}</div>`));

    const CODE = [
      [['c', '// TopTechSolutions · your website']],
      [['k', 'const '], ['', 'site = '], ['k', 'await '], ['f', 'createWebsite'], ['', '({']],
      [['', '  pages: ['], ['s', "'home'"], ['', ', '], ['s', "'services'"], ['', ', '], ['s', "'contact'"], ['', '],']],
      [['', '  responsive: '], ['k', 'true'], ['', ', speed: '], ['s', "'fast'"], ['', ' });']],
      [['f', 'connect'], ['', '(site.forms, db.enquiries);']],
      [['f', 'enable'], ['', '(site, '], ['s', "'admin-panel'"], ['', ', '], ['s', "'seo'"], ['', ');']],
      [['f', 'deploy'], ['', '(site, { ssl: '], ['k', 'true'], ['', ' });']],
    ];
    const codeChars = CODE.reduce((n, l) => n + l.reduce((m, [, s]) => m + s.length, 0) + 1, 0);
    const codePanel = el(`<div class="tth-panel tth-code"><h4>${svg('code')}app.js</h4><pre></pre></div>`);
    const codePre = codePanel.querySelector('pre');
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    let shownChars = -1;
    let shownLines = 0; // lines currently typed (0 until the first call: the <pre> starts empty); the code panel grows one line-height per line
    const typeCode = (n) => {
      if (n === shownChars) return; shownChars = n;
      let left = n, html = '';
      shownLines = 1;
      for (const line of CODE) {
        for (const [cls, s] of line) {
          if (left <= 0) break;
          const part = s.slice(0, left); left -= part.length;
          html += cls ? `<span class="${cls}">${esc(part)}</span>` : esc(part);
        }
        if (left <= 0) break;
        html += '\n'; left -= 1; shownLines += 1;
      }
      codePre.innerHTML = `${html}<span class="tth-caret"></span>`;
    };

    const MOCK = [
      'left:0;right:0;top:0;height:16%;background:#1565c0',
      'left:6%;top:24%;width:48%;height:12%;background:#16213a',
      'left:6%;top:40%;width:36%;height:7%;background:#9fb3cf',
      'left:6%;top:53%;width:22%;height:11%;background:#22c55e;border-radius:99px',
      'left:60%;top:24%;width:34%;height:40%;background:linear-gradient(135deg,#2f86f6,#22d3ee)',
      'left:6%;top:72%;width:27%;height:22%;background:#e3ecf8',
      'left:37%;top:72%;width:27%;height:22%;background:#e3ecf8',
      'left:68%;top:72%;width:26%;height:22%;background:#e3ecf8',
    ];
    const buildPanel = el(`<div class="tth-panel tth-build"><h4>${svg('monitor')}Building your site</h4><div class="tth-gear">${svg('gear', '')}</div><div class="tth-ui-mock">${MOCK.map((s) => `<i style="${s}"></i>`).join('')}</div><div class="tth-bar"><b></b></div><div class="tth-pct"><span data-step>Page layouts</span><strong data-pct>0%</strong></div></div>`);
    const mockEls = [...buildPanel.querySelectorAll('.tth-ui-mock i')];
    const barEl = buildPanel.querySelector('.tth-bar b');
    const pctEl = buildPanel.querySelector('[data-pct]');
    const stepEl = buildPanel.querySelector('[data-step]');
    const gearEl = buildPanel.querySelector('.tth-gear');
    const PROGRESS = [[23.4, 0], [24.0, 15], [24.6, 25], [25.3, 40], [25.9, 40], [26.6, 60], [27.2, 80], [27.6, 80], [28.3, 100]];
    const STEPS = [[0, 'Page layouts'], [25, 'Building front end'], [41, 'Connecting back end'], [70, 'Admin panel'], [99.5, 'Ready to test ✓']];

    const QA = [['zap', 'Page speed'], ['phone', 'Mobile & tablet'], ['link', 'Contact forms'], ['shield', 'Security & SSL'], ['search', 'SEO basics'], ['monitor', 'Browser checks'], ['gear', 'Admin panel']];
    const qaPanel = el(`<div class="tth-panel tth-qa"><h4>${svg('shield')}Quality assurance</h4>${QA.map(([ic, t]) => `<div class="tth-row">${svg(ic)}<span>${t}</span>${MARK}</div>`).join('')}</div>`);
    const qaRows = [...qaPanel.querySelectorAll('.tth-row')];

    const ba = el(`<div class="tth-panel tth-ba">
      <div class="tth-ba__side tth-ba__before"><h5>Before</h5>
        <div class="tth-row">${svg('alert')}No website</div><div class="tth-row">${svg('search')}Hard to find on Google</div><div class="tth-row">${svg('clock')}Missed enquiries</div><div class="tth-row">${svg('users')}Word of mouth only</div></div>
      <div class="tth-ba__side tth-ba__after"><h5>After</h5>
        <div class="tth-row">${svg('globe')}Website live</div><div class="tth-row">${svg('gear')}Admin panel</div><div class="tth-row">${svg('phone')}Mobile ready</div><div class="tth-row">${svg('check')}Enquiries day and night</div>
        <svg class="tth-chart" viewBox="0 0 100 60" aria-hidden="true"><path pathLength="100" d="M4 54 L24 44 L40 47 L58 30 L74 24 L96 6"/><path pathLength="100" d="M84 6h12v12"/></svg></div>
      <div class="tth-ba__line"></div></div>`);
    const baAfter = ba.querySelector('.tth-ba__after');
    const baLine = ba.querySelector('.tth-ba__line');
    const baChart = [...ba.querySelectorAll('.tth-chart path')];
    baChart.forEach((p) => { p.style.strokeDasharray = '100'; });

    const toast = el(`<div class="tth-toast"><span>${svg('check', '')}</span>Your Business Is Now Online</div>`);
    const particles = el('<canvas class="tth-particles"></canvas>');
    const growth = el(`<div class="tth-panel" style="padding:.8em 1em"><h4>${svg('up')}Online visibility</h4><svg viewBox="0 0 120 60" style="width:100%;height:auto">${[0, 1, 2, 3, 4].map((i) => `<rect data-g x="${6 + i * 23}" width="16" rx="3" y="58" height="0" fill="${i === 4 ? '#22c55e' : 'rgba(143,216,255,.55)'}"/>`).join('')}</svg></div>`);
    const growthBars = [...growth.querySelectorAll('[data-g]')];

    const msgEls = MESSAGES.map(([, , , , text]) => el(`<div class="tth-message is-dark">${text}</div>`));

    const brand = el(`<div class="tth-brand">
      <img src="${asset('logo.webp')}" alt="${CONFIG.brand}" width="560" height="98" decoding="async">
      <h3>Get your business <em>online.</em></h3>
      <p>Websites, admin panels and full-stack development, built so customers can find you, trust you and contact you.</p>
      <div class="tth-brand__cta"><a class="is-primary" href="${urls.consult}">Get a Free Consultation</a><a class="is-ghost" href="${urls.services}">Explore Our Services</a></div></div>`);
    const brandLinks = [...brand.querySelectorAll('a')];
    brandLinks.forEach((a) => { a.tabIndex = -1; });

    /* ---------- layout: overlay positions differ for wide and portrait viewports ---------- */
    let W = 1, H = 1, portrait = false;
    const place = (node, d, m) => {
      const p = portrait ? m : d;
      Object.assign(node.style, { left: `${p[0]}%`, top: `${p[1]}%`, width: p[2] ? `${p[2]}%` : '' });
    };
    const ISSUE_POS = { d: [[2, 5], [2, 14], [2, 23], [2, 32], [2, 41], [2, 50]], m: [[4, 13], [4, 21.5], [4, 30], [50, 13], [50, 21.5], [50, 30]] };
    const CARD_POS = (i) => {
      const n = SOLUTIONS.length;
      if (portrait) return [4 + (i % 4) * 23.4, 14 + Math.floor(i / 4) * 15, 21.5];
      return [50 - (n * 17 - 3) / 2 + i * 17, 12.5, 14]; // one tidy row under the caption
    };
    let castW = 0; // cast width, measured in layout() so frames never force a reflow
    let boxes = null; // panel positions, measured in layout() for the same reason
    const layout = () => {
      W = viewport.clientWidth || 1; H = viewport.clientHeight || 1; portrait = H > W * 0.9; root.classList.toggle('is-portrait', portrait);
      issueEls.forEach((n, i) => place(n, ISSUE_POS.d[i], ISSUE_POS.m[i]));
      place(reqPanel, [69, 10, 28], [6, 12, 88]); // below the stage chip
      place(holo, [1, 3, 27], [20, 7, 60]);
      cardEls.forEach((n, i) => { const p = CARD_POS(i); Object.assign(n.style, { left: `${p[0]}%`, top: `${p[1]}%`, width: `${p[2]}%` }); });
      place(codePanel, [2, 4, 30], [5, 11, 90]);
      place(buildPanel, [63, 9, 26], [5, 11, 90]); // right of the heads in the work view
      place(qaPanel, [64, 9, 24], [14, 10, 72]);
      place(ba, [36, 2, 28], [16, 7, 68]);
      ba.style.aspectRatio = portrait ? '1.95' : '1.35';
      place(toast, [32, 8], [8, 14]);
      toast.style.left = portrait ? '50%' : '50%'; toast.style.translate = '-50% 0';
      place(growth, [70, 8, 26], [56, 12, 38]);
      msgEls.forEach((n, i) => {
        const pos = MESSAGES[i][2];
        n.style.left = pos === 'tr' ? '' : pos === 'tc' ? '50%' : '4%';
        n.style.right = pos === 'tr' ? '4%' : '';
        n.style.top = portrait ? '3.5%' : pos === 'tc' ? '3.5%' : '6%';
        n.style.translate = pos === 'tc' ? '-50% 0' : '';
        n.style.textAlign = pos === 'tr' ? 'right' : pos === 'tc' ? 'center' : 'left';
        n.style.maxWidth = pos === 'tc' ? '80%' : '46%';
        n.style.fontSize = pos === 'tc' ? '1.15em' : '';
        n.style.whiteSpace = pos === 'tc' ? 'nowrap' : '';
      });
      if (portrait) msgEls.forEach((n) => { n.style.left = '50%'; n.style.right = ''; n.style.translate = '-50% 0'; n.style.textAlign = 'center'; n.style.maxWidth = '92%'; n.style.fontSize = '1.2em'; n.style.whiteSpace = ''; });
      // Read every size once, after all the style writes above (one layout pass, not one per read).
      const holoW = holo.clientWidth, holoH = holo.clientHeight;
      castW = castWrap.offsetWidth;
      const box = (n) => ({ l: n.offsetLeft, t: n.offsetTop, w: n.offsetWidth, h: n.offsetHeight });
      boxes = { holo: box(holo), code: box(codePanel), build: box(buildPanel), lines: shownLines, lineH: parseFloat(window.getComputedStyle(codePre).lineHeight) || 0 };
      [holoCanvas, flowCanvas, particles].forEach((c) => {
        const r = Math.min(2, window.devicePixelRatio || 1);
        const cw = c === holoCanvas ? holoW : W, ch = c === holoCanvas ? holoH : H;
        c.width = Math.max(1, Math.round(cw * r)); c.height = Math.max(1, Math.round(ch * r));
        c._r = r;
      });
    };

    /* ---------- camera projection (used to anchor data flows to the laptop) ---------- */
    let cam = { x: 0.5, y: 0.55, s: 1 };
    const castTransform = () => {
      const k = portrait ? 0.5 : 0.72; // portrait keeps both characters in frame: gentler moves
      const s = 1 + (cam.s - 1) * k;
      const tx = (0.5 - lerp(0.5, cam.x, k)) * W * s;
      const ty = (0.55 - lerp(0.55, cam.y, k)) * H * s;
      return { s, tx, ty };
    };
    const project = (u, v) => { // point in cast-image space → viewport px
      const cw = castW || castWrap.offsetWidth, ch = cw / CONFIG.castAspect;
      const left = (W - cw) / 2, top = H + H * (portrait ? 0.02 : 0.01) - ch;
      const px = left + u * cw, py = top + v * ch;
      const { s, tx, ty } = castTransform();
      const ox = W * 0.5, oy = H * 0.55;
      return [ox + (px - ox) * s + tx, oy + (py - oy) * s + ty];
    };

    /* ---------- canvases ---------- */
    const drawHolo = (t, v) => {
      const c = holoCanvas, g = c.getContext('2d'); if (!g) return;
      const r = c._r || 1; g.setTransform(r, 0, 0, r, 0, 0);
      const w = c.width / r, h = c.height / r; g.clearRect(0, 0, w, h);
      if (v <= 0.01) return;
      const nodes = Array.from({ length: 14 }, (_, i) => [w * (0.06 + rand(i + 1) * 0.88), h * (0.08 + rand(i + 51) * 0.84)]);
      g.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const [ax, ay] = nodes[i], [bx, by] = nodes[j]; const dd = Math.hypot(ax - bx, ay - by);
        if (dd > w * 0.28) continue;
        g.strokeStyle = `rgba(110,200,255,${0.22 * v})`; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
        const k = (t * 0.6 + rand(i * 9 + j)) % 1;
        g.fillStyle = `rgba(34,211,238,${0.9 * v})`; g.beginPath(); g.arc(lerp(ax, bx, k), lerp(ay, by, k), 1.6, 0, Math.PI * 2); g.fill();
      }
      nodes.forEach(([x, y], i) => { g.fillStyle = `rgba(143,216,255,${(0.5 + 0.5 * Math.sin(t * 2 + i)) * v})`; g.beginPath(); g.arc(x, y, 2.2, 0, Math.PI * 2); g.fill(); });
    };
    const drawFlow = (t, v, targets) => {
      const c = flowCanvas, g = c.getContext('2d'); if (!g) return;
      const r = c._r || 1; g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
      if (v <= 0.01) return;
      const [lx, ly] = project(0.5, 0.66);
      targets.forEach(([x, y], i) => {
        const mx = lerp(lx, x, 0.5) + (i % 2 ? 40 : -40), my = Math.min(ly, y) - 30;
        const grad = g.createLinearGradient(lx, ly, x, y); grad.addColorStop(0, `rgba(34,211,238,${0.75 * v})`); grad.addColorStop(1, `rgba(47,134,246,${0.15 * v})`);
        g.strokeStyle = grad; g.lineWidth = 1.6; g.beginPath(); g.moveTo(lx, ly); g.quadraticCurveTo(mx, my, x, y); g.stroke();
        for (let k = 0; k < 3; k++) {
          const p = (t * 0.55 + k / 3 + i * 0.17) % 1, q = 1 - p;
          const px = q * q * lx + 2 * q * p * mx + p * p * x, py = q * q * ly + 2 * q * p * my + p * p * y;
          g.fillStyle = `rgba(200,245,255,${v})`; g.shadowColor = '#22d3ee'; g.shadowBlur = 8; g.beginPath(); g.arc(px, py, 2.4, 0, Math.PI * 2); g.fill(); g.shadowBlur = 0;
        }
      });
    };
    const CONFETTI = ['#2f86f6', '#22d3ee', '#22c55e', '#ffffff', '#f5c542', '#1565c0'];
    const drawParticles = (t) => {
      const c = particles, g = c.getContext('2d'); if (!g) return;
      const r = c._r || 1; g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
      // success sparkle burst (scene 09) and elegant confetti (scene 10)
      const burst = t - 40.1;
      if (burst > 0 && burst < 2.2) {
        for (let i = 0; i < 26; i++) {
          const a = rand(i + 3) * Math.PI * 2, sp = 60 + rand(i + 9) * 120, k = easeOut(burst / 1.6);
          const x = W * 0.5 + Math.cos(a) * sp * k, y = H * (portrait ? 0.2 : 0.17) + Math.sin(a) * sp * k * 0.7;
          g.globalAlpha = clamp(1 - burst / 2.2) * 0.9; g.fillStyle = i % 3 ? '#22c55e' : '#ffffff';
          g.beginPath(); g.arc(x, y, 1.5 + rand(i) * 2, 0, Math.PI * 2); g.fill();
        }
      }
      const ct = t - 44.3;
      if (ct > 0 && ct < 6.5) {
        const fadeOut = 1 - smooth((ct - 5) / 1.5);
        for (let i = 0; i < 90; i++) {
          const start = rand(i + 100) * 1.6, life = ct - start; if (life < 0) continue;
          const x0 = rand(i + 200) * W, vx = (rand(i + 300) - 0.5) * 40, fall = 60 + rand(i + 400) * 70;
          const x = x0 + vx * life + Math.sin(life * (2 + rand(i) * 2) + i) * 14;
          const y = -20 + fall * life + 18 * life * life;
          if (y > H + 20) continue;
          const rot = life * (3 + rand(i + 500) * 5);
          g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = 0.9 * fadeOut;
          g.fillStyle = CONFETTI[i % CONFETTI.length];
          const sw = 3 + rand(i + 600) * 4; g.fillRect(-sw / 2, -1.5, sw, 3 + Math.abs(Math.sin(rot)) * 3);
          g.restore();
        }
        for (let i = 0; i < 24; i++) { // soft rising light particles
          const life = (ct * 0.35 + rand(i + 700)) % 1;
          const x = W * (0.1 + rand(i + 800) * 0.8), y = H * (0.95 - life * 0.8);
          g.globalAlpha = Math.sin(life * Math.PI) * 0.55 * fadeOut; g.fillStyle = '#d6f6ff';
          g.beginPath(); g.arc(x, y, 1.2 + rand(i + 900) * 2.2, 0, Math.PI * 2); g.fill();
        }
      }
      g.globalAlpha = 1;
    };

    /* ---------- helpers that only write styles when they change ---------- */
    const cache = new WeakMap();
    const css = (node, prop, value) => {
      let c = cache.get(node); if (!c) { c = {}; cache.set(node, c); }
      if (c[prop] === value) return; c[prop] = value; node.style[prop] = value;
    };
    const show = (node, v, dy = 12, extra = '') => {
      css(node, 'opacity', v.toFixed(3));
      css(node, 'transform', `translate3d(0, ${((1 - v) * dy).toFixed(1)}px, 0) ${extra}`.trim());
      css(node, 'visibility', v > 0.002 ? 'visible' : 'hidden');
    };

    /* ---------- audio & voice ---------- */
    let audio = null, voices = null, soundOn = false;
    const sfx = (name) => { if (soundOn && playing && audio) audio[name](); };

    /* ---------- journey ---------- */
    if (journey) journey.innerHTML = STAGES.map((s, i) => `<li><button type="button" data-stage="${i}"><small>${String(i + 1).padStart(2, '0')}</small>${s.label}<i><b></b></i></button></li>`).join('');
    const stageBtns = journey ? [...journey.querySelectorAll('button')] : []; // the stage buttons are optional
    const stageBars = stageBtns.map((b) => b.querySelector('i b'));
    const stageEnd = (i) => (STAGES[i + 1] ? STAGES[i + 1].t : CONFIG.duration);

    // Visually hidden transcript for screen readers.
    const transcript = document.createElement('ol');
    transcript.className = 'tth-visually-hidden';
    transcript.innerHTML = LINES.map((l) => `<li>${l.who === 'agent' ? 'Consultant' : 'Client'}: ${l.text}</li>`).join('');
    player.appendChild(transcript);

    /* ------------------------------------------------------------------ *
     *  render(t) — pure function of time
     * ------------------------------------------------------------------ */
    let lastStage = -1, lastLine = -1, lastQa = -1, lastPct = -1;
    const render = (T) => {
      const t = warp(T); // story clock for the choreography; T (real seconds) for dialogue, stages and progress
      const D = STORY_END;
      // camera
      const [cx, cy, cs] = track(CAMERA, t);
      cam = { x: cx, y: cy, s: cs };
      const { s, tx, ty } = castTransform();
      const breathe = 1 + Math.sin(t * 1.7) * 0.0035;
      css(castLayer, 'transform', `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${s.toFixed(4)})`);
      css(cast, 'transform', `scale(${(1 + (breathe - 1) * 0.6).toFixed(5)}, ${breathe.toFixed(5)})`);
      const ds = 1 + (s - 1) * 0.4; // background moves less → parallax depth
      css(setLayer, 'transform', `translate3d(${(tx * 0.4).toFixed(1)}px, ${(ty * 0.4).toFixed(1)}px, 0) scale(${ds.toFixed(4)})`);
      css(fx, 'transform', `translate3d(${(-tx * 0.04).toFixed(1)}px, ${(-ty * 0.04).toFixed(1)}px, 0)`);

      // cast: one kit pose, chosen from the dialogue and the scene (hard cuts, no blends)
      const line = LINES.findIndex((l) => T >= l.a && T < l.b);
      const speaker = line >= 0 ? LINES[line].who : null;
      const force = root._tthForce || null; // test hook: { pose: 'C03' }
      const pose = showPose(force && force.pose ? force.pose : poseAt(T));
      if (pose !== lastPose) {
        if (shownPose && shownPose.ready) root.dataset.pose = pose;
        if (TYPING_POSES.test(pose) && playing) sfx('type'); // a key click on every typing pose
        lastPose = pose;
      }
      keyLight.style.setProperty('--kx', speaker === 'client' ? '30%' : speaker === 'agent' ? '68%' : '50%');

      // light sweep at each stage change
      const st = STAGES.reduce((acc, s2, i) => (T >= s2.t ? i : acc), 0);
      const since = T - STAGES[st].t;
      const sw = st > 0 && since < 1.1 ? since / 1.1 : -1;
      css(sweep, 'opacity', sw >= 0 ? (Math.sin(sw * Math.PI) * 0.8).toFixed(3) : '0');
      css(sweep, 'left', `${(-30 + sw * 140).toFixed(1)}%`);

      // ---- scene 02: problems
      issueEls.forEach((n, i) => show(n, win(t, 5.0 + i * 0.45, 9.0, 0.55, 0.45), 14, `translateY(${(Math.sin(t * 1.3 + i) * 3).toFixed(1)}px)`));
      // ---- scene 03: requirements
      const rq = win(t, 9.4, 13.2, 0.6, 0.45); show(reqPanel, rq);
      reqRows.forEach((r, i) => { const on = t >= 10.1 + i * 0.5; r.classList.toggle('is-blue', on); css(r, 'opacity', on || rq === 0 ? '1' : '0.55'); });
      // ---- scene 04: analysis
      const an = win(t, 13.4, 18.2, 0.7, 0.5); show(holo, an, 16, `scale(${(0.96 + 0.04 * an).toFixed(3)})`);
      css(beam, 'top', `${(((t - 13.4) * 0.45) % 1 * 100 - 10).toFixed(1)}%`);
      diagEls.forEach((d, i) => d.classList.toggle('is-blue', t >= 14.6 + i * 0.6));
      drawHolo(t, an * 0.6);
      wireEls.forEach((w, i) => css(w, 'opacity', clamp((t - 13.9 - i * 0.42) / 0.35).toFixed(2)));
      // ---- scene 05: solution cards
      cardEls.forEach((n, i) => {
        const key = SOLUTIONS[i][2];
        const v = win(t, 18.6 + i * 0.16, 23.3, 0.6, 0.45);
        const focus = smooth((t - 20.0) / 0.8);
        const op = v * (key ? 1 : lerp(1, 0.45, focus));
        const sc = key ? 1 + 0.04 * focus : 1 - 0.05 * focus;
        css(n, 'opacity', op.toFixed(3)); css(n, 'visibility', op > 0.002 ? 'visible' : 'hidden');
        css(n, 'transform', `translate3d(0, ${((1 - v) * 18 + (key ? -8 * focus : 0) + Math.sin(t * 1.1 + i) * 2.5).toFixed(1)}px, 0) scale(${sc.toFixed(3)})`);
        css(n, 'zIndex', key ? '2' : '1');
      });
      // ---- scene 06: development
      const dv = win(t, 23.4, 28.9, 0.6, 0.5);
      if (portrait) { // phones: one panel at a time, code first, then the build
        show(codePanel, win(t, 23.4, 26.2, 0.6, 0.4)); show(buildPanel, win(t, 26.2, 28.9, 0.5, 0.5));
      } else { show(codePanel, dv); show(buildPanel, dv); }
      typeCode(Math.round(clamp((t - 23.8) / 4.2) * codeChars));
      const [pct] = track(PROGRESS, t);
      css(barEl, 'transform', `scaleX(${(pct / 100).toFixed(3)})`);
      const shown = Math.round(pct);
      if (shown !== lastPct) { pctEl.textContent = `${shown}%`; stepEl.textContent = STEPS.reduce((acc, [p, l]) => (pct >= p ? l : acc), STEPS[0][1]); if (shown === 100 && lastPct < 100 && lastPct >= 0) sfx('chime'); lastPct = shown; }
      mockEls.forEach((m, i) => css(m, 'opacity', clamp((pct - i * 12) / 10).toFixed(2)));
      css(gearEl, 'transform', `rotate(${(t * 90) % 360}deg)`);
      drawFlow(t, Math.max(an * 1, dv * 0.85), an > 0.01
        ? [[boxes.holo.l + boxes.holo.w * 0.35, boxes.holo.t + boxes.holo.h], [boxes.holo.l + boxes.holo.w * 0.7, boxes.holo.t + boxes.holo.h]]
        : [[boxes.code.l + boxes.code.w * 0.6, boxes.code.t + boxes.code.h + (shownLines - boxes.lines) * boxes.lineH], [boxes.build.l + boxes.build.w * 0.4, boxes.build.t + boxes.build.h]]);
      // ---- scene 07: QA
      const qa = win(t, 29.4, 33.55, 0.6, 0.45); show(qaPanel, qa); // gone before the cut back to the front view
      let qaDone = -1;
      qaRows.forEach((r, i) => { const on = t >= 30.1 + i * 0.52; if (on) qaDone = i; r.classList.toggle('is-ok', on); css(r, 'opacity', on || t < 30 ? '1' : t >= 30.1 + (i - 1) * 0.52 ? '0.9' : '0.5'); });
      if (qaDone !== lastQa) { if (qaDone > lastQa) sfx('tick'); lastQa = qaDone; }
      // ---- scene 08: before / after
      const bv = win(t, 34.6, 39.2, 0.6, 0.45); show(ba, bv);
      const wipe = smooth((t - 35.8) / 1.6);
      css(baAfter, 'clipPath', `inset(0 0 0 ${((1 - wipe) * 100).toFixed(2)}%)`);
      css(baLine, 'left', `${((1 - wipe) * 100).toFixed(2)}%`);
      css(baLine, 'opacity', wipe > 0 && wipe < 1 ? '1' : '0');
      const chart = smooth((t - 37.1) / 1.2);
      baChart.forEach((p) => { p.style.strokeDashoffset = String(100 - chart * 100); });
      // ---- scene 09: success notification
      const tv = win(t, 40.0, 43.9, 0.5, 0.4); show(toast, tv, -16, `scale(${(0.9 + 0.1 * easeOut((t - 40) / 0.5)).toFixed(3)})`);
      if (t >= 40.0 && lastStage >= 0 && t - 40.0 < 0.05) sfx('chime');
      // ---- scene 10: celebration
      const gv = win(t, 45.0, 49.2, 0.6, 0.5); show(growth, gv);
      growthBars.forEach((b, i) => { const hh = (12 + i * 10) * easeOut((t - 45.3 - i * 0.15) / 0.8); b.setAttribute('height', hh.toFixed(1)); b.setAttribute('y', (58 - hh).toFixed(1)); });
      drawParticles(t);
      // ---- messages
      let msgOn = false;
      msgEls.forEach((n, i) => { const v = win(t, MESSAGES[i][0], MESSAGES[i][1], 0.7, 0.45); if (v > 0.05) msgOn = true; show(n, v, 10); });
      if (msgOn !== root.classList.contains('is-msg')) root.classList.toggle('is-msg', msgOn);
      // ---- scene 11: brand reveal + loop fade
      const br = win(t, 49.4, D, 0.9, 0.6);
      show(brand, br, 18);
      const brandOn = br > 0.5;
      if (brandOn !== root.classList.contains('is-brand')) { root.classList.toggle('is-brand', brandOn); brandLinks.forEach((a) => { a.tabIndex = brandOn ? 0 : -1; }); }
      const dark = Math.max(smooth((t - (D - 0.7)) / 0.7), 1 - smooth(t / 0.8));
      css(fade, 'opacity', '0');
      css(stage, 'opacity', root.classList.contains('is-live') ? (1 - dark).toFixed(3) : '');
      css(castLayer, 'opacity', (1 - 0.7 * br).toFixed(3)); // characters step back behind the brand card (no blur)

      // ---- subtitles
      if (line !== lastLine) {
        if (line >= 0) {
          const l = LINES[line];
          subtitle.innerHTML = `<b class="${l.who === 'client' ? 'is-client' : ''}">${l.who === 'agent' ? 'Consultant' : 'Client'}:</b> ${l.text}`;
          if (soundOn && playing && voices) voices.say(l, T - l.a);
        }
        subtitle.classList.toggle('is-on', line >= 0);
        lastLine = line;
      }

      // ---- stage chip, journey, progress
      if (st !== lastStage) {
        stageLabel.textContent = `Stage ${String(st + 1).padStart(2, '0')} · ${STAGES[st].label}`;
        stageBtns.forEach((b, i) => { if (i === st) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); b.classList.toggle('is-done', i < st); });
        if (lastStage >= 0 && st !== 0) sfx('whoosh');
        lastStage = st;
      }
      const RD = CONFIG.duration;
      stageBars.forEach((b, i) => css(b, 'transform', `scaleX(${clamp((T - STAGES[i].t) / (stageEnd(i) - STAGES[i].t)).toFixed(3)})`));
      if (fill) css(fill, 'transform', `scaleX(${(T / RD).toFixed(4)})`); // the play bar is optional
      if (seekInput) {
        if (!seeking) seekInput.value = String(Math.round((T / RD) * 1000));
        seekInput.setAttribute('aria-valuetext', `${fmt(T)} of ${fmt(RD)}, ${STAGES[st].label}`);
      }
      if (timeEl) timeEl.textContent = fmt(T);
    };

    /* ------------------------------------------------------------------ *
     *  Clock & playback
     * ------------------------------------------------------------------ */
    let t = 0, playing = !reduced, visible = true, raf = 0, last = 0, seeking = false, live = false;
    const loop = (now) => {
      raf = 0;
      if (!playing || !visible || document.hidden) return;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
      t += dt;
      if (t >= CONFIG.duration) { t = 0; lastStage = -1; lastQa = -1; }
      render(t);
      raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf && playing && visible && !document.hidden && live) { last = 0; raf = requestAnimationFrame(loop); } };
    const setPlaying = (p) => {
      playing = p;
      root.classList.toggle('is-paused', !p);
      const btn = root.querySelector('[data-act="play"]');
      if (btn) btn.setAttribute('aria-label', p ? 'Pause animation' : 'Play animation');
      if (!p) voices?.stop(); else lastLine = -2; // resume the current line's voice where it left off
      kick();
    };
    const seek = (to) => {
      t = clamp(to, 0, CONFIG.duration - 0.01);
      lastLine = -2; lastQa = qaRows.filter((_, i) => warp(t) >= 30.1 + i * 0.52).length - 1; lastPct = -1;
      voices?.stop();
      render(t);
    };

    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (b) {
        const act = b.dataset.act;
        if (act === 'play') setPlaying(!playing);
        if (act === 'replay') { seek(0); setPlaying(true); }
        if (act === 'captions') { const on = root.classList.toggle('no-captions'); b.setAttribute('aria-pressed', String(!on)); }
        if (act === 'sound') {
          soundOn = !soundOn;
          if (soundOn) { audio = audio || createAudio(); voices = voices || createVoices(asset); voices.preload(); audio?.on(); lastLine = -2; render(t); }
          else { audio?.off(); voices?.stop(); }
          root.classList.toggle('is-sound', soundOn);
          b.setAttribute('aria-pressed', String(soundOn));
          b.setAttribute('aria-label', soundOn ? 'Turn sound off' : 'Turn sound on');
        }
        if (act === 'fullscreen') {
          const doc = document;
          if (doc.fullscreenElement || doc.webkitFullscreenElement) (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc);
          else (player.requestFullscreen || player.webkitRequestFullscreen).call(player);
        }
        return;
      }
      const s2 = e.target.closest('[data-stage]');
      if (s2) {
        const i = Number(s2.dataset.stage);
        // Reduced motion: land on the stage's key moment and stay paused; otherwise play from its start.
        seek(reduced && !playing ? lerp(STAGES[i].t, stageEnd(i), 0.62) : STAGES[i].t + 0.01);
        if (!reduced) setPlaying(true);
      }
    });
    seekInput?.addEventListener('input', () => { seeking = true; seek((Number(seekInput.value) / 1000) * CONFIG.duration); });
    seekInput?.addEventListener('change', () => { seeking = false; });
    viewport.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'k') && !e.target.closest('button')) { e.preventDefault(); setPlaying(!playing); } });

    if (!(player.requestFullscreen || player.webkitRequestFullscreen)) root.classList.add('no-fullscreen');

    // Pause when off screen or in a background tab.
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (!visible) voices?.stop(); kick(); }, { threshold: 0.15 });
    io.observe(viewport);
    const onVis = () => { if (document.hidden) voices?.stop(); kick(); };
    document.addEventListener('visibilitychange', onVis);
    let rt = 0;
    const ro = new ResizeObserver(() => { cancelAnimationFrame(rt); rt = requestAnimationFrame(() => { layout(); render(t); }); });
    ro.observe(viewport);

    /* ---------- start: poster first, then the poses stream in ---------- */
    layout();
    setPlaying(playing);
    if (reduced) t = 2.6;
    loadPose(poses.I01).then((ok) => {
      if (!ok || dead) return; // keep the poster as a graceful fallback
      live = true;
      root.classList.add('is-live');
      render(t);
      kick();
      // Then the rest, three at a time, in story order.
      const rest = POSE_IDS.slice(1), chunks = [];
      for (let i = 0; i < rest.length; i += 3) chunks.push(rest.slice(i, i + 3));
      chunks.reduce((q, c) => q.then(() => (dead ? null : Promise.all(c.map((id) => loadPose(poses[id]))))), Promise.resolve());
    });
    root._tthDebug = { render: (x) => { t = x; render(x); }, seek, setPlaying, get t() { return t; } };
    // Tear down (used when a framework unmounts the section).
    return () => {
      dead = true; playing = false;
      cancelAnimationFrame(raf); cancelAnimationFrame(rt); raf = 0;
      io.disconnect(); ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      voices?.stop(); audio?.close?.();
      root._tth = false; delete root._tthDebug;
      root.classList.remove('is-live', 'is-brand', 'is-msg', 'is-paused', 'is-sound', 'is-portrait');
    };
  }

  // mount(root) → destroy(). Sections marked data-tth-manual are left for the host app to mount.
  const mount = (r) => {
    if (r._tth) return r._tthDestroy || (() => {});
    r._tth = true;
    try { r._tthDestroy = init(r); } catch (err) { r._tth = false; console.error('[tth-hero]', err); }
    return r._tthDestroy || (() => {});
  };
  window.TopTechCinematicHero = { mount };
  const boot = () => document.querySelectorAll('.tth-hero:not([data-tth-manual])').forEach(mount);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
