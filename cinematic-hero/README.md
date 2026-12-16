# TopTechSolutions — cinematic hero

A self-contained hero section: copy and CTAs on the left (40%), an animated, voiced 59-second story on the right (60%). A business owner without a website meets a TopTechSolutions consultant, and the two take the site from idea to launch: Connect → Understand → Design → Plan → Build → Test → Launch → Grow, ending on a brand reveal. It loops.

The characters stand on a transparent stage. There is no drawn room or dark frame, so they sit directly on whatever background the page has.

No build step, no framework and no backend. Plain HTML, CSS and JavaScript, so it runs on Hostinger shared hosting or any static host.

## What's in the folder

| File | Purpose |
|---|---|
| `index.html` | Demo page: a simple header and the hero section. |
| `hero.css` | All styles, scoped under `.tth-hero`, so they won't leak into the rest of the site. |
| `hero.js` | The player: one clock, the scenes, controls, captions and audio. |
| `assets/` | The 38 cast poses (`assets/poses/`, large and mobile), voice clips, logo, poster and font. Large poses about 4.7 MB, mobile poses about 2.5 MB; each visitor downloads one set. |
| `hero-standalone.html` | Everything inlined in a single 4 MB file (the poses at the mobile size). Open it straight from disk to preview, or send it to someone. |
| `tools/` | Python scripts that rebuild the assets and the standalone file. |

## Install on a site

1. Upload `hero.css`, `hero.js` and the `assets/` folder.
2. Copy the `<section class="tth-hero" …>…</section>` block from `index.html` into your page.
3. Add the stylesheet in `<head>` and the script before `</body>`:

```html
<link rel="stylesheet" href="/hero/hero.css">
<script src="/hero/hero.js" defer></script>
```

4. If the assets don't sit next to the page, set `data-assets` to their folder, for example `data-assets="/hero/assets/"`.

   The font path in `hero.css` is relative to the CSS file, so keep `assets/` beside `hero.css`.

## Inside a React or SSR app

The TopTechSolutions site does this in `client/src/public/sections/CinematicHero.jsx`:

1. Render the same markup and add `data-tth-manual` to the section, so the script doesn't auto-start it.
2. In an effect, import `hero.js` and call `window.TopTechCinematicHero.mount(section)`. The call returns a `destroy()` function: call it on unmount, and it stops the clock, observers and audio.
3. Optionally set `section._tthAssets = { 'poses/I01.webp': url, … }` before mounting. The site uses this so Vite can fingerprint the poses.

## Configuration

**On the section element** (no JavaScript edits needed):

- `data-consult-url`: the "Get a Free Consultation" and "Let's Solve Your Challenge" link. Default `/free-consultation`.
- `data-services-url`: the "Explore Our Services" links. Default `/services`.
- `data-assets`: where the asset folder is. Default `assets/`.

**Headline, paragraph, trust points and button labels** are plain HTML in the section, so edit them there.

**Timing and story**: edit the constants at the top of `hero.js`:

- `WARP`: maps real seconds to the scene choreography, so each scene can stretch to fit its dialogue.

- `STAGES`: the 8 stage names and start times.
- `CAMERA`: the camera keyframes.
- `LINES`: the dialogue (real seconds), with each line's voice-clip id and duration. Written by `tools/build_voices.py`.
- `MOUTH`: lip-sync data for each line (how open and how round the mouth is, 30 times a second). Written by `tools/build_voices.py`.
- `ACT`: how each line is acted: the speaker's closed, small and wide mouth poses, and the gesture held in the line's pauses.
- `WORK_VIEW`, `TEST_AT`, `HOLDS`, `HANDSHAKE_AT`: when the story cuts to the laptop, starts testing, holds a thumbs-up, and ends on the handshake.
- `SEQ`: the kit's typing, demonstration and handshake loops, as [pose, milliseconds].
- `FACES`: where the two heads are in each camera view (captions are kept off them).
- `poseAt(T)`: picks the pose for any moment from all of the above. It is a pure function of time.
- `MESSAGES`: the scene captions.

Each constant has a comment explaining its format.

## Player behaviour

- **Playback:** starts muted and autoplays.
  - Pauses when scrolled out of view or when the tab is hidden, and resumes when it comes back.
  - Loops at the end.
- **Controls:** there is no play bar or stage list. The picture has two controls:
  - click or tap anywhere on the picture to pause or play it (a play sign shows while paused); with the keyboard, Tab to it and press Space or Enter;
  - the round button in the top-right corner turns the sound on and off.
  - The player still supports an optional play bar and stage buttons: put the `.tth-controls` and `.tth-journey` markup back from an earlier version and `hero.js` will drive them.
- **Scene captions** show only their headline (no "Scene 0X" numbers).
- **Reduced motion:** if the visitor has "reduce motion" on, the player starts paused on a still. Tap the picture to play it.
- **Loading:** a poster image shows instantly.
  - The poses stream in three at a time, in story order, and each is decoded before its first cut. If a pose isn't ready yet, the view's rest pose stays up.
  - Phones and small screens get the smaller pose set; large screens get the full-resolution set.
- **Sound:** off by default. When turned on:
  - each line plays its own recorded voice clip (`assets/voice/`); the consultant and the client have different voices;
  - a soft ambient bed and interface sounds are generated in the browser (Web Audio).
  - Pausing, seeking and resuming keep the voice in step with the subtitles.

## How the animation is made (and its limits)

The characters come from the TopTechSolutions full-stack motion kit you supplied: 38 poses, each a complete picture of both people, in three camera views (front, at the laptop, and the handshake). `tools/build_poses.py` crops them all to one box, so the cast never jumps, and bakes in the navy depth shadow.

The player shows one pose at a time and cuts straight to the next. There are no cross-fades and no warping, so faces, hands and mouths are always exactly as drawn. The motion comes from:

- **talking:** whoever is speaking cycles through their closed, small and wide mouth poses, picked from the loudness of their own voice clip: a syllable peak opens wide, the dip between syllables closes. Each mouth pose is held for at least a tenth of a second, so it never flickers. The client has two speaking gestures (explaining, and asking), and the consultant has one in the front view and one at the laptop;
- **gestures in the pauses:** during a real pause in a line (at least half a second) the speaker holds a gesture: the welcome, pointing at the laptop or up, the client's open hand, a thumbs-up;
- **listening:** when one person finishes, the other nods once. In between, both listen and blink now and then;
- **the work view:** from the plan to the tests the story cuts to the laptop. The consultant types (four typing poses, with a soft key click on each when sound is on), clicks the trackpad and points at the screen. Only the consultant touches the laptop;
- **the ending:** a thumbs-up from the consultant after the tests, both thumbs-up after "Your success is our success", then the handshake;
- camera moves and push-ins, a subtle breathing motion, and the animated interface graphics: problem chips, requirements, a wireframe, the full-stack plan, live code, build progress, a QA checklist, before/after, and growth.

The characters are shown crisp, with no blur and no faded edges. A soft navy depth shadow is baked into the poses (under the desk, and thrown behind the two people) to give a 3D cut-out look.

**Limits:** this is drawn-pose animation, not a 3D face rig. The mouths use three drawn shapes per speaking gesture, and follow the sound of the voice, not exact phonemes. Expressions change only where the kit has a pose for them. The kit's own preview runs silent, without lip-sync; the lip-sync here is added by the player.

**The voices are synthetic:** they were generated with Kokoro, an open-weight text-to-speech model (Apache-2.0 licence), not recorded by actors. Each character's voice is a blend of two Kokoro voices, with natural pauses between sentences, a warm EQ and a slight room sound so both sound like they are in the same office. They are clear, but a trained ear will still hear that they are synthetic.

For a premium result, record voice actors (or use a commercial voice service), save each line as `assets/voice/l01.mp3` … `l11.mp3`, and run `python3 tools/build_voices.py --measure-only`. That re-measures the lip-sync and the line durations from your recordings and updates `hero.js`.

## Rebuilding assets

```bash
python3 -I tools/build_poses.py <motion kit folder that holds webp/I01.webp … W08.webp>
```

```bash
python3 tools/build_voices.py <folder with the Kokoro model files>
```

```bash
python3 tools/build_standalone.py
```

`build_poses.py` needs Pillow and numpy. `build_voices.py` needs kokoro-onnx and ffmpeg; its setup steps are at the top of the file. `build_standalone.py` needs only Python. Run `build_standalone.py` again after any change to `index.html`, `hero.css`, `hero.js` or the assets.

## Tested

- **Tested in:** Chromium (Playwright), at 1440×900 desktop, tablet and phone sizes.
- **Results:**
  - No horizontal scroll at any size.
  - No console errors.
  - `tools/check-faces.cjs`: no caption or panel covers a face at any moment, at desktop, laptop and phone sizes.
  - The standalone file opens from disk with no network requests.
- **Controls:** tap to pause and play, the mute button, looping, pause when offscreen and reduced motion all passed automated checks.
- **Not tested:**
  - Safari and Firefox;
  - real phones;
  - voice playback on iPhone Safari and real speakers;
  - Core Web Vitals on the live host.
