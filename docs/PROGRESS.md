# Progress log

Newest first. One entry per step: date · step · what changed · what I need from you.

## 2026-12-16 · Step 9.2: Contact form submission
- **Endpoint:** `profile.contactForm` = `https://formspree.io/f/mdezdekg` (public in the HTML anyway, so not a secret).
- **`ContactForm.tsx`:**
  - With JavaScript, the message is sent in the background: the button reads "Sending…", the visitor stays on the page, and the form clears on success.
  - Field errors from Formspree are listed. Any failure (Formspree error, offline) shows "That didn't go through. Email me instead:" with your email as a link.
  - The status sits in an `aria-live` region, so screen readers announce it.
  - Without JavaScript it is still a plain POST to Formspree.
  - A hidden `_gotcha` honeypot field makes Formspree drop bot submissions.
- **New texts, DRAFT:** "Sending…", "Signal received. I'll get back to you soon.", "That didn't go through. Email me instead:".
- **Verified** (headless Chrome, preview build, Formspree's replies simulated, so no email was sent; 7/7 pass):
  - The form becomes usable after Light the Signal.
  - The browser blocks an empty form, a bad email and a message under 10 characters, with clear messages, and nothing is sent.
  - Success: sent as JSON in the background, stays on the page, form cleared.
  - Formspree rejecting a field: its message plus the email fallback.
  - Network failure: error plus email fallback, and the button works again.
- **What I need from you:** send one real test message (see below) and check that it reaches your inbox. Formspree's first submission may also send a one-time "confirm this form" email; confirm it.
- `node scripts/list-todos.ts` now lists only the 2 Membition items.

## 2026-12-16 · Draft approvals (round 2)
- You approved the rest as written:
  - the hero one-liner;
  - the About / Wayne File text (both sides);
  - the Joker, Riddler and Two-Face poster alt texts;
  - all section titles and UI labels, including the contact intro.
- `src/data/portfolio.ts` now has **no DRAFT markers left**. No visible text changed.

## 2026-12-16 · Draft approvals (round 1)
- You approved 4 drafts as written: the Penguin poster alt text, the boot-screen lines, the Konami easter-egg message and the link-preview image alt. Their DRAFT markers are gone from `src/data/portfolio.ts`. No visible text changed.
- **Still marked DRAFT, for a second round:**
  - the hero one-liner (`profile.oneLiner`);
  - the About / Wayne File text;
  - the section titles and UI labels (`ui`);
  - the Joker, Riddler and Two-Face poster alt texts.

## 2026-12-16 · Step 12.5: Verify production
- Pushed `dark-knight-v2` and fast-forwarded `main` to `53941ad` (steps 11.1–11.9 plus Phase 12 notes). Vercel served it about 60 s later.
- **Live checks on https://rupam-mahato-portfolio.vercel.app/:**
  - Files: `og.jpg`, `robots.txt`, `sitemap.xml`, both hero videos and both posters return 200 with the right types.
  - `styleguide.html` is a 404 (good).
  - Canonical, Open Graph, Twitter and JSON-LD `Person` tags are present in the served HTML.
  - `/api/stats/github`, `/leetcode` and `/codeforces` all return live numbers.
- **Lighthouse on the live URL** (2 runs each):

  | | Performance | Accessibility | Best Practices | SEO |
  |---|---|---|---|---|
  | Desktop | 97–99 | 100 | 100 | 100 |
  | Mobile | 91–95 | 100 | 100 | 100 |

  This matches the 11.9 local scores.
- **Left:**
  - The contact form can't deliver until you give me the Formspree endpoint (9.2).
  - Paste the URL into a LinkedIn or WhatsApp message to see the preview card for real.
- **Rollback if ever needed:** Vercel "Instant Rollback", or redeploy tag `v1-old-portfolio`.

## 2026-12-16 · Phase 12: launch status
- **12.2 Preview deployment** and **12.4 Merge to main: done in practice.** You had me push `dark-knight-v2` and fast-forward `main` after each step, so production has served v2 since Phase 1. Checked today on the live site: `/api/stats/github`, `/leetcode` and `/codeforces` all return 200 with live numbers.
- **12.1 TODO sweep: blocked on you.** `node scripts/list-todos.ts` lists 3 items:
  - `profile.contactForm` (your Formspree endpoint, step 9.2);
  - `projects[2].screenshot` (the Membition chatbot screenshot, step 1.32);
  - `projects[2].github` (the Membition repo URL, or say "none" and I'll drop the link).
- **12.3 Your review** and **11.10 Real devices** are yours.
  - Look at the site on your phone and tablet (the video hero, iOS Safari's MP4).
  - Approve the DRAFT texts: Penguin poster alt, boot lines, easter-egg toast, OG image alt.
  - Do the NVDA pass from 11.7.
- **12.5 Verify production:** runs after the next push (steps 11.1–11.9 are committed but not live yet). Then I'll check `og.jpg`, `robots.txt`, `sitemap.xml` and the meta tags on the live URL, and run Lighthouse against it.

## 2026-12-16 · Step 11.9: Lighthouse pass
- **Final scores** (Lighthouse 13.8 via `npx`, production build on `npm run preview`; 4 desktop runs, 2 mobile):

  | | Performance | Accessibility | Best Practices | SEO | Blocking time | LCP | CLS |
  |---|---|---|---|---|---|---|---|
  | Desktop (target ≥ 80 / 95 / 95 / 95) | **99** ×4 | 100 | 100 | 100 | 10 ms | 0.3 s | 0.001 |
  | Mobile (target ≥ 70) | **93–94** | 100 | 100 | 100 | 290–300 ms | 1.1 s | ≤ 0.015 |

- **Before the fixes:** desktop 77 (72–85 across runs, under the 80 target), mobile 75–76, blocking time 310–690 ms on desktop.
- **Fix 1: WebGL probe.** `capability.ts` created a throwaway WebGL2 context just to ask "is WebGL2 supported?", which cost 700 ms of main thread. It now checks whether the API exists.
  - That would miss a GPU that has the API but can't make a context. So `LazyCanvas` now has an **error boundary**: if a scene fails to start, the site switches to its non-3D versions (hero video, evidence board, …) for the rest of the visit instead of crashing React.
  - Tested by forcing every WebGL context to fail: the page survives with the video hero and the evidence board, and logs one warning.
- **Fix 2: shader warm-up.** The hero's first frame stalled while the GPU compiled every shader.
  - The canvas now waits (`frameloop="never"`) while `compileAsync` compiles them in parallel off the main thread. Then it starts drawing and fades in, still fully visible about 0.75 s after load.
  - The warm-up binds a render target when post-processing is on, because three.js builds different shader variants off-screen. Without that it compiled variants the first frame never used, which was my first attempt (desktop still 72–83).
- **Re-checked after the fixes:** hero screenshot (bloom, signal, skyline intact, 95 fps, clean console). Also still passing: video fallback 5/5, at most 2 live WebGL contexts, adaptive quality drops.
- Not part of the targets: Lighthouse 13's new "agentic browsing" category scores 50 (it wants an `llms.txt` file). Skipped as not needed. Say if you want one.

## 2026-12-16 · Step 11.8: SEO and social tags
- **One URL in the data:** `ui.meta.url` = `https://rupam-mahato-portfolio.vercel.app/` (D11), plus `ui.meta.ogImageAlt` (**DRAFT**, please approve).
- **Filled at build time** by the `site-meta` plugin into the static `dist/index.html`, so crawlers see them without JS:
  - canonical;
  - Open Graph (type, url, site name, title, description, image with type, size and alt);
  - Twitter `summary_large_image` tags;
  - JSON-LD `Person`: name, alias, url, image, job title, description, email, alma mater (IIT Kharagpur), and `sameAs` your 4 profiles.
- **`robots.txt`** (allow all, points to the sitemap) and **`sitemap.xml`** (the one page) are written by the same plugin from `ui.meta.url`. Change the domain in one place and all of it follows.
- **Link-preview card `public/og.jpg`** (1200×630, 95.9 KB): the emblem, "JAMSHEDPUR · IIT KHARAGPUR", your name and "Full Stack & AI Engineer, Aspiring PM" over a landscape frame of the hero scene, in the site's own fonts.
  - The text comes from the data file.
  - It's a JPEG, not the planned PNG: the rainy frame is 96 KB as JPEG but 197 KB as even a 64-colour PNG (≤ 150 KB budget).
- **Verified** against `npm run preview`:
  - `/og.jpg` (200, image/jpeg), `/robots.txt` (200), `/sitemap.xml` (200).
  - All 11 tag kinds present in the built HTML, no unfilled placeholders.
  - The JSON-LD parses as a schema.org `Person`.
  - `styleguide.html` is not in `dist/` (preview's fallback serves the home page at that URL; on Vercel it's a 404).
- **For you after deploy (optional):** paste the live URL into validator.schema.org and into a LinkedIn post draft, to see the card as others will.

## 2026-12-16 · Step 11.7: Accessibility audit
- **Lighthouse accessibility: 100 desktop, 100 mobile.** Run with `npx lighthouse@13.8.0 … --only-categories=accessibility` against the preview build.
- **axe-core 4.14** (the engine inside Lighthouse; a temporary test copy, not added to the project) with WCAG 2.0/2.1/2.2 A and AA plus best-practice rules, run five times: once with each 3D section live and its DOM overlay mounted (hero, road, Batcomputer, belt, Trophy Room). Lighthouse alone only sees the page as it first loads. **0 violations** every time.
- **Keyboard walk**, Tab from the top on desktop with all scenes live: 42 stops, then out of the page (no trap).
  - Skip link → brand → 8 nav links → sound → scroll cue → Batman toggle → case file disclosure → 3 project monitors → belt tabs and items → 4 trophy cases → 4 × (profile link, flip) → Light the Signal → email, résumé, 4 profiles.
  - Every stop has a visible focus ring and is scrolled into view, and the order never jumps backwards.
- **Every 3D interaction has a DOM twin:**
  - Monitors: "Open …" buttons.
  - Belt: a tablist.
  - Trophy cases: "Light the case" buttons.
  - Road: every case file is in the DOM (off-screen ones `sr-only`), and focusing one drives the car to it.
- **What I need from you:** a quick NVDA pass on your Windows laptop (I can't drive a screen reader here). Start NVDA, open the site, press H to hop headings, then Tab through once. Listen for anything read twice or not at all.

## 2026-12-16 · Step 11.6: Reduced-motion audit
- **Passed; no fixes needed.** Headless Chrome, preview build, 1366×900, `prefers-reduced-motion: reduce` emulated. A spy logged every CSS or Web animation that ran with a non-zero length, every 25 ms, and counted animation frames.
- **Scrolling the whole page with the wheel:**
  - It reaches the bottom on native scroll (no Lenis, `scroll-behavior: auto`).
  - No 3D canvas, no video (poster only), and static role list in place of the typewriter.
  - Nothing waits for a reveal and no text is stuck invisible. Stat counters show their final numbers.
- **Every interactive effect, triggered:**
  - The Wayne ⇄ Batman toggle swaps without the type-in.
  - The poster flip is an instant swap (no 3D spin, no tilt).
  - Case files open.
  - Konami gives the toast only, no bat swarm.
  - Light the Signal goes straight to the form.
- **Movement:** zero animations or transitions with a real duration, and **0 animation frames in 2 s** idle.
- The one thing that changes over time is a 150 ms colour fade on the toggle's border, like the hover colours on links. Colour and opacity changes are allowed under reduced motion (WCAG 2.3.3 is about movement), so it stays.
- How this holds together:
  1. The duration tokens drop to 0 under reduce.
  2. Every `animate-*` class is `motion-safe:`.
  3. `wants3D` keeps every canvas (lightning, parallax, flips) away.
  4. JS effects check `reducedMotion` (Lenis, reveal, stat counters, swarm, typewriter, the signal sequence).

## 2026-12-16 · Step 11.5: Mobile hero video fallback
- **The loop:** 8 s of our own hero scene, rain, signal, searchlights and skyline. Recorded off the canvas on the real GPU at high quality, portrait.
  - It's a seamless loop: the last second cross-fades into the first, and the jump from last to first frame measures the same as an ordinary frame step (PSNR 32.7 vs 32.6 dB).
  - `hero-loop.webm` (VP9) is 1.92 MB and `hero-loop.mp4` (H.264, for older iPhones) 1.88 MB, both under the 2.5 MB budget.
  - Posters: `hero-poster.webp` (portrait, 29.9 KB) and `hero-poster-wide.webp` (landscape, 68 KB). The wide one stops a desktop with reduced motion getting a blurry crop of a portrait frame.
- **Who sees what** (`HeroFallback` in `Hero.tsx`):
  - Desktops and tablets get the live 3D and **never request** any of it.
  - Phones (and no-WebGL devices) get the muted, inline, looping video.
  - Reduced motion or Save-Data gets the poster only: no video element, no download, no autoplay.
- **Poster at once:** a media-queried `<link rel=preload>` in `index.html` fetches the right poster while the HTML is still arriving (about 18 ms after navigation in testing). Only the screens that will use it fetch it, and each orientation gets its own file.
- **Verified** (headless Chrome, preview build; 5/5 pass):

  | Setup | Result |
  |---|---|
  | Desktop 1366×900 | 3D canvas; zero `/video/` requests |
  | Phone 390×844 | poster at 18 ms, WebM at 390 ms, playing |
  | Phone landscape | wide poster, playing |
  | Phone + reduced motion | portrait poster only |
  | Desktop + reduced motion | wide poster only |

  Text stays readable over the video (screenshot checked).
- **Worth a look on your phone:** iOS Safari picks the MP4. I couldn't test Safari here.

## 2026-12-16 · Step 11.4: Lazy loading and context audit
- **Passed; no fixes needed.** Headless Chrome on the real Intel GPU, production build, 1366×900. I scrolled top to bottom three times in 450 px steps, with a spy on every WebGL context and the Network log on.
- **Live contexts:** at most **2 at once** (scrollY 5850, the road leaving as the Batcomputer arrives). 17 were created over the three passes and all but the hero's were released; one was alive back at the top.
- **Scene code downloads about one screen ahead of its section** (the 25% IntersectionObserver margin):

  | Scene code | Requested at scrollY | Section starts at |
  |---|---|---|
  | Hero, City | 0 | 0 |
  | Road | 1350 | 1840 |
  | Batcomputer | 5850 | 6475 |
  | Belt + environment | 6750 | 7556 |
  | Trophy Room | 8100 | 8733 |

  Also at load: `gsap` + `SplitText` (hero name reveal) and `lenis`.
- **Console** over all three passes: no "too many WebGL contexts" warning. The only message is three.js's `THREE.Clock` deprecation from inside react-three-fiber.

## 2026-12-16 · Step 11.3: Adaptive quality
- **`AdaptiveQuality.tsx`** (drei `PerformanceMonitor`) inside all five canvases.
  - It averages fps over 250 ms windows and judges every 10, about 2.5 s.
  - Mostly under 40 fps (on a 60 Hz screen; 60 on a 100 Hz+ one) sheds a tier, high → medium → low. Mostly at the refresh rate wins one back.
  - The tiers already drive DPR (1.5× vs 1×), post-processing (off at low), rain count and building density.
- **Ceiling, not override:** the device class (desktop high, tablet medium) is now a ceiling in `capability.ts`. Resizes used to reset the tier to the device's, undoing any drop. `?quality=` still pins a tier for testing, with no adapting.
- **No ping-pong:** after 3 reversals (down then up, or up then down) the tier stays put. drei's own `flipflops` wasn't usable: it counts the repeated "slow" verdicts at the lowest tier too, so in testing it used up its budget and froze the tier at low for good.
- **`?debug`** shows the live tier as a badge on each scene.
- **`AdaptiveDpr` not added:** it only reacts to `performance.regress()`, which only camera controls call, and we have none.
- **Verified** on the real Intel GPU (headless, so uncapped at about 140 fps):
  - 6× CPU throttling still gave 67 fps there, above the limit for a 140 Hz "screen". So I used 20×, which gave about 20 fps.
  - Under 20×: high → medium at 3.4 s, → low at 7.1 s.
  - Throttle lifted: → medium at 2.6 s, → high at 5.2 s, fps back to 140.
  - Alternating throttle on and off: high → medium → low → medium → high → medium → low → medium, then frozen through two more cycles.
- Worth a feel on your laptop: on its 60 Hz screen the 6× DevTools throttle should trip it as the plan describes.

## 2026-12-16 · Step 11.2: Model and texture compression pass
- **Nothing to compress:** no GLB, texture or audio file ships. The figure, car, city, cave, belt, trophies, every texture and the rain and thunder are all generated in code (your asset decision, 1.22–1.25).
- **Every shipped file is within its ASSETS.md budget:**
  - Posters: 136.9 / 145.8 / 144.9 / 141.4 KB (≤ 150; lazy-loaded).
  - Screenshots: 19.5 + 8.5 and 84.5 + 35.8 KB (≤ 250 / ≤ 80 for phones).
  - Fonts: 47.2 / 39.5 / 37.1 KB.
  - Icons, emblem, cursor, favicon: all ≤ 4 KB.
- **Removed** the empty `public/audio`, `public/models` and `public/textures` placeholder folders, which were copied into every build for nothing. PLAN.md §6 now lists the folders that exist.

## 2026-12-16 · Step 11.1: Bundle audit
- **Budgets** (production build, gzip; measured with `npx vite-bundle-visualizer`, not added to `package.json`):

  | What loads | Size | Budget |
  |---|---|---|
  | Initial JS (`index`: react-dom 99 kB, our code 48.5 kB, simple-icons 18.9 kB, react 4.8 kB, …) | 116.4 kB | ≤ 150 kB ✅ |
  | Initial CSS | 10.5 kB | (none) |
  | Shared 3D chunk (three core 226 kB + react-three-fiber 63 kB, before compression overlap) | 244.2 kB | (part of each 3D budget) |
  | Hero: shared + `HeroCanvas` 30.6 + `City` 2.4 | 277.2 kB | ≤ 350 kB ✅ |
  | Skills belt: shared + `BeltCanvas` 15.6 + `RoomEnvironment` 0.9 + `BufferGeometryUtils` 1.6 | 262.3 kB | ≤ 350 kB ✅ |
  | Road: shared + `RoadCanvas` 6.5 | 250.7 kB | ≤ 350 kB ✅ |
  | Batcomputer: shared + `BatcomputerCanvas` 6.3 | 250.5 kB | ≤ 350 kB ✅ |
  | Trophy Room: shared + `TrophyCanvas` 2.9 | 247.1 kB | ≤ 350 kB ✅ |
  | On demand: `gsap` + `SplitText` (hero name) 30.9, `lenis` 6.2, `BatSwarm` 1.0 | (none) | (none) |

  The shared chunk is downloaded once and cached, so each further 3D section costs only its own few kB.
- **Trimmed:** `n8ao`, an SSAO pass we never use, shipped whole in the hero chunk (21 kB gzip). `@react-three/postprocessing`'s index imports it at the top, and n8ao doesn't declare itself side-effect free. One rolldown `moduleSideEffects` rule in `vite.config.ts` drops it. **Hero chunk: 51.8 → 30.6 kB.** No other chunk changed size.
- Nothing else to trim: the shared chunk is three core plus fiber; `simple-icons` is already per-icon imports (41 icons); drei is already per-component.
- The shared chunk is named `Stats` because drei's `<Stats>` (behind `?debug`) is its first importer. The name is cosmetic; stats.js itself is 1.2 kB.
- **Verified** on the real Intel GPU: hero (bloom intact; screenshot), road, Batcomputer, belt and Trophy Room all render. Only one console message: `THREE.Clock` deprecated, from inside react-three-fiber, not our code.

## 2026-12-16 · Step 10.6: Konami easter egg (Phase 10 complete)
- **`KonamiEgg.tsx`** (main chunk, +0.4 kB gzip): listens for ↑↑↓↓←→←→BA anywhere except text fields (a field resets the sequence, so the form is unaffected). An extra ↑ at the start (↑↑↑↓↓…) still counts.
  - It fires once per press-through, and entering the code again while it plays is ignored.
  - The message, `ui.easterEgg.toast` (DRAFT), shows for 4 s in a `role=status` live region at the bottom of the screen.
- **`BatSwarm.tsx`** (lazy, 0.95 kB gzip), loaded only when the code is entered:
  - 28 emblem bats sweep left to right at random heights, sizes and speeds, flapping, rimmed in signal yellow so they read on the night sky.
  - A Bat-Signal top right flickers on twice (inside WCAG 2.3.1), holds, then fades.
  - It uses Web Animations only, is click-through and `aria-hidden`, and is gone after about 3.5 s.
- **Reduced motion:** the message only, no swarm.
- **Fixed on the way:** the first pass drew black bats that vanished into the sky (only their faint glow showed), so they got a lighter fill and a sharper rim. Also, a stray extra ↑ restarted the sequence.
- **Verified** in headless Chrome, production build, 8 checks:
  - Nine of ten keys do nothing; the full code shows the swarm and message.
  - Re-entering during play still shows one swarm; everything is gone after about 4.5 s; ↑↑↑↓↓… triggers.
  - Typed in the form textarea: no trigger, and the text lands in the field.
  - Reduced motion: message only. The message is in a live region.
  - A screenshot at 1.5 s shows the swarm mid-flight, the signal and the message.
- Need from you: approve or reword the DRAFT message ("Signal received. Gotham sleeps a little easier tonight.").

## 2026-12-16 · Step 10.5: Bat cursor
- **CSS only** (`src/index.css`, base layer), inside `@media (pointer: fine)`: `<html>` gets `url(/cursor/bat.svg) 16 16, auto` (the 1.16 asset, hotspot at its centre).
- Links, enabled buttons, `<summary>`, labels, selects and `role=button|tab` keep the hand; text inputs and the textarea keep the I-beam.
- The 3D hovers (Batcomputer screens, display cases, belt pouches) set `pointer` inline on `<body>`. That beats the inherited bat, so they still show the hand.
- **Verified** with computed styles in headless Chrome, production build, 5 checks:
  - Desktop: body, paragraphs and headings show the bat. Nav links, buttons and summaries show the hand.
  - Text fields show `text`; the disabled send button keeps its `not-allowed`.
  - A canvas under a 3D hover shows the hand, then the bat again.
  - Touch emulation (820×1180): no bat anywhere.
- Not checked: how the cursor looks on screen (headless screenshots don't draw the cursor). Its look was approved in 1.16.
- Need from you: nothing.

## 2026-12-16 · Step 10.4: Sound toggle
- **`SoundToggle.tsx`** in the nav (after the section links; beside the menu button below `lg`), only after hydration. It's a speaker button with `aria-pressed`, labelled "Rain and thunder sound" (`ui.nav.sound`), muted grey off and signal yellow on. Off by default.
- **Audio start:** browsers only allow audio from a user gesture, so the first "on" starts the rain inside the click itself. The choice is saved in `localStorage`. A remembered "on" shows pressed on the next visit, and the rain starts on the visitor's first click or key press.
- **Thunder:** each `lightning` event (3.10) plays a strike. `thunder.ts` delays it by distance (far = up to ~3 s) plus 0.05–0.4 s of randomness.
- **Hidden tab:** suspends both audio contexts instead of closing them, so they resume on return without a new gesture. New `pause()` in `rain.ts` and `thunder.ts`.
- **Main chunk +1.8 kB gzip:** the audio modules are imported up front so the click can start them synchronously. A lazy import would lose the gesture in Safari.
- **Verified** in headless Chrome (real Intel GPU), production build, with an AudioContext spy. 8 checks:
  - On load there's no AudioContext at all.
  - A click starts the rain (running), shows pressed and saves "on".
  - A natural strike at distance 0.55 started thunder 1.95 s later (expected 1.70–2.05 s).
  - Hidden tab: both contexts suspended; visible again: both running.
  - Off: the rain context is closed after its fade, and "off" is saved.
  - A remembered "on" in a new tab shows pressed with no audio until a click, which starts it.
  - Screenshots of the nav at 1366 and 900 px.
- Not checked: how it sounds (headless has no speakers). Worth a listen.
- Need from you: nothing.

## 2026-12-16 · Step 10.3: Section transitions
- **`useReveal`** (`src/lib/motion.ts`), used once in `SectionShell`, so all seven sections below the hero share one transition:
  - The kicker, title and content fade up 1.5 rem in turn (0 / 80 / 180 ms), with the motion tokens (`--duration-slow`, `--ease-noir`).
  - The title also clears through a fog wipe: a soft mask edge sweeps left to right.
  - CSS lives in `index.css`.
- **Progressive enhancement:** the HTML has everything visible. Only after hydration is a section still below the fold hidden, so nothing on screen ever blinks out.
  - It reveals once, when it scrolls in or focus moves into it (Tab can't land in invisible content).
  - About a second later the attribute is removed, so the reveal styles can't override the section's own transitions.
  - Reduced motion and JS off: nothing is hidden.
- **IntersectionObserver instead of ScrollTrigger:** nothing else on the site uses ScrollTrigger, and loading GSAP for this would add weight for no gain. Main chunk +0.2 kB gzip.
- **Verified** in headless Chrome (real Intel GPU), production build, 7 checks:
  - All 7 sections wait after hydration, then reveal in page order while scrolling.
  - Afterwards everything is fully visible and the attributes are gone.
  - Focus into a hidden section reveals it.
  - On a `#projects` deep link, neither the target nor anything above it is hidden.
  - Reduced motion and JS off: nothing is hidden.
  - A screenshot mid-reveal looked right.
- Need from you: nothing.

## 2026-12-16 · Step 10.2: Lenis smooth scroll
- **`SmoothScroll.tsx`:** Lenis, loaded after hydration as its own chunk (6.2 kB gzip; main chunk +0.3 kB). Only on mouse/trackpad devices without reduced motion. Touch keeps native scrolling, and Lenis also follows a later reduced-motion change by itself.
- **No GSAP ticker or ScrollTrigger sync**, though the plan named them: nothing on the site uses ScrollTrigger. The road, nav and observers read the real window scroll, which Lenis moves. So Lenis runs on its own `autoRaf`, and GSAP stays out of the main chunk.
- **Same-page links** clicked with a pointer glide to their target (honouring `scroll-margin`) and push the hash. Lenis's own `anchors` option doesn't cancel the browser's jump, so I don't use it. Keyboard-activated links (skip link, Enter on a nav link) are left to the browser, which also moves focus.
- `allowNestedScroll` keeps the wheel inside the case-file card and project panel when they overflow.
- **Bug caught and fixed:** for about a second after a wheel tick, Lenis kept gliding to its old target and swallowed PageDown and Space. Any key press now calls `lenis.reset()`, handing scrolling back to the browser.
- **Verified** in headless Chrome (real Intel GPU), production build, 11 checks:
  - The wheel glides (67 frames, 300 px → 299).
  - PageDown and Space scroll, including 200 ms after a wheel. Home returns to the top.
  - A nav click glides to `#projects`, 64 px from the top (its scroll-margin), and updates the hash.
  - Road checkpoints advance 0 → 1 → 2 → 3 under the smooth wheel.
  - A scrollable box scrolls itself, not the page.
  - Skip link: Tab, then Enter, moves focus to `<main>`.
  - Touch emulation and reduced motion: Lenis isn't loaded.
- Not checked: a real trackpad (headless only sends wheel events). Worth a feel on your laptop.
- Need from you: nothing.

## 2026-12-16 · Step 10.1: Loader: Batcomputer boot sequence
- **`Loader.tsx`:** a full-screen night overlay with the emblem, four boot lines from `ui.boot.lines` (DRAFT) and a signal-yellow progress bar. It's decorative (`aria-hidden`); the real content is in the HTML underneath.
- **When it shows:** decided by the `index.html` head script before first paint, so it never pops in over content. It shows only on the first visit in a tab, with no reduced motion, no `#anchor` in the URL, and a screen that gets the 3D hero (shorter side ≥ 600 px, no Save-Data). After hydration it bows out at once if the device can't run the 3D hero (e.g. no WebGL2).
- **Progress from real milestones:** line 1 with the HTML, lines 2–3 at hydration, "Signal online" when the hero scene draws its first frame (new `heroReady` flag set from `HeroCanvas`). Then it fades out.
  - Not drei `useProgress` as planned: the hero loads no files, and drei in the main chunk would bring three.js with it.
- **2.5 s cap, twice:** JS starts the fade by 2.2 s, and a CSS animation does the same with no JS at all.
- **Hero name reveal** now waits for the loader (new `booted` flag), so it plays in view instead of behind the overlay. Its CSS failsafe moves to 2.8 s while booting.
- **Main chunk:** +0.5 kB gzip (113.2 → 113.7 kB); three.js stays out.
- **Verified** on the production build in headless Chrome:
  - First visit, 3 runs each on SwiftShader and on the real Intel GPU: the fade ended at 1.63–2.44 s.
  - Reload, reduced motion, 400×800, an `#projects` link and JS off: no loader.
  - LCP is the hero one-liner at 824 ms, not the loader.
- Need from you: approve or reword the DRAFT boot lines in `ui.boot.lines`.

## 2026-12-16 · Step 9.3: Footer links and credits
- Most of this shipped with 2.10. Checked against the "Done when" list:
  - Email, Tech résumé and the four profile icons all come from data.
  - A TODO URL renders as a placeholder.
  - The credits line renders only when `credits` lists something.
- Fix: credit links now use `ExternalLink` (new tab, ↗ cue; a TODO URL shows as "Classified"), like every other external link. Before, they were plain same-tab anchors.
- Credits audit: nothing needs one. Every asset is original, the fonts are OFL (licence files in `public/fonts/`) and the Devicon icons are MIT (credit comment kept in each file). So `credits` stays empty and the line stays hidden.
- Done out of order: 9.2 (contact form) is still waiting for your Formspree ID, but 9.3 doesn't need it.
- Verified: lint and build pass. Server-rendered the footer with no credits (copyright only) and with two sample credits (an external link, and a TODO URL rendered as "Classified").
- Need from you: nothing.

## 2026-12-16 · Step 1.29: Villain poster: Penguin (original, symbol-based)
- **Penguin symbol** (`penguinUmbrella` in `poster.ts`): an open umbrella in profile, in the rain under a street lamp, with a cracked monocle hanging from its crook on a chain.
  - The lamp lights the fog behind the umbrella, so it reads as a silhouette. The canopy prints in both plates (violet-black). Its lit panels show more of the violet spot ink `#5b3c7d`, and it's beaded with drops and trimmed in violet along the scalloped rim.
  - Rain streaks, a wet street with the lamp's reflection and ripples. The monocle lens has a glint, a crack and a violet tint.
- **Caught on the way:** the first draft used a dark night backdrop, which swallowed all the black line art. Switching to a lit-fog backdrop fixed it.
- `public/posters/penguin.webp`: 141.4 KB (budget 150). Joker, Riddler and Two-Face re-render byte-identical. The LinkedIn profile has `poster` with DRAFT alt text.
- Membition screenshot (1.32) stays blocked; you don't have one yet.
- Need from you: approve or reword the DRAFT Penguin alt text.

## 2026-12-12 · Content: private links removed, single résumé (step 1.33)
- Your call: the Megalith repo is private, the Membition chatbot's hosted link went to the client, and there is no Product résumé.
- `src/data/portfolio.ts`: dropped `projects[1].github` and `projects[2].live` (absent links simply aren't shown), `profile.resumes.product` and the `resumeProduct` label. The footer shows the Tech résumé link alone. Step 1.33 is done.
- Verified: tsc, lint and build pass; no "Product résumé" or "Available on request" left in the prerendered HTML.
- Remaining TODOs: Formspree ID (9.2), Membition screenshot and GitHub link.

## 2026-12-12 · Step 1.28: Villain poster: Two-Face (original, symbol-based)
- **Two-Face symbol** (`twoFaceCoin` in `poster.ts`): a close-up of an original coin on a dark wood table, scarred on one side. No real currency design.
  - Clean half: domed silver with a lit beaded rim, a top-left glint and an embossed pair of unbalanced scales (light emboss in the tone, crisp black line on top).
  - Past a jagged line just right of centre: scorched, mottled, pitted and gouged (black cuts with bright lips), with a burnt-orange heat tint `#a85a24` in the spot ink. The rim stays intact all round, so the coin's edge reads against the table.
  - A spent match lies beside it.
- **Bug caught on the way:** the clip that keeps the crisp scales on the clean half used a helper that cleared the path, so the scales drew only on the scorched side and vanished. Fixed in the helper; found by checking a 1:1 crop.
- `public/posters/two-face.webp`: 144.9 KB (budget 150). Joker and Riddler re-render byte-identical. The Codeforces profile has `poster` with DRAFT alt text.
- Verified: tsc, lint and build pass; the poster `<img>` is in the prerendered HTML; screenshot of the Rogues Gallery shows three posters and the Penguin placeholder.
- Need from you: approve or reword the DRAFT Two-Face alt text.

## 2026-12-12 · Step 1.27: Villain poster: Riddler (original, symbol-based)
- **Riddler symbol** (`riddlerWall` in `poster.ts`): a crime-scene flash photo of a big question mark spray-painted on a brick wall.
  - Running-bond bricks of varied tone with pits and chips; the pavement; a hot flash centre falling off to dark corners.
  - The question mark: a hand-held-can hook and dot with an overspray halo and flecks, drips running down from the strokes, and the paint thinner over the recessed mortar. The black plate is knocked back under the paint so the green reads.
  - An evidence tent marker ("1") and a black-and-white forensic scale bar.
- **Shared renderer changes:**
  - Each symbol now brings its own spot ink: Joker red `#a3322a`, Riddler green `#2f7d42`.
  - The small "a.k.a." line skips the heavy wear (it had eaten the L of LEETCODE) and only gets light specks.
  - The torn corner is bottom-left or bottom-right by seed: Joker left, Riddler right, Two-Face right, Penguin left. So posters side by side don't look copy-pasted.
  - Joker re-exported for the last two changes (136.9 KB).
- `public/posters/riddler.webp`: 145.8 KB (budget 150). The LeetCode profile has `poster` with DRAFT alt text.
- Verified: tsc, lint and build pass; both poster `<img>`s are in the prerendered HTML; screenshot of the Rogues Gallery shows Joker and Riddler next to the two placeholders.
- Need from you: approve or reword the DRAFT Riddler alt text.

## 2026-12-12 · Step 1.26: Villain poster: Joker (original, symbol-based)
- **`src/lib/textures/poster.ts`**: a canvas renderer for all four posters (1.27–1.29 only add a symbol). 800×1100, seeded so re-exports match:
  - **Paper:** warm stock, mottling, foxing, a coffee ring and a tide mark, two folds (shaded half, groove and ridge), browned edges, grain, a torn-off bottom-right corner (transparent) and yellowed tape on the top corners.
  - **Print:** a black plate and a faded red spot plate, the red slightly out of register; ink multiplied into the paper and worn (specks, bald patches, scratches, extra wear along the folds).
  - **Words:** WANTED, the villain and "a.k.a. <platform>", taken from the content file (`ui.rogues`, `profiles`) in Montserrat and JetBrains Mono.
  - **Joker symbol:** an original joker playing card, tilted on a dark backdrop with faint height lines. Jester's cap with bells, a wide grin with teeth and red lips, "JOKER" corner indices, a crack through the grin and chipped edges. Shading is halftoned (45° black, 15° red); the line art stays solid. No character likeness.
- **Styleguide:** new "Wanted posters (canvas)" panel draws each poster once the fonts load and offers Export (WebP at the highest quality under 150 KB). Re-export if a villain, platform or label changes.
- `public/posters/joker.webp`: 136.7 KB (budget 150). Encoded in headless Chrome from the panel (no new tool).
- **Data:** `Profile.poster?: { src, alt }`; Joker has one. **`WantedPoster`**: shows the image when set (lazy, async, width/height, drop shadow that follows the torn edge), else the placeholder. Cards are now 8:11 to match the print.
- Verified: tsc, lint and build pass; the prerendered HTML has the poster `<img>` with its alt text; screenshot of the Rogues Gallery shows the poster next to the three placeholders.
- Need from you: approve or reword the DRAFT poster alt text in `profiles`.

## 2026-12-12 · Steps 1.30 + 1.31: Load Balancer and Megalith screenshots
- From your 3 screenshots: Load Balancer uses the Ring Console view (controls + hash ring), cropped from the left edge so the stats panel isn't sliced; Megalith is cropped from the left so the logo and nav stay whole. The Ring Console landing page is unused.
- `public/screens/`: `consistent-hashing-lb.webp` 19.5 KB + `-800` 8.5 KB; `megalith-website.webp` 84.5 KB + `-800` 35.8 KB (budgets 250 / 80 KB). Cropped to 16:10 and encoded at q 0.85 with headless Chrome's canvas (no new tool).
- `ProjectCard`: `srcSet` with the 800 w twin and `sizes="(min-width: 1024px) 40vw, 100vw"`, so phones load the small file.
- Verified: tsc, lint and build pass; both `<img>` tags are in the prerendered HTML with width/height, lazy and async; the Batcomputer monitors show both screenshots on the real GPU (ANGLE/D3D11); Membition still shows the CLASSIFIED placeholder.
- Need from you: Membition screenshot (1.32).

## 2026-12-12 · Content: CGPA removed, Tech résumé linked
- Removed the IIT Kharagpur CGPA from `education`; `WayneFile` now joins institute, year and score only when present, so the line reads "IIT Kharagpur · 2027".
- `profile.resumes.tech` points at your Google Drive résumé (opens in a new tab). Step 1.33 is half done: Product résumé is still TODO.
- Verified: tsc, lint and build pass; no "CGPA" in `dist/index.html`; the Tech button links to the Drive file.
- Need from you: Product résumé link.

## 2026-12-12 · Content: links from you
- Filled in `src/data/portfolio.ts`: email, LinkedIn handle and URL (Penguin card), Megalith live link, Load Balancer live and GitHub links.
- Verified: lint and build pass, and all five values appear in the prerendered `dist/index.html`.
- Need from you: Formspree form ID, 2 résumé links, 3 screenshots, Megalith GitHub link (or say it stays private), Membition live and GitHub links (or say they stay private).

## 2026-12-12 · Step 1.25: Realistic armoured car (built in code)
- **Your choice:** option (a), so it is built in code with nothing downloaded and no licence to credit. It is an original design, not any film or comic car.
- **Shell** (`carBody.ts`): lofted from a cross-section every 5 cm along the car, giving one smooth surface:
  - wide haunches over the axles and a pinched waist;
  - a low nose and a Kamm tail with a lip;
  - wheel wells notched into the lower corners along an arch round each wheel;
  - a smoked-glass canopy on the crown with tumblehome.
- **Materials:** clear-coated gunmetal paint, dark mirror glass and metal rims. They reflect a tiny night environment (dim sky glow plus two sodium-lamp strips) that the car bakes once for itself, so the road's lighting is unchanged.
- **Wheels:** lathe tyres and five-spoke rims. They are still separate groups `wheel-fl/fr/rl/rr` that Drive spins, and the far-side rims are mirrored to face outwards.
- **Lights:** a full-width red tail-light bar with returns, and two headlight slits.
- **Shadow:** a soft contact shadow under the car.
- **Size:** about 10k triangles, 16 draw calls, 0 bytes of assets. The RoadCanvas chunk is 6.5 kB gzip.
- **Removed:** `BatmobilePlaceholder`. The styleguide slot now shows `Car` (budget 12k).
- Checks:
  - `node scripts/check-car.ts`: faces point outwards (hull 94% (the rest are wheel-well walls facing the wheels), canopy 98.5%) and stay within the triangle budget.
  - tsc, oxlint and the build pass.
  - **Prod preview, real GPU** (desktop 1440×900): the car drives the road at 5%, 40% and 80% of the section, held in its lane and turned through the bends. It reads as a real car: clear-coat highlights from the lamps, a canopy edge catching the sodium light, a glowing tail bar and a shadow on the asphalt. 24 draw calls for the whole Experience canvas; no errors (only three's existing Clock deprecation notice).

## 2026-12-12 · Step 9.1: Light the Signal animation
- **Without JavaScript and in the prerender:** unchanged. "Light the Signal" is a link to `#contact-form` and the form is visible.
- **Hydrated:** the button becomes a real `<button>` (`aria-controls="contact-form"`, `aria-expanded`). The form waits under a night-sky panel: it is `inert`, so it can't be tabbed into unseen, and nothing shifts. The panel shows a dark searchlight at the bottom and is decorative and `aria-hidden`; a click on it lights the signal too.
- **Firing:** the beam (a gradient cone) sweeps up from the lamp (450 ms), the emblem (1.14) lights in a signal-yellow disc (350 ms from 380 ms), and the sky fades away (300 ms from 800 ms). That is 1.1 s in all. Then `inert` is removed and focus moves to the Name field.
- **Reduced motion:** reveals and focuses at once.
- **Pressing again once lit:** just focuses the first field.
- **Implementation:** CSS keyframes (`beam-up`, `signal-on`, `sky-out`) on an inline SVG. No GSAP, no WebGL.
- Checks (prod preview, CDP):
  - **Prerender:** `href="#contact-form"`, form present, no `inert`.
  - **Before lighting:** the form is inert, and Tab from the button skips it to the next link.
  - **Click:** 3 animations ending at 1100 ms, then the form is no longer inert, the sky is gone, `aria-expanded="true"` and focus is on `name` (1163 ms after the click, including test overhead).
  - **Keyboard Enter:** the same (1119 ms).
  - **Reduced motion:** 0 animations, revealed and focused in about 66 ms.
  - **Look:** a frame frozen at 780 ms shows the beam and the lit emblem disc.
  - No errors.

## 2026-12-12 · Step 8.6: Poster tilt and flip polish
- **Tilt:** `WantedPoster` gets a tilt layer around the flipper, so tilt and flip compose. It is CSS transforms only, with no WebGL.
  - **Tracking:** mouse moves set `--rx`/`--ry` straight on the element (no React re-render per move), up to 7° on each axis, so under 10° even at a corner. A 100 ms linear transition smooths the tracking.
  - **Leaving:** the variables reset and a 500 ms `ease-noir` transition eases the poster back.
  - **Off for:** touch and pen (only `pointerType === 'mouse'` tilts) and reduced motion (`motion-reduce:transform-none!`).
- **Smoother flip:** the flip uses the symmetric `ease-noir-in-out` instead of the fast-start `ease-noir`.
- **Posters (1.26–1.29):** not supplied yet. The tilt works on the current placeholder posters and will carry over unchanged.
- Checks (prod preview, CDP; angle from the computed matrix):
  - **Desktop:** 0° at the centre and **9.67°** at the corner while flipped. 4.46° 60 ms after leaving, then 0° after 800 ms.
  - **Touch:** 0° during a touch drag.
  - **Reduced motion:** 0° at the corner, so the tilt is off.
  - No errors.

## 2026-12-12 · Step 8.5: Rogues cards wired to live stats
- **Data:** each profile gets an optional `stats` field naming its endpoint (`github`, `leetcode`, `codeforces`). LinkedIn has none, so Penguin's back is the profile link only, with no stats box. Nothing in code keys off platform names.
- **`RoguesGallery`:** after hydration, an IntersectionObserver (600 px margin) fetches each source in parallel through `fetchStats`, once the section is near.
  - **Each back:** a pulsing skeleton (`role="status"`, named "Loading live stats", static under reduced motion) until its source answers, then the numbers, or **"Signal lost"** in evidence red with the link kept.
  - **Joker:** repos, stars and followers, plus the contribution graph and yearly total when the server has `GITHUB_TOKEN`.
  - **Riddler:** total solved, and Easy, Medium and Hard as solved / available with a bar each, plus the contest rating once rated.
  - **Two-Face:** rating and rank, a rating-history sparkline (named "Rating history: 498 → 1451, 7 contests") and the contest count.
- **Prerender:** handles, links and "—" for stats are in `dist/index.html`.
- **`ContributionGraph`:** inline SVG of the last 26 weeks, aligned to start on a Sunday, with four signal shades by share of the busiest day. `aria-hidden`, since the total is given as text.
- **`Sparkline`:** inline SVG polyline scaled to its own range with a non-scaling 2 px stroke and an accessible name. No chart library.
- **Strings:** all new ones are in `ui.rogues`.
- **Styleguide:** samples of both charts, since the live graph needs the token.
- Checks (prod preview, CDP):
  - **Lazy loading:** no `/api/stats` request while at the top. Scrolling to the section showed skeletons on the three stats backs, then three requests.
  - **Live backs:** GitHub "18 repos 1 stars 4 followers", LeetCode "51 solved, Easy 25 / 979, Medium 21 / 2160, Hard 5 / 999", Codeforces "1451 specialist" with the sparkline. LinkedIn shows only its (TODO) link.
  - **GitHub blocked** (CDP `Fetch.failRequest`): the Joker back read "Signal lost" with its GitHub link, and the others were unaffected. No console errors.
  - **Styleguide charts (dev):** the graph drew 26 shaded columns (181 cells), and the sparkline drew.
  - **Styleguide error:** it logs React's "synchronously unmount a root" error. The committed styleguide logs the same, so it predates this step and is dev-page only.

## 2026-12-12 · Step 8.4: LeetCode stats function
- **`api/stats/leetcode.ts`:** one POST to LeetCode's site GraphQL endpoint (there is no public API) for `matchedUser` accepted counts, `userContestRanking` and `allQuestionsCount`. The handle comes from `profiles`.
  - **Returns:** solved easy, medium and hard plus the total, how many questions exist per difficulty (for "25 / 979"), and contest rating, attended count and top % (rating rounded). Contest stats are `null` until LeetCode has a rated contest.
  - **Read defensively:** each difficulty is looked up by name, so the order doesn't matter. An unknown user, a renamed field, a missing difficulty, an error status, a GraphQL `errors` reply or a network error each answer 200 `{ ok: false }`, never a half-filled card.
- **`src/lib/stats.ts`:** adds the `LeetCodeStats` type and `fetchStats('leetcode')`.
- **`scripts/check-api.ts`:** adds LeetCode cases: success (with a check that the content-file handle is sent), a rated contest, and the six failure cases. All pass, along with the GitHub and Codeforces cases.
- **Live:** `/api/stats/leetcode` on the preview returned 51 solved (25 easy / 21 medium / 5 hard of 979 / 2160 / 999), `contest: null` (no rated contest yet), and the 1 h cache header.

## 2026-12-12 · Step 8.3: Codeforces stats function
- **`api/stats/codeforces.ts`:** calls the official API's `user.info` and `user.rating` in parallel, with no key. The handle comes from `profiles`.
  - **Returns:** rating, max rating, rank, max rank, and a history entry per rated contest (oldest first): contest name, UTC date, new rating and change. These are Two-Face's swings for 8.5.
  - **Never rated:** ratings `null`, rank "unrated", empty history.
  - **Errors:** anything other than `status: "OK"` (unknown handle, HTML error page, network error, non-numeric ratings) answers 200 `{ ok: false }`.
- **`api/_respond.ts`:** the shared `handle(platform)` (from the content file, never from the request) and `respond(body)` (the 1 h / 60 s cache policy). Underscore-prefixed, so Vercel doesn't deploy it as a function. `github.ts` now uses it too.
- **`src/lib/stats.ts`:** adds the `CodeforcesStats` type, and `fetchStats('codeforces')` is typed.
- **`scripts/check-api.ts`:** adds Codeforces cases: success (history mapped, UTC dates), never rated, and FAILED, 503, offline or bad numbers each returning `{ ok: false }` with the short cache. All pass, and the GitHub cases still pass after the refactor.
- **Live:** `/api/stats/codeforces` on the preview returned rating 1451, max 1451, specialist, and 7 contests from 498 (8 Sep 2026) to 1451 (10 Oct 2026), with the 1 h cache header. `/api/stats/github` was unchanged.

## 2026-12-12 · Step 8.2: Stats API plumbing and GitHub stats
- **`api/stats/github.ts`:** the first Vercel function, a Web-standard `GET() → Response`. The GitHub handle comes from `profiles` in the content file, so it isn't hardcoded and the endpoint isn't an open proxy for any user.
  - **Without `GITHUB_TOKEN`:** the public REST API gives repos and stars (owned, non-fork) and followers.
  - **With the token:** one GraphQL call adds the contribution calendar (total and daily counts, oldest first). A rejected token falls back to REST.
  - **Success:** cached `s-maxage=3600, stale-while-revalidate=86400`.
  - **Failure:** any upstream error, rate limit or unexpected shape answers **200 `{ ok: false }`**, cached for only 60 s so one bad minute doesn't stick for an hour.
  - **Limit:** the first 100 repos only, marked with a `ponytail:` comment.
- **`src/lib/stats.ts`:** the shared response types and `fetchStats(name)`, which returns `{ ok: false }` if offline, on non-200 or on bad JSON. 8.5 uses it.
- **`vite.config.ts` `apiFunctions` plugin:** serves `api/**/*.ts` under both `vite` and `vite preview` through Node's built-in TypeScript loading, with a fresh import per request so edits apply. Server-only env vars come from `.env.local` via `loadEnv`, as on Vercel, so no Vercel CLI or login is needed.
- **`tsconfig.node.json`:** now type-checks `api/`.
- **`scripts/check-api.ts`** (`node scripts/check-api.ts`): runs the handler against a mocked `fetch` and covers no token (forks excluded), rate limit, network error, wrong shape (each 200 `{ ok: false }` with the short cache), the token path (bearer sent, calendar flattened), and a rejected token falling back to REST. All pass.
- Checks:
  - **Live, without a token:** the preview (4173) and dev (5198) servers both returned `{"ok":true,"repos":18,"stars":1,"followers":4}` with the 1 h cache header. An unknown `/api/stats/nope` falls through to the page.
  - **Token leak:** a build with a canary `GITHUB_TOKEN=ghp_LEAKCANARY…` had 0 hits for the canary, `ghp_` or `GITHUB_TOKEN` in `dist/` and `dist-ssr/`.
  - **With a real token:** covered by the mocked check only, since no token has been supplied (optional; see ASSETS).
- **Risk to check on the first Vercel deploy:** the function imports `src/data/portfolio.ts` directly. That works locally through Node's native TypeScript, and the build's prerender already relies on it. If Vercel's bundler rejects the `.ts` import, the fix is a one-line change of the import.

## 2026-12-12 · Step 8.1: Wayne File motion polish
- **Stamp:** a red, angled "CLASSIFIED" rubber stamp (string in `ui.about.stamp`) overlaps the dossier's top edge. It is `aria-hidden`, since the file label already says "Classified", and can't be selected.
  - **Motion:** it thumps down (scale 1.8 → settle, 450 ms) the first time the dossier scrolls into view, triggered by an IntersectionObserver.
  - **At rest:** the prerender, reduced motion and a dossier already on screen at load show it without animating.
- **Typed toggle:** switching Bruce Wayne ⇄ Batman types the new identity in. Each line is uncovered left to right with `clip-path` in 28 character-sized steps, all lines at once, so the whole swap takes 420 ms (under the 600 ms target).
  - **Screen readers and selection:** only clip-path animates, so the text stays real text nodes, selectable and read normally.
  - **Live region:** the `aria-live` region stays mounted; only an inner keyed wrapper remounts, so the animation restarts. A freshly inserted live region isn't reliably announced.
  - **When it plays:** not on first render, and never under reduced motion (`prefers-reduced-motion: no-preference` only). Clicking the current identity's label does nothing.
- **Counters:** these already counted up on scroll from 2.3 (`StatCounter`), so nothing new was needed.
- **No GSAP:** the plan said GSAP. CSS keyframes do this with no JS chunk, and GSAP's SplitText would have wrapped every character in its own element, hidden behind an aria-label that screen readers don't reliably read on paragraphs and list items.
- **Bugs caught in testing:**
  - The typing keyframe ran from `inset()` to the default `none`, which can't interpolate, so it flipped at the halfway point instead of typing. It now has an explicit `to { inset(0 0 0 0) }`. Pausing the animations at 210 ms confirmed `inset(0 50% 0 0)` and half-typed lines.
  - The stamp's `opacity-0` waiting state was overridden by `opacity-90`.
- Checks (prod preview, CDP, 1440×900):
  - **Desktop stamp:** opacity 0 before scrolling, animating at 0.64 just after, at rest at 0.9.
  - **Desktop toggle:** 10 line animations ending at 420 ms. 587 characters selectable, `user-select: auto`. The live region was the same DOM node before and after a toggle. The no-op click started nothing.
  - **Reduced motion:** stamp at 0.9 throughout with no animation, and the toggle swaps instantly with 0 animations.
  - No errors.

## 2026-12-12 · Step 7.3: Light-up and story panel
- **State:** `useUI.activeTrophy` (index into `trophies`, default 0) is the lit case and the story shown, so there is always one lit case and never an empty panel.
  - **Mouse:** pointing at a case or clicking it sets the state (with a pointer cursor). Moving off leaves it lit, so the story stays readable.
  - **Keyboard:** each case has a visually hidden mirror button ("Light the case: <title>", string in `ui.trophies.show`, group named by `ui.trophies.cases`). It shows with the focus ring while focused, and its focus or click sets the state; `aria-pressed` marks the lit one.
- **`DisplayCase`:** the lamp eases between 2.5 and 45 and the lens between 0.35 and 1, at rate 6.
- **Story panel:** reuses `TrophyCard`. All four cards sit in one grid cell with the inactive ones `invisible` (hidden from screen readers too), so the panel always has the tallest card's height and the page doesn't jump between trophies.
- **Fallback:** the 2.8 grid is the prerender, hydration pass and fallback for phones, reduced motion and no-WebGL. The gallery replaces it on capable devices.
- **Fixed alongside (Projects too):** Tailwind's `not-sr-only` resets padding to 0, so a focused mirror button was a cramped 22 px pill. That had been wrong in the Batcomputer since 4.6. Both now add `focus-visible:px-4 py-2`, giving 38 px.
- **First pass:** the lit lamp at 16 was too subtle next to the dormant ones, so I raised it to 45.
- Checks (prod preview, real Intel GPU, CDP):
  - **Mouse:** hovering each of the four cases showed its story (Megalith, DataQuest, IIT Bombay, Hero CoLabs), with exactly one card visible and the matching button pressed.
  - **Keyboard:** focusing the first button showed Megalith, and real Tab presses moved through DataQuest and IIT Bombay.
  - **Fallback modes:** phone, reduced motion and `--disable-3d-apis` get the 4-card grid with no story panel or buttons, and request no 3D chunk.
  - **Desktop:** 4 cards in the panel and 4 mirror buttons.
  - No errors. Chunk 2.9 kB gzip.
- **Phase 7 complete.**

## 2026-12-12 · Step 7.2: Trophy objects
- **Data:** each trophy gets a `kind` (`cup | shield | medal | star`). The 3D shape follows it, never the id.
  - Megalith → shield (a steering role)
  - DataQuest → star (founded it)
  - IIT Bombay Action Plan → medal (finalist)
  - Hero CoLabs → cup (placed)
- **`Trophy.tsx`:** original abstract pieces from primitives, each on the same small black base on the case's velvet riser, scaled 1.3 to fill the case without reaching the lamp.
  - **Cup:** a lathed gold cup with two half-torus handles.
  - **Shield:** a bevelled extruded silver heater shield with a gold boss, on a post.
  - **Medal:** a silver disc with a rim, a gold star relief and a V of red ribbon, on an easel post.
  - **Star:** a bevelled extruded gold five-point star on a post.
  - **Materials:** polished gold and silver (metalness 1, roughness about 0.2), so they pick up each case's lamp and the room environment.
  - **Geometry:** the built shape is memoised per `kind`.
- **`DisplayCase`:** renders its children on the riser.
- **Fixed during tuning:** the first render's trophies were small, and the plain medal face read as a white disc. Adding the 1.3 scale and the gold star relief fixed both.
- Checks (prod preview, real Intel GPU):
  - **Look:** four distinct trophies, one per case, with lamp highlights on the gold and silver.
  - **Draw calls:** 44.
  - **Speed:** 145 fps (unthrottled).
  - **Chunk:** 2.6 kB gzip.
  - No errors.

## 2026-12-12 · Step 7.1: Display cases
- **`shaders/glass.ts`:** cheap display-case glass, an unlit transparent `ShaderMaterial` with no transmission pass.
  - **Look:** nearly clear face-on, brightening towards grazing angles (fresnel). A bright rim along each pane's cut edges, from the box's per-face UVs, gives the thick-glass look. Two soft diagonal reflection streaks are fixed in world space, so they differ case to case and slide as the view changes.
  - **Depth:** `depthWrite` is off, so the far panes and the case contents show through. One material is shared by every case.
- **`DisplayCase.tsx`:** a dark stone plinth, the vitrine with four slim gunmetal corner posts (merged into one geometry shared by every case), a velvet riser inside for the 7.2 trophy, and a gunmetal lamp cap with a faint lens.
  - **Lamp:** a dormant warm spotlight (intensity 2.5, distance 2.4) aimed at the riser. Its target is a per-case `Object3D` added to the scene; 7.3 fades it up.
- **`TrophyCanvas.tsx`:** one case per `trophies` entry, spaced 1.8 apart and centred, so the count follows the data.
  - **Room:** a dark matte floor, a back wall and distance fog.
  - **Lighting:** dim hemisphere fill, a wide cool wash aimed at the cases, and three's `RoomEnvironment` at 0.35 for the gunmetal to reflect.
  - **Mount:** above the 2.8 cards in `TrophyRoom.tsx` on capable devices; 7.3 brings the interaction and the capability switch for the cards.
- **Fixed during tuning:** a grey patch on the floor turned out to be the glossy floor mirroring the environment's bright panels, not the wash. The floor is now matte with a low env intensity. I also toned the glass streaks down.
- Checks (prod preview, real Intel GPU, 1440×900):
  - **Count:** 4 cases for 4 trophies.
  - **Look:** the glass reads as glass: clear panes, lit edges, reflections.
  - **Draw calls:** 26.
  - **Speed:** 145 fps (unthrottled) over 2 s.
  - **Chunk:** 1.8 kB gzip; desktop loads `TrophyCanvas`, a phone loads no 3D chunk.
  - No errors.

## 2026-12-12 · Step 6.4: Skills fallback and accessibility pass
- **Fallback:** the capability switch was already structural from 6.1. The 2.7 tabs and logo grid always render, and the belt is added above them only when `wants3D`, so it never replaces or hides anything.
- **Announcement:** when the belt is shown, a visually hidden `aria-live="polite"` `aria-atomic` paragraph says "<category> pouch open: <skill names>" (string in `ui.skills.pouchOpen`). A pouch click is otherwise silent, because the canvas is `aria-hidden` and focus stays put. It is one text node, so every screen reader reads the whole sentence, and it is silent on load because live regions only announce changes.
- Checks (prod preview, real GPU, CDP):
  - **Fallback modes:** phone, reduced motion and `--disable-3d-apis` each get 9 tabs, the Languages logos with accessible names (Python, C++, JavaScript, TypeScript, SQL) and no live region. No `BeltCanvas` or other 3D chunk was requested, and there were no errors.
  - **Desktop:** loads `BeltCanvas`.
  - **Announcements:** clicking the AI / ML pouch changed it to "AI / ML pouch open: OpenAI API, LangChain, LangGraph, LlamaIndex, RAG". A second pouch and ArrowLeft on the tabs updated it the same way.
  - **Accessibility tree:** Chrome lists it as a polite live region with one text child.
  - **Not tested:** I didn't run a real screen reader (NVDA or Narrator), only the accessibility tree.
- **Phase 6 complete.**

## 2026-12-12 · Step 6.3: Pop-out logos and charge meters
- **`UtilityBelt/logoShapes.ts`:** turns a slug into flat `ShapeGeometry` parts, one per fill colour, fitted to a 0.19-unit square. It is built once per slug and cached as a promise, so reopening a pouch builds nothing.
  - **Source:** the same as the DOM icons (`lib/icons.ts`). Simple Icons and original glyphs come from their path. The two Devicon logos (AWS, OAuth) come from their local SVG, fetched once, and keep their own colours.
  - **Colours:** brand colours too dark for the night background fall back to the text colour, the same rule as the DOM. A failed fetch or a monogram gives a blank coin, never a broken scene.
- **`LogoChip.tsx`:** a dark gunmetal coin with the logo unlit on its face, so brand colours stay true.
  - **Motion:** it springs from the pouch mouth to its place with a small overshoot, staggered 50 ms per chip. Once landed, a signal-yellow charge meter under it fills.
  - **Close:** chips drop back faster than they came out, and the meter drains.
  - **Hover:** the chip grows 15% and shows the skill name in a DOM tooltip (drei `Html`), never as 3D text.
- **`Belt.tsx` `Fan`:** each category's chips form a shallow arch facing the camera. Its centre is pulled 70% of the way from the pouch towards the middle, so the far-left and far-right fans (up to 8 chips) stay in frame.
- **Focus:** the canvas is `aria-hidden`, so keyboard and screen-reader users get the same names as text in the tab panel, the list the chips mirror.
- Checks (prod preview, real GPU):
  - **Logos:** opened all nine categories (5 to 8 skills each) and every skill appeared as a chip with its logo, the two Devicon files included.
  - **Keys:** pgvector shares PostgreSQL's logo by data, so chips are keyed by name, not slug (a follow-up fix after the step commit; slug keys collided in Databases).
  - **Tooltips:** hovering three Languages chips showed "C++", "JavaScript" and "TypeScript", and leaving cleared it.
  - **Console:** clean. (A `currentColor` warning from three in the first run is fixed: that fill now resolves to the text colour before parsing.)
  - **Chunk:** belt 16.4 kB gzip.

## 2026-12-12 · Step 6.2: Pouch interaction synced with tabs
- **Shared state:** `useUI.activeCategory` (an index into the `skills` keys) is the selected tab and the open pouch. `Skills.tsx` reads and writes it instead of local state, so clicks, arrows and Home/End on the tabs open the matching pouch, and only one pouch is ever open.
- **`Pouch`:**
  - **Click:** selects that category.
  - **Hover:** a peek. The lid lifts 0.4 rad and the cursor becomes a pointer, reset on leave and on unmount.
  - **Open:** the lid swings up and back (−1.95 rad) on its hinge group, damped at rate 9.
- **Keyboard and screen readers:** the pouches aren't focusable themselves (the canvas is `aria-hidden`); keyboard and screen-reader users drive them through the tabs, which they already were. Step 6.4 adds the live announcement.
- Checks (prod preview, real GPU, CDP mouse and keys):
  - **Clicks:** a click on the AI / ML pouch selected "AI / ML"; one on the far-right pouch selected "Tools & Auth".
  - **Keys:** ArrowLeft on the focused tab moved to "Product & Design", with focus following, and that pouch opened.
  - **Hover:** a closed pouch peeked, with the pointer cursor set and then cleared on leaving.
  - **Panels:** exactly one visible throughout.
  - No errors. Belt chunk 12.3 kB gzip.

## 2026-12-12 · Step 6.1: Belt geometry
- **`UtilityBelt/layout.ts`:** the strap follows an open, wide, shallow elliptical arc (3.1 × 1.45, ±105°), as if worn on an invisible waist.
  - **Spacing:** the buckle and pouches are spaced by arc length; equal angles would bunch them at the sides.
  - **Order:** one pouch per `skills` key in data order, ceil(n/2) left of the buckle and the rest to the right. With 9 categories the right-hand strap has one empty slot's length, like a belt's spare end.
  - **Palette:** noir, not the classic yellow belt: matte black nylon, brass, gunmetal.
- **`Belt.tsx`:** the strap is a rectangular section swept along the arc, one vertex strip per face so the corners stay sharp. The outer face carries a procedural webbing texture (`lib/textures/strap.ts`) as colour and bump: weave, edge binding and stitching.
  - **Buckle:** a gunmetal plate with the 1.14 emblem extruded in brass via `SVGLoader`. y and z are both flipped so the faces keep their winding.
- **`Pouch.tsx`:** a rounded nylon box, with a lid and front flap on a hinge group at the top back edge (6.2 turns it) and a brass press-stud.
- **`BeltCanvas`:** warm key spot from high left, cold rim from behind, and dim hemisphere fill.
  - **Environment:** three's procedural `RoomEnvironment` through PMREM at intensity 0.6, so the metal reflects something. drei's `<Environment>` first put the chunk at 29.8 kB gzip by bundling HDR/EXR loaders; the swap brought it to 12.1 kB.
- **Mount:** a stage above the tabs in Skills, capable devices only; 6.2 links pouches and tabs.
- **Framing iterations:** the first framing was too small and shallow. A closer, more side-on camera then stacked the five left pouches behind each other on the receding side, so I flattened the ellipse until all nine face the camera.
- Checks (prod preview, real GPU):
  - **Look:** reads as a belt in 3/4 view, with all nine pouches separately visible.
  - **Draw calls:** 39.
  - **Chunk:** desktop loads `BeltCanvas`; a phone loads no 3D chunk.
  - No errors (I switched off the deprecated `SVGLoader.createShapes`).

## 2026-12-12 · Step 5.5: Experience fallback switch
- **The switch** (`CaseFiles`: `RoadDrive` on capable devices, `EvidenceBoard` otherwise, and the board in the prerender) was built in 5.3 to avoid duplicate card ids. This step verifies it.
- Checks: prod preview, headless Chrome on the real GPU, scrolling the whole page in 600 px steps while recording every network request.

  | Mode | WebGL | Experience | `RoadCanvas` chunk | Any 3D chunk |
  |---|---|---|---|---|
  | Desktop 1440×900 (control) | yes | road track, 1 canvas, 4 cards in the overlay | downloaded | hero, road, cave |
  | Phone 390×844, touch, coarse pointer | yes | board, 4 cards, 4 pins | **none** | none |
  | Reduced motion (desktop size) | yes | board, 4 cards, 4 pins | **none** | none |
  | `--disable-3d-apis` | no | board, 4 cards, 4 pins | **none** | none |
- No errors in any mode.
- **Phase 5 complete.**

## 2026-12-12 · Step 5.4: Zyke "Wayne Enterprises R&D" checkpoint
- **3D:** `Checkpoints` gives any `type: "founding"` entry the R&D gate. It's 1.3× taller with a signal-yellow strip; the others are evidence red, coloured per instance, so it's still two draw calls.
  - The road shader paints a hard-edged band of cold white floodlight across road and sidewalks under each founding gate. It reads up to four positions from a shared `roadFounding` uniform; a `ponytail:` note says to use a data texture if there are ever more.
- **Card:** already distinct since 2.4 (raised, signal edge, "Wayne Enterprises R&D" label), also from `type`. No id-based logic anywhere: `grep zyke src` finds only the data.
- **Pacing change in `lib/road.ts`:** a card now hides at 55 % of the way to the next gate (was 75 %). On left-hand bends the next gate sat behind the overlay; now every run-up is clear. Re-asserted.
- Checks (prod preview, real GPU):
  - **Approach shots:** the internship gate shows red and Zyke's shows taller and yellow, with the floodlight band.
  - **Pop-ups:** no card during either run-up; Zyke's card at its gate.
  - **Colour:** the strips' HDR values were deepened after the first shots washed them pale.
  - No errors. Road chunk 5.1 kB gzip.

## 2026-12-12 · Step 5.3: Checkpoints and case-file pop-ups
- **`lib/road.ts`** (DOM-only, no three.js) holds the shared drive maths, so the section reads it without loading the road chunk:
  - `trackProgress`, moved out of Drive;
  - checkpoint i of n at progress (i + 1)/(n + 1);
  - `activeCheckpoint`: a card shows from just before its gate (lead 0.05 of a spacing) to ¾ of the way to the next, and is gone in between;
  - `scrollForCheckpoint`.
  - Checked with a one-off assert script (the repo has no test runner): run-up, lead, gap, each gate, run-out.
- **`Checkpoints.tsx`:** one gate per `experience` entry, so adding an entry adds a gate with no code change. Posts and a crossbar span the road, with a lit evidence-red strip. Two instanced meshes, so two draw calls at any count. The drive range moved to `track.ts` (`DRIVE`), shared with Drive.
- **Overlay** (`CaseFiles` → `RoadDrive`): the active `CaseFileCard` pops in (CSS `case-in`, motion-safe) over the left of the pinned stage. The car keeps to the right-hand lane; the first try put cards on the right and they covered the car.
  - **Accessibility:** all cards stay in the DOM, in order; inactive ones are `sr-only`. Moving keyboard focus into a hidden card scrolls the drive to its checkpoint, so it shows.
  - **Not GSAP:** the plan said a GSAP pop-in; CSS does it without the library in this path.
- **Switch, brought forward from 5.5:** the overlay reuses `CaseFileCard`, so showing the board too would duplicate the cards' ids. Capable devices now get the road; everyone else, and the prerender, gets the evidence board (split out as `EvidenceBoard`). 5.5 is left to verify the three fallback modes and the network.
- Checks (prod preview, real GPU):
  - **Pop-ups:** none on the run-up; Neosophical at gate 1; none in the gap; Datsol, 10X and Zyke at their gates; none at the run-out.
  - **DOM:** 4 articles at every stop, no duplicate ids.
  - **Focus:** focusing Zyke's "Product angle" from the run-up scrolled to p 0.820, as expected, and showed Zyke. Headless needed CDP focus emulation for focus events to fire.
  - **Phone:** board with 4 cards and 4 pins, no track.
  - No errors. Road chunk 4.8 kB gzip.
- **Known:** cards with no expandable section have nothing focusable. Keyboard users reach them by scrolling (Space or arrows drive the road), and screen readers read them in place.

## 2026-12-12 · Step 5.2: Scroll-driven Batmobile
- **Pinning:** the road stage now sits in a tall track (`[data-road-track]`, ¾ of a screen per case file plus one screen), pinned under the header with CSS `position: sticky`. The pin lets go by itself where the track ends.
- **`Drive.tsx`:** progress is the stage's offset inside its track over the distance it can travel, read from the DOM each frame.
  - **Car:** eases towards that point (rate 4/s) on the right-hand lane, metres 12 to 70 short of the end. It glides on wheel notches and reverses when you scroll back, and the wheels roll by the distance covered.
  - **Chase camera:** a point on the road 10 m behind and 3.4 m up, looking 14 m ahead, so it follows the bends. Damped.
- **Not ScrollTrigger:** D5 named GSAP ScrollTrigger, but its point was page-scroll progress, not drei's `ScrollControls`. Sticky plus a rect read does that natively, with no library code in the chunk and nothing that can scroll-jack.
- **Headlights:** painted by the road shader from a shared `roadCar` uniform: a cone widening ahead of the nose, fading over about 25 m.
- **Car lighting:** two real point lights ride the two lamps either side of the car, so the car body catches the sodium light. The road's pools stay painted.
- Checks (prod preview, real GPU, 1913×908):
  - **Pin:** the stage held at 80 px at 0 / 25 / 50 / 75 / 100 % and back at 40 %. 400 px past the end it had moved up 400 px, so the pin released.
  - **Drive:** each stop shows a different stretch, and scrolling back reversed the car.
  - **Wheel:** a 300 px wheel scrolled exactly 300 px.
  - **Draw calls:** 15. That's the street's 6 plus the placeholder car's 9 parts; 5.1's ≤ 10 was for the street. The real car (1.25) should merge into a few.
  - No errors. Road chunk 4.7 kB gzip.

## 2026-12-12 · Step 5.1: Road and night street
- **`track.ts`:** the road is one centripetal Catmull-Rom curve, about 650 m of S-bends. Everything along it is placed by arc length, so it all lines up and 5.2's car can follow the same path:
  - the road ribbon;
  - lamps every 32 m, alternating sides;
  - their light pools;
  - seeded building lots that skip any spot a bend would put on the road.
- **`Road.tsx`:** one ribbon mesh with raised sidewalks and a kerb face. uv is (metres across, metres along).
- **`shaders/road.ts`:** unlit; it paints all the light itself, so there are no real lamp lights. It draws:
  - wet asphalt with puddle patches;
  - worn double-yellow and white edge lines;
  - concrete slabs with joints;
  - the gutter shadow;
  - a sodium pool (σ ≈ 4 m) under each lamp, by the same side rule as the posts, plus a wet streak on puddles.
- **`StreetLamps.tsx`:** three instanced meshes: posts with arm and housing merged, HDR bulbs, and additive light cones fading towards the ground.
- **`City`:** reused with an optional `lots` list. Each instance has its own material, and a shared `windowsTime` uniform stops the hero and the road from clashing (and keeps the React compiler happy).
- **`RoadCanvas`:** fog `#0e131b`, hemisphere fill, and a fixed camera 5 m up at the start of the road (5.2 adds the chase camera).
  - For now it mounts as a stage above the evidence board, on capable devices only. 5.2 pins it; 5.5 makes it a switch.
- Checks (prod preview, real GPU, 1913×908):
  - **Draw calls:** counted at the WebGL level, 6 per frame on the road canvas (budget 10). The hero canvas draws 0 while off-screen.
  - **Look:** distinct pools with dark road between them. The first try was too wide and washed the road orange; I narrowed the pools.
  - **Hero:** still renders after the `City` change.
  - **Phone:** no road canvas; 4 cards.
  - No errors. Road chunk 3.4 kB gzip.
- **Known:** windows on the buildings nearest the camera look large and flat up close, because the bay grid is true to scale. Watch this once the chase camera runs low in 5.2.

## 2026-12-11 · Step 1.24: Realistic caped figure (built in code)
- Done early, at your request: the hero's figure wasn't visible. You chose building it in code over a base mesh posed in Blender.
- **`Figure.tsx`** replaces `FigurePlaceholder`. It's an original caped vigilante, not anyone's likeness.
  - **Pose:** a deep crouch, with posed capsule limbs and ellipsoid torso and head. Left knee up with the forearm across it, right hand low, head forward.
  - **Cowl:** two short ears.
  - **Cape:** a procedural cloth sheet hung from a collar. It drapes over the hunched back with folds that deepen towards an uneven hem, and the 3.9 wind shader moves it (pivot moved to the new collar height).
  - **Size:** about 11k triangles, with no asset file.
- **Why it was invisible, and the fixes** (each checked on the real GPU at your 1913×908):
  - **Albedo:** near-black albedo turned it into a hole. It's now dark grey: suit `#3b414d`, cape `#353a45`.
  - **Angle:** seen from the back it was just a cape. It's now side-on, watching the signal, because a crouch reads best in profile.
  - **Scale:** ×1.25, about 1.3 m crouched, so it holds the frame at 12 m.
  - **Pier:** it crouches on a new stone corner pier, 1 m above the parapet, so it breaks the skyline.
  - **Lights:** two narrow lights of its own: a warm spill from the signal lamp beside it, and a cold rim from beyond the parapet. Both cut off just past the figure, after the first try pooled on the wet roof.
- The styleguide's 3D panel now shows `Figure` (budget 15k triangles).
- **Not done:** a sculpted face or musculature. At hero distance (about 130 px) it doesn't show; a close-up would need a real mesh.

## 2026-12-11 · Fix: black hero on Intel GPUs
- You reported the hero as empty and black. Reproduced on this laptop's Intel UHD Graphics (ANGLE/Direct3D 11): the hero canvas rendered solid black with no errors.
  - `?quality=low` (no post-FX) and `medium` (post-FX without MSAA) both rendered fine. Only high, the desktop default, was black.
  - **Cause:** `EffectComposer multisampling={4}` on the half-float HDR buffer (3.8). My checks used SwiftShader, which handles it, so I missed it.
- **Fix:** no multisampling on the composer at any tier (`PostFX.tsx`). High quality's 1.5× DPR still smooths the edges.
- Re-checked on the real GPU: the hero renders (skyline, signal, beam, rain), and the Batcomputer flow (entry, click, panel, Esc, cave click) passes.
- From now on, 3D steps are checked on the real GPU (`--use-angle=d3d11 --enable-gpu`) as well as in SwiftShader.

## 2026-12-11 · Step 4.6: Cave entry and scroll integration
- **Projects switches by capability (D15):** capable devices get the 3D Batcomputer (stage, mirror buttons, detail panel); everything else gets the 2.6 cards.
  - **Cards:** the prerender and the hydration pass are the cards, so search engines, no-JS, phones, reduced motion and no-WebGL get them.
  - **Swap timing:** capable devices swap right after hydration, below the fold. If capability changes later (resize to phone size, reduced motion on), it swaps back.
  - This settles 4.4's open question as the plan has it: desktop doesn't show the cards under the 3D view, because the panel carries the same content.
- **Cave entry** (`BatcomputerControls`): the camera comes from high in the passage behind the overview, down and forward to the overview, over 2.4 s ease-in-out.
  - **When:** it starts the first time at least half the stage is on screen, holding the first pose until then, so it never plays off-screen.
  - **Once:** it plays once per page load. A module-level flag survives the canvas unmounting when scrolled away.
  - **Interrupting:** selecting a screen mid-entry cuts it short and the damping takes over from where the camera is.
  - **Not GSAP:** D9 only asked for a simple tween instead of Theatre.js. It's an eased per-frame interpolation in the controller that already owns the camera; a GSAP tween there would fight the damping.
- **No scroll trap:** nothing pins or captures the wheel; the page scrolls past the stage normally.
- Checks (prod preview, headless Chrome):
  - **Desktop:** 0 cards and the stage is present; the prerendered HTML still has the 3 cards.
  - **Entry:** with the stage 30 % visible the canvas holds the first pose; 0.4 s after scrolling fully in it is far back and high; later it lands on the overview; after scrolling to the top (canvas unmounted) and back, it's straight at the overview with no replay.
  - **Wheel:** a wheel over the stage scrolled the page 500 px.
  - **Phone (390×844) and reduced motion:** 3 cards, no stage, no canvas.
  - No errors. Cave chunk 6.7 kB gzip, main 108.9 kB.
- **Phase 4 complete.**

## 2026-12-11 · Step 4.5: Project detail panel
- `ProjectPanel.tsx`: opens on the right of the stage with the selected project: Back, then the same details as the card. It is at most 30rem wide, 45 % of the stage at most, scrolls if long, and slides in (0 ms under reduced motion).
  - `ProjectCard`'s text half is now an exported `ProjectDetails` used by both, so the content comes from data and TODO links are disabled exactly as on the card.
  - The heading id is a parameter, because card and panel coexist and ids must stay unique (checked: no duplicate ids).
  - It's a non-modal `role="region"` labelled by its title: the cave stays clickable and Tab can leave it.
- **Focus:** opening moves focus to the panel title (`tabindex=-1`) so it is read first. Closing by any route returns focus to the screen's mirror button (4.4's single effect).
- **Close-up camera:** it now depends on the canvas aspect. It stands back until the screen plus margin fits the 55 % of the width left of the panel, then slides along the screen's own x axis to centre it there.
  - My first fixed pose (3.6 m, 1.1 m shift) left the screen's right edge under the panel on a 1072×720 stage.
  - `FOV` moved to `layout.ts`, shared by the canvas and the maths.
- Checks (prod preview, headless Chrome, scripted input):
  - **Open:** clicking screen 1 opens the panel with its title focused.
  - **Links:** 0 live links; 1, 2 and 2 disabled TODO links for the three projects, matching the data.
  - **Tab out and back:** Tab from the title goes on to the next section; Shift+Tab comes back to Back.
  - **Closing:** Esc returns focus to button 1. Tab, then Enter, opens Megalith with its title focused; Shift+Tab then Enter on Back returns focus to button 2. A click on the cave while Membition is open closes it and focus returns to button 3.
  - **Layout:** the screen sits fully left of the panel.
  - No errors. Main bundle 108.9 kB gzip (+0.2), cave chunk 6.4 kB.
- Known limit (`ponytail:` comment): the panel is always a right-hand column. A portrait-tablet stage would want a bottom sheet.

## 2026-12-11 · Step 4.4: Screen selection and camera fly-in
- **Layout change (please check):** the cave left the backdrop and now sits in a framed stage at the top of Projects (80svh, max 52rem), above the cards.
  - Behind the cards the screens could never be clicked.
  - The stage only renders after hydration on capable devices, so phones and reduced motion see no empty box.
  - 4.1's `SectionShell` `backdrop` slot is removed (unused).
  - 4.6 decides whether desktop keeps the cards below the stage.
- **Selection** lives in `useUI` (`selectedProject`), so the screens, the DOM mirror and Esc/Back all drive it the same way.
  - **Mouse:** hovering a project screen lights it and shows the pointer cursor (decorative screens don't react); a click selects it.
  - **Leaving:** a click on the cave (`onPointerMissed`) flies back out.
- **Camera** (`BatcomputerControls.tsx`): frame-rate-independent damping of position and look-at between the overview and a close-up 2.6 m square in front of the screen (where 4.3's legibility check stood). There is no user camera input.
  - I used this small damper instead of drei `CameraControls`: with input locked the library added weight and nothing else.
  - The poses and screen layout moved to `layout.ts`, shared by the wall and the camera.
- The selected screen's CRT calms (`active`), as 4.3 deferred.
- **Keyboard and screen readers:** one visually hidden "Open <title>" button per project (`aria-pressed`).
  - **Focused:** the button appears as a pill with the focus ring and its screen lights up.
  - **Flying in** focuses Back (4.5 will put the panel first).
  - **Flying out** by any route (Back, Esc, clicking the cave) returns focus to that project's button, unless focus already moved to another control.
  - Labels are `ui.projects.open` and `ui.projects.back` in the data file.
- Checks (prod preview, headless Chrome, scripted CDP input):
  - **Mouse:** hover sets the pointer; a click selects screen 1 and Back gets focus.
  - **Esc:** flies out, and focus returns to button 1 with a visible ring.
  - **Keyboard:** Tab to button 2, then Enter, selects it; Enter on Back returns focus to button 2.
  - **Cave click:** clicking the cave while screen 3 is open flies out and returns focus to button 3, still visually hidden after a mouse action (`:focus-visible` false, clipped).
  - Only one canvas exists at Projects. No errors.
  - Bundle: cave chunk 6.3 kB gzip (+0.4), main 108.7 kB (+0.3).
- **Bugs found and fixed while testing:** focus fell to `<body>` when Back unmounted, and to `<main tabindex=-1>` after a canvas click. Focus return is now one effect covering every exit.

## 2026-12-11 · Step 4.3: CRT and scanline shader
- `src/shaders/crt.ts` puts a CRT look on every screen: slight barrel distortion, scanlines, a soft vignette, a faint rolling band and a 24 fps flicker.
  - **Strength:** a single value drives everything: 1 at rest, up to 2 on hover (adding a hint of colour fringing), down to 0.2 when the screen is focused.
  - **Easing:** `Monitor` eases hover and `active` per screen, so the effect swells and settles rather than snapping.
  - **Scanlines:** drawn in screen space with a 3 px period, so they never moiré on small or distant screens.
  - **Flicker safety:** at most ±2.5 % luminance, far below the WCAG 2.3.1 flash threshold. Flicker and roll scale with `uMotion`, which is 0 under reduced motion; the whole 3D scene is already off then, so this is belt and braces.
- **Screenshots:** a main screen loads its project's screenshot when the file is in `public/screens` (the same build-time `__SCREENS__` list the DOM cards use), with anisotropic filtering for the angled screens. It shows the 1.19 placeholder until then.
  - Loaded with `TextureLoader`, not `useTexture`: Suspense would hold the whole cave back until a 250 KB image arrived.
- The canvas now renders every frame (it was on demand in 4.1–4.2), so 4.2's font-reload `invalidate()` is gone.
- **Fixed a 4.2 regression:** the rect-area lights pulled in three's LTC lookup tables, 246 kB of the cave chunk (2.3 → 110 kB gzip). I missed it in 4.2. Replaced them with one point light in front of each screen group; the render looks the same and the chunk is 6 kB gzip.
- Checks (prod preview, headless Chrome):
  - **Hover:** the hovered screen visibly strengthens (mean pixel change 2.9 on it, 0.3 on others, which is just flicker).
  - **Legibility:** a text-heavy stand-in image, temporarily placed in `public/screens` and viewed from 2.6 m (about where 4.4's fly-in lands), stays legible down to the small bullet text. The stand-in and the camera change were removed afterwards.
  - Lint, typecheck and build pass.
- To verify in 4.4: "calms when focused" (`active` is wired in the shader and Monitor, but nothing sets it until selection exists).

## 2026-12-11 · Step 4.2: Monitor wall
- `MonitorWall.tsx`: every screen sits on one arc (radius 9 m) facing the operator's spot, so the bank curves around the viewer.
  - **Middle row:** one 3 m main screen per project, from `projects`, showing the 1.19 placeholder until 4.3 adds screenshots. A fourth project adds a fourth screen; the side columns, top row, desk and backboard all re-space from `projects.length`.
  - **Decorative screens:** a column of two on each side and a row of slim ones above (4 with 3 projects).
- `screenDecor.ts`: seeded telemetry textures (grid, line traces, bar meters, text dashes) in the cold palette colour, with a rare signal-yellow trace. There are no words in them, so nothing to translate or read aloud.
- **Structure:** an `ArcSlab` helper bends straight segments along the arc for the backboard the screens hang on, the desk, and the desk's front panel.
- **Glow:** one rect-area light per screen group shines on the desk, floor and rock; this replaces 4.1's stand-in point light.
  - **Bezels:** they sit in the screens' own plane, which no light can reach, so a faint emissive tint stands in for the screens' light bouncing off the frame.
  - **Placeholder fonts:** the textures redraw once the webfonts load, so the wall calls `invalidate()` then (the canvas renders on demand).
- Camera moved closer (z 11 → 6) so the project titles read in the overview.
- **Tuning on the way:** a glossy desk showed a white specular streak (now matte metal), and the bezels rendered pure black (metal with no environment to reflect, plus the emissive fix above).
- Known limit (`ponytail:` comment in the code): there's one row of project screens, and past about 6 projects the arc wraps too far. Split into two rows then.
- Checks (prod preview, headless Chrome): 3 project screens, 4 side and 4 top screens render; titles are in Montserrat; no errors. Lint, typecheck and build pass.

## 2026-12-11 · Step 4.1: Batcave scene
- `src/components/canvas/Batcomputer/CaveBackdrop.tsx`:
  - **Rock:** one shell, an icosphere seen from inside and stretched into a 40 × 13 × 52 m ellipsoid. three's `ImprovedNoise` fBm pushes it inward, stretched vertically to give flowstone streaks.
  - **Floor:** the bottom is flattened into low rubble.
  - **Shading:** vertices are merged so the normals are smooth. Face normals made the walls glitter.
  - **Stalactites:** instanced 7-sided cones rooted at the displaced ceiling. High quality gets 170 and medium 90; the shell detail drops from 34 to 22.
  - **Monitor bay:** nothing hangs below 7 m within ±9 m of centre in front of z −16, so 4.2's monitors stay clear.
  - Seeded, so the cave is the same on every load.
- `BatcomputerCanvas.tsx` lighting:
  - cold rim light from deep in the cave, behind the stalactites;
  - a raking cold key from high on the right, across the back wall and the stalactites;
  - a dim hemisphere fill;
  - a blue point light standing in for the monitor glow until 4.2.
- Fog `FogExp2(#131b26, 0.035)`: a faint cold haze, so the stalactites silhouette against depth instead of vanishing into black.
- The canvas uses `frameloop="demand"` because nothing moves yet, so it renders once and on resize. 4.3's flicker will switch it to `always`.
- **Projects:** `SectionShell` takes a `backdrop`. The cave is a sticky full-viewport `LazyCanvas` behind the cards, with its top and bottom edges masked soft. Cards have solid backgrounds, so they stay readable. 4.6 decides the final 3D/DOM layout.
- Things that went wrong on the way:
  - Dark rock albedo plus PBR rendered as pure black. The rock is now a realistic grey (#565c66) and the darkness comes from the light.
  - A semi-gloss floor disc reflected the rim light as a white blob. The disc is deleted; the shell's flattened bottom is the floor.
  - A spotlight `target` only counts once it's in the scene, so the key light was aiming at the origin, which is the floor.
- Bundle: three.js moved into a lazy chunk shared by both scenes (Rolldown names it `random-*` after `src/lib/random.ts`; cosmetic). Initial JS is unchanged at 108 kB gzip. The cave chunk is 2.3 kB gzip.
- Checks (prod preview, headless Chrome 1440×900):
  - one canvas at a time: hero on load, only the cave at Projects (the hero unmounted), hero again after scrolling back;
  - no errors; only three's `Clock` deprecation notice;
  - `?quality=medium` renders the lighter cave.
- Lint, typecheck and build pass.

## 2026-12-11 · Step 3.12: Hero text overlay
- **Name reveal:** `Hero.tsx` loads gsap + SplitText on demand, in their own chunks (27.6 kB + 3.4 kB gzip), not in the main bundle.
  - The characters rise out of masks once, starting about 0.8 s after load.
  - `aria: 'auto'` gives the h1 `aria-label="Rupam Mahato"` and hides the per-letter spans.
  - An inline script in `index.html` adds `hero-anim` to `<html>` (skipped under reduced motion), and that class hides the name until the reveal starts.
  - A 2.5 s CSS failsafe shows the name if GSAP never starts. If the import fails, `.catch` removes the class.
- **Roles:** `src/components/ui/Typewriter.tsx` types, holds, erases and cycles the roles. It is aria-hidden, since the sr-only list already gives screen readers the roles. It only renders after hydration with motion allowed; otherwise the static 2.2 roles stay.
- **Contrast scrim:** a left-to-right `night/90 → night/65 → transparent` gradient over the canvas.
- Checks (prod preview, headless Chrome 1440×900):
  - **Normal:** the class is removed and 22 characters are hidden from screen readers. The typewriter runs, the canvas mounts, and there are no hydration warnings or errors (only three.js's `Clock` deprecation notice).
  - **Final frame:** the full name with the "p" descender intact; the text is readable over the scene.
  - **Reduced motion:** no `hero-anim`, the name is visible at once, the static roles show, and there is no canvas.
  - **GSAP chunks blocked:** the name is visible by 2.5 s via the failsafe; `.catch` ran at 3.2 s, when the blocked import rejected.
  - **All app JS blocked:** the name is hidden at 1 s and visible at 3.2 s (the CSS failsafe).
  - **JS off:** the name is visible.
  - **Lighthouse accessibility:** 100.
  - Headless CPU WebGL slows the 1.6 s reveal to about 15 s. That's an artefact of headless mode, not a bug.
  - Not run: a live NVDA/VoiceOver pass. The aria structure was checked in the DOM.
- Lint, typecheck and build pass.
- **Phase 3 complete.**

## 2026-12-11 · Step 3.11: Camera: idle drift and mouse parallax
- `src/components/canvas/GothamHero/CameraRig.tsx`:
  - **Idle drift:** slow, out-of-phase sines on position (±0.6 m across, ±0.25 m up), pitch and yaw.
  - **Mouse parallax:** desktop only, read from `window` `pointermove` because the text overlay sits above the canvas. Up to 1.2 m across, 0.5 m up, 0.03 rad yaw and 0.015 rad pitch.
  - **Damping:** frame-rate independent, `1 − e^(−2.5·dt)` with dt capped at 0.1 s, so there's no jitter or jump after a stall.
  - Tablets get drift only; reduced motion gets neither.
  - **Framing:** the vertical FOV is max(50°, the angle that keeps a 31° horizontal half-angle), so the figure stays in frame on narrow screens. It is recomputed in the frame loop when the size changes.
  - The camera uses YXZ rotation order for yaw/pitch. It owns the camera's pose, so the `<Canvas>` camera no longer sets a rotation.
- Checks (figure position on screen, −1…1):
  - 4:3 (1024×768): FOV 50°, x 0.84;
  - 21:9 (2520×1080): FOV 50°, x 0.48;
  - portrait tablet 768×1024: FOV 77.4°, x 0.87.
  - Desktop: pointer at the right edge moved the camera from x 0.25 to 1.18 over 2.5 s, yaw −0.017.
  - Touch tablet: the pointer had no effect; drift only.
- Lint, typecheck and build pass.

## 2026-12-11 · Step 3.10: Lightning
- `src/components/canvas/GothamHero/Lightning.tsx`: a strike every 8–20 s (the first 3–8 s after load).
  - Each strike is a double flicker: strike, dip, re-strike, decay, over 0.6 s.
  - It drives a cold hemisphere light (peak 7) that lights the clouds, rooftop and figure, plus a shared `flash` uniform (`flash.ts`) in the window and sky shaders.
  - Strength falls with a random distance. Each strike dispatches `lightning` on `window` with `{ distance }` for the thunder (10.4).
  - Off under reduced motion. Dev builds expose `window.__lightning()` to trigger one.
- Flash safety: two pulses 0.2 s apart, then at least 8 s of nothing, so never more than 2 flashes in any second (WCAG 2.3.1 allows 3).
- Look: the sky and clouds flash cold and the city silhouettes against them. Windows keep their glow and walls barely change.
  - The first try lit the facades grey, which read as staged. At these dark levels even +0.04 linear is a visible jump, so walls now get 1.2% and roofs 15%.
- Checks:
  - a triggered strike dispatched 1 `lightning` event;
  - a frame trace caught the envelope (0.8 → 0.3);
  - a screenshot with the flash held at peak shows lit clouds and sky with the skyline and figure in silhouette.
- Lint, typecheck and build pass.

## 2026-12-11 · Step 3.9: Rooftop, ledge and figure placeholder
- `src/components/canvas/GothamHero/Rooftop.tsx`, all primitives and near-black so it reads as silhouette:
  - the roof we stand on: eye 2 m above it, wet (low roughness, slightly metallic);
  - a parapet 12 m ahead with a coping stone, framing the lower third;
  - a water tower at the far left, out of the text's way, plus two vent pipes and an access hatch.
  - The placeholder figure crouches on the parapet right of centre, back to us, silhouetted against the lit skyline.
- `src/shaders/cape.ts`: `applyCapeWind`, an `onBeforeCompile` patch for a standard material.
  - Two crossing sine waves sway the cloth, from nothing at the shoulders to about 7 cm at the hem.
  - The shared `capeWind.uTime` is advanced once per frame by `Rooftop`.
  - `FigurePlaceholder`'s cape uses it, and it carries over to the realistic figure (1.24).
  - The placeholder's comment no longer mentions a "licensed GLB".
- Signal moved onto our roof, left of the figure:
  - it sits on a stand, with a closed housing (r 0.7) — from behind, the open cylinder showed a black hole;
  - a dim warm spill light makes the wet roof and coping catch some light;
  - the beam starts at the lens radius and is a little thinner near the lamp (opacity 0.14).
- Camera pitch raised from 0.06 to 0.12 rad, so the roof takes the bottom 30% of the frame (not 37%) and the emblem sits higher in open sky.
- Checks:
  - screenshot at 1280×720: skyline, signal and figure on the right; open sky and dark city on the left for the text overlay;
  - the cape's compiled program has the `uTime` uniform.
- Dev builds still show the red "PLACEHOLDER" tag above the figure, as intended; it isn't in production.
- Lint, typecheck and build pass.

## 2026-12-11 · Step 3.8: Selective bloom and post-FX
- `src/components/canvas/GothamHero/PostFX.tsx`: `EffectComposer` in half float, MSAA ×4 on high and off on medium. The chain:
  - `Bloom` (mipmap blur, luminance threshold 1.0, intensity 0.9);
  - `ToneMapping` (ACES filmic), moved here because the composer turns the renderer's own tone mapping off;
  - `Vignette` (offset 0.3, darkness 0.65);
  - faint `Noise` grain (screen blend, 35%).
- **Selective by brightness, not by `Selection`/`Select`:** only materials brighter than 1.0 in linear HDR bloom. Those are:
  - lit windows (brightness now 0.7 + 2.2·h³, so a few per block go well past 1.0);
  - the signal lens (#5, 4.6, 3.8 linear);
  - the brightest part of the emblem on the clouds.
  - Everything else (facades, sky, rain, searchlights, the beam) stays under 1.0 and never blooms. The result is the same as `Select` without its extra render passes. Recorded as a deviation from the plan's wording.
- With tone mapping now at the end of the chain, the additive beam built up in HDR and flooded the frame, so its opacity went from 0.5 to 0.2. The horizon glow is a little warmer (#2E251D) so it survives the ACES curve.
- The low tier renders no composer: with `?quality=low` the renderer's tone mapping is back on ACES (4), against off (0) on high.
- Checked by screenshot at 1280×720: bright windows and the signal glow, and buildings and sky don't. The grain is barely visible.
- Lint, typecheck and build pass.

## 2026-12-11 · Step 3.7: Distant searchlights
- `src/components/canvas/GothamHero/Searchlights.tsx`: three open cones, 520 m long, standing 720–980 m out in the city. They are not lights: no shadows, no lighting cost.
  - One shared additive `ShaderMaterial`: brightest through the middle of each cone and soft at its edges (view-facing term), fading along its length. Cool white at 3.5% strength.
  - Each sweeps on its own rhythm (different speeds, phases, swings and leans), so they never line up. The far one leans left, clear of the Bat-Signal.
- 3 draw calls; the scene is at 11 so far.
- Checked by screenshot at 1280×720: the beams sit behind the skyline and stay faint next to the signal. The first try at 7% competed with it, so it was halved.
- Lint, typecheck and build pass.

## 2026-12-11 · Step 3.6: Bat-Signal and beam
- `src/components/canvas/GothamHero/BatSignal.tsx`:
  - **Lamp:** a metal housing on our rooftop, right of centre, aimed with `lookAt` at the cloud deck. Its lens is HDR, so it blooms in 3.8.
  - **Light and emblem:** a drei `<SpotLight>` (warm #FFF1CC), with `map` = the gobo canvas texture from 1.17, `castShadow`, and `decay` 0. Its target is a scene object at the aim point. The emblem lands about 80 m wide on the deck's underside.
  - three only applies `SpotLight.map` to shadow-casting lights. Nothing casts shadows, so the 256² shadow pass is empty. The canvas uses `shadows="percentage"` (three r187 removed PCF-soft and warned).
  - **Beam:** drei's volumetric cone, made additive at 0.5 opacity with its angle falloff flattened (`anglePower` 0.8). Drei's version used normal blending and shades by how squarely the cone faces the camera, so viewed from behind the lamp it was invisible. It fades out (attenuation) just before the deck, so the emblem isn't washed over.
- **Deviation from the plan: no `useDepthBuffer`.** drei renders the beam into the depth texture the beam itself samples, which is a WebGL feedback loop (Chrome logged `GL_INVALID_OPERATION … Feedback loop` and dropped the beam). The beam meets nothing that writes depth (only the cloud sprites), so the distance fade does the softening instead.
- `CloudDeck`: lowered to about 150 m and brought nearer (310–460 m out), so the emblem sits in the upper third of the frame and is about 40% fogged, not 70%. The bank the beam hits is dense (110 sprites).
- Checked by screenshot at 1280×720: the bat shape is readable on the clouds, the beam climbs through the rain, and the console is clean (apart from R3F's own `THREE.Clock` notice).
- Lint, typecheck and build pass.

## 2026-12-11 · Step 3.5: Rain
- `src/shaders/rain.ts`:
  - `rainGeometry(count)`: two vertices per drop sharing a seeded random seed, plus a 0/1 tail flag.
  - `rainMaterial()`: a `ShaderMaterial` with additive blending and fog chunks.
  - The vertex shader does all the motion: fall (26 m/s ±15% per drop), wind slant (0.22 m across per metre fallen) and wrap inside a 180 × 140 × 320 m box that starts 6 m in front of the camera and follows it.
  - The tail vertex trails 1.4 m up-wind and is dimmer. Drops fade from 60 m to the back of the box, and in fog.
- `src/components/canvas/GothamHero/Rain.tsx`: one `lineSegments` draw call; 12,000 drops on high, 6,000 on medium.
- No per-frame JavaScript loop over drops: the only per-frame work is one `uTime` uniform.
- Checked by screenshot at 1280×720: the streaks read in front of the near buildings and in the gaps behind them, with a faint haze over the far city. 5 draw calls in the scene so far.
- Lint, typecheck and build pass.

## 2026-12-11 · Step 3.4: Fog and clouds
- `HeroCanvas`:
  - `FogExp2` (#151A22, density 0.0021): about 50% fog at 400 m and 80% at 600 m, so the far city dissolves.
  - A dark ground plane, so streets read as ground rather than sky.
  - The background colour matches the fog.
- `src/components/canvas/GothamHero/Sky.tsx`: a sky dome. The horizon colour equals the fog colour, then a thin warm light-pollution band (#221D1A), fading to near-black (#06080C) by about 12° up. There is no seam between the fogged city and the sky.
- `src/components/canvas/GothamHero/CloudDeck.tsx`: drei `<Clouds>` with our own puff from 1.18, served as a `data:` URL.
  - Three banks about 230 m up and 460–640 m out, with a 260-sprite limit.
  - Lambert material, so the signal (3.6) and lightning (3.10) light them.
  - The deck drifts 1.2 m/s left to right and wraps every 400 m.
- Checks: no requests leave the origin (no CDN cloud texture); the deck moved about 2.4 m in 2 s; 3 draw calls at this step. Screenshot at 1280×720.
- Lint, typecheck and build pass.

## 2026-12-11 · Step 3.3: Window shader
- `src/shaders/windows.ts`: `windowsMaterial()`, a `ShaderMaterial` with three's fog chunks, applied to the city `InstancedMesh`.
  - Windows form a grid from each face's world position: one per 3 m bay and 3.6 m floor. Sizes are true to scale on every box, with no UV stretching.
  - Lit, colour (sodium #FFB347 or cool white), brightness and flicker all come from a hash of (building seed, face, cell). There is no texture and no tiling.
  - About 30% of windows are lit, varying per building from mostly dark to busy. Fewer are lit with distance (×0.55 by 900 m).
  - Past 450 m windows blend to their average glow, to avoid sub-pixel shimmer.
  - About 3% of lit windows flicker like a failing tube, at 4–10 Hz steps, each on its own rhythm.
  - Windows stay clear of the top 2 m (parapet) and the bottom metre. Unlit glass is slightly lighter than the wall up close.
  - Lit windows go above 1.0 (HDR), so only they bloom in 3.8.
- Checked by screenshot at 1280×720: the warm/cool lit windows read as a city at night, with no repeating pattern. Still 1 draw call.
- Lint, typecheck and build pass.

## 2026-12-11 · Step 3.2: City skyline
- `src/components/canvas/GothamHero/City.tsx`: one `InstancedMesh` of unit boxes (origin at the base) on a 24 m jittered lot grid.
  - The grid runs 1.4 km wide by 0.9 km deep, with an avenue every 5th column and a cross street every 4th row. The view over our own parapet is kept open.
  - Heights rise toward a downtown cluster and fall off toward the horizon; about 7% are towers.
  - Lots near our rooftop stay below eye level (the cap rises from 26 m over the first ~700 m), so we look out over the city rather than into a wall.
  - Seeded with `src/lib/random.ts` (mulberry32), so the layout is identical on every load.
  - High quality: 1,384 buildings. Medium: 923 (every third dropped, same skyline).
- `HeroCanvas`: hemisphere fill light, camera at 42 m pitched up 0.06 rad. Dev builds expose the R3F state as `window.__r3f` for scripted checks.
- Fix found while building: the instanced geometry must be stable. A fresh `clone()` in `args` made R3F rebuild the mesh on every parent render, with empty matrices.
- Checked with `?debug`: 1 draw call; 1,384 / 923 instances at high / medium.
- Committed together with 3.3: the skyline was only judged with its window shader, since plain materials read as black on the night sky.

## 2026-12-11 · Step 3.1: 3D foundation
- `src/store/useUI.ts` (Zustand): `device`, `quality`, `reducedMotion`, `webgl`, `sound`, `section`, plus `set`.
  - Defaults are the safe "no 3D" values for the prerender and hydration.
- `src/lib/capability.ts`: `watchCapability()` sorts the device into phone, tablet or desktop per D15.
  - Phone: shorter side < 600 px, Save-Data or no WebGL2. Tablet: coarse pointer. Desktop: everything else.
  - It also reads `prefers-reduced-motion`.
  - It re-evaluates on resize and orientation change, and when the motion or pointer media queries change.
  - Quality follows the device class: desktop high, tablet medium, phone low. `?quality=high|medium|low` overrides it.
  - `wants3D()`: not a phone, no reduced motion, and WebGL2.
- `src/components/canvas/shared/LazyCanvas.tsx`:
  - It renders nothing in the prerender and the hydration pass.
  - After that it `React.lazy`-loads the scene only when `wants3D` and the wrapper is within 25% of the viewport, and unmounts it when scrolled away.
- `src/components/canvas/GothamHero/HeroCanvas.tsx`: an R3F `<Canvas>` with a night background that fades in once created. DPR is 1–1.5 on high and 1 otherwise. `?debug` shows drei `<Stats>`.
- `Hero.tsx`: the canvas sits over the static SVG backdrop and under the bottom fade.
- `src/lib/textures/screenLayout.ts`: the placeholder-screen layout numbers moved out of the three.js texture module. In dev, the DOM `ScreenPlaceholder` was pulling all of three into the main graph. Production was already tree-shaken.
- Fix found while testing: the IntersectionObserver effect now re-runs after hydration. In the prerendered build the wrapper didn't exist during the hydration pass, so the canvas never mounted.
- Checks against the production build (preview):
  - desktop 1280×800: canvas mounted, and the `HeroCanvas` chunk started at 609 ms, after first contentful paint (284 ms);
  - scrolling to Skills unmounts it;
  - tablet (touch emulation, 1024×1366, coarse pointer): canvas; phone (390×844): no canvas and no three, fiber or drei requests; reduced motion: no canvas.
- Sizes:
  - The main chunk grew 4 kB (Zustand, the wrapper) and has no three.js.
  - `HeroCanvas` is 920 kB raw, 243 kB gzip (three + R3F + drei). It is lazy and only for capable devices; the budget is reviewed in Phase 11.
- Console: one warning, `THREE.Clock` deprecated, which comes from inside R3F, not our code.
- Lint, typecheck and build pass.

## 2026-12-11 · Step 2.12: DOM version audit
- Lighthouse (`npx lighthouse`, its default mobile emulation, against `npm run preview` on :4173):
  - **Accessibility 100**, Best Practices 100, Performance 100 (CLS 0, LCP 1.1 s, TBT 0 ms).
  - SEO 92: the only failure is the missing `robots.txt`, already planned in 11.8.
- No horizontal scroll at 320×640, 360×740, 390×844, 844×390, 768×1024, 1024×768, 1280×800 and 1920×1080, with JavaScript on and off.
- JavaScript off (checked in 2.11): every section is readable. Tabs show every category, the dossier shows both identities, posters show both faces, and the header is a plain link strip.
- Keyboard only: 107 real Tab presses at 1280 and 68 at 390 reached every control. Focus wraps from the contact form back to "Skip to content"; every stop is on screen and shows the focus ring.
- Fixes from the audit:
  - `SiteNav`: the header slides back in whenever it receives focus. Before, tabbing back into it after scrolling left focused links off-screen.
  - `WayneFile`: "Bruce Wayne" moved outside the switch button (still clickable), so its visible text ("Batman") is inside its accessible name ("Batman mode"). This was Lighthouse's label-content-name-mismatch.
  - `ContactForm`: fields show the site's standard focus ring as well as the signal border (`focus:outline-none` had removed it).
- The console is clean on the dev server and on preview. The icon audit is unchanged (devicon 3 · glyph 14 · simple 41). Lint, typecheck, build and prerender pass.
- **Phase 2 complete.**

## 2026-12-11 · Step 2.11: Prerender to static HTML
- `src/entry-server.tsx`: `render()` = `renderToString(<StrictMode><App /></StrictMode>)`.
- `scripts/prerender.ts`: imports the SSR bundle and replaces `<div id="root"></div>` in `dist/index.html` with the rendered page. It fails the build if the root isn't found.
- `package.json`: `build` is now `tsc -b && vite build && vite build --ssr src/entry-server.tsx --outDir dist-ssr && node scripts/prerender.ts`. No new dependencies.
- `src/main.tsx`: `hydrateRoot` when the root has prerendered HTML (production), `createRoot` otherwise (the dev server's root is empty, so dev logs no mismatch error).
- `dist-ssr/` was already git-ignored and isn't in `dist/`, so it is never deployed.
- `SiteNav`: no section is marked current in the static HTML; the observer sets it after hydration.
- Results:
  - `dist/index.html` contains 8 `<section>` elements and every section's text (spot-checked across all sections).
  - The HTML adds 181 kB raw, 44 kB gzip, mostly inline logo SVG paths. Reviewed in the Phase 11 budget.
  - Preview (http://localhost:4173):
    - hydration logs no warnings or errors, and the widgets become interactive (menu button, toggle, 9 tabs);
    - the deep link `/#projects` lands on the heading (205 px from the top, below the header).
    - With JavaScript disabled at 360 px: 8 sections, the 9 skill categories as headed lists, both dossier identities, all 4 poster backs, and 9 header links.
- Lint, typecheck and build pass.

## 2026-12-11 · Step 2.10a: Section navigation
- `src/components/ui/SiteNav.tsx`: a fixed, translucent, blurred header containing:
  - the emblem and name as the home link;
  - `<nav aria-label="Sections">` with the 8 section links from `ui.sections`.
- From lg (1024 px) up the links sit inline. Below that a 44 px "Menu" button (`aria-expanded`, `aria-controls`) opens a native modal `<dialog>` from the right.
  - The browser provides the focus trap, Esc and focus return.
  - Tapping a link or the backdrop closes it; there is also a 44 px "Close menu" button.
- The current section is highlighted (`aria-current="location"`, signal yellow) by an IntersectionObserver on the middle band of the screen.
- The header hides while scrolling down and returns on scroll up. It never hides while it has keyboard focus or the menu is open.
- Safe-area aware: top inset padding and `px-safe`.
- `SectionShell`: `scroll-margin-top` is now 4 rem plus the top safe-area inset. The skip link sits above the header (`z-loader`).
- Without JavaScript the header shows the 8 links as a plain strip that scrolls sideways (checked with JS off in 2.12).
- `src/data/portfolio.ts`: a `nav` short label on every `ui.sections` entry. **DRAFT** "Home", "About", "Experience", "Projects", "Skills", "Trophies", "Profiles", "Contact", plus `ui.nav` ("Sections", "Menu", "Close menu").
- Checks:
  - 1280: 8 inline links; jumping to #projects marks Projects current, and its heading lands at 205 px, below the 57 px header;
  - scrolling down hides the header and scrolling up shows it; jumping up to #about shows the header and the heading is still clear (205 vs 57).
  - 390 phone:
    - the menu button is 44×44;
    - the dialog opens modal with focus inside, and links are 44 px tall;
    - a real Esc key closes it and focus returns to the button (`aria-expanded` back to false);
    - tapping "Skills" closes the menu and lands the heading at 152 px.
  - 768, 844×390 (landscape) and 1024: button / button / inline as intended, with no overflow in the header or the page.
- Lint, typecheck and build pass.

## 2026-12-11 · Step 2.10: Footer: Light the Signal (DOM)
- `src/components/sections/Footer.tsx`: a `<footer>` holding the Contact section and the bottom bar.
  - Intro line.
  - "Light the Signal" button with the emblem in an ellipse. It is a link to the form, so it works without JS; the animation is 9.1.
  - Email: a `mailto:` link, or the "Classified" bar while it is TODO (now).
  - Tech and Product résumé links (TODO → disabled "Classified").
  - Profile icon links at 44 px, each named "<platform> (opens in a new tab)". The LinkedIn TODO is a dimmed icon, not a link.
  - Bottom bar: "© <year> Rupam Mahato", plus a "Credits:" line that appears only when `credits` has entries.
- `src/components/ui/ContactForm.tsx`: a plain `POST` form (works without JS once Formspree exists, 9.2).
  - Visible labels wrap each field.
  - Fields: name (`autocomplete="name"`), email (`type="email"`, `autocomplete="email"`) and message, all `required` with length limits.
  - While `profile.contactForm` is TODO, "Send" is disabled and described by "The form opens soon.".
- `src/data/portfolio.ts`:
  - new `credits: Credit[]` (asset, author, license, url), empty because every asset so far is original;
  - **DRAFT** `ui.contact` copy: intro "Got a case that needs cracking? Light the signal and I'll be there.", button and field labels, "The form opens soon.".
- `src/App.tsx`: renders the 7 sections explicitly in `<main>`, then `<Footer />`. The leftover generic `SectionShell` loop is gone.
- Fix from 2.9: posters are capped at 18 rem wide in the single-column phone layout.
- Checks:
  - 3 labelled fields with the right `autocomplete`, and Send disabled;
  - no horizontal overflow at 360 and 1280;
  - `node scripts/list-todos.ts` still lists only the known TODOs.
- Lint (the impure `Date` warning was fixed by moving the year to module scope), typecheck and build pass.

## 2026-12-11 · Step 2.9: Rogues Gallery (DOM)
- `src/components/ui/WantedPoster.tsx`: a placeholder wanted poster until the symbol posters of 1.26–1.29.
  - Front: warm paper, "WANTED", an original head-and-shoulders silhouette with a signal-yellow "?", the villain's name and "a.k.a. <platform>".
  - Back: platform logo, name, handle, a "Live stats" slot showing "—" until Phase 8, and a "View profile" link.
- How the flip works: one `flipped` state, set by
  - mouse hover (pointer enter/leave, mouse only);
  - a tap anywhere on the poster (touch or pen; taps on the link just follow it);
  - a visible "Flip" button with `aria-pressed` and accessible name "Flip: <villain>", for keyboard Enter/Space and screen readers;
  - Tab reaching the back's link.
  - It is a CSS 3D `rotateY` with `backface-visibility: hidden`. Under reduced motion it is an opacity crossfade, and the hidden back ignores taps.
- Without JavaScript the front and back show one under the other, with no button.
- `src/components/sections/RoguesGallery.tsx`: the 4 posters in 1 column on small phones, 2 from 480 px, 4 from lg.
- LinkedIn's TODO handle shows the "Classified" bar and its link is disabled.
- `src/data/portfolio.ts`: **DRAFT** `ui.rogues` labels: "Wanted", "a.k.a.", "Flip", "Live stats", "—", "View profile".
- Checks:
  - the button flips (and sets `aria-pressed`), focusing the back link flips, and a synthetic touch tap flips;
  - reduced motion: front/back opacity 1/0 → 0/1, back taps none → auto, no transform;
  - no horizontal overflow at 390 and 1280.
- Lint, typecheck and build pass.

## 2026-12-11 · Step 2.8: Trophy Room (DOM)
- `src/components/sections/TrophyCard.tsx`: role · period, title, story, then bullets and stats, styled as a lit display case (a faint sodium glow at the top).
  - An empty `period` drops the " · " too ("Hero CoLabs").
  - Empty `bullets` or `stats` render nothing: no empty list, divider or box ("IIT Bombay Action Plan" has neither).
  - Stats sit at the bottom of the card, so the two cards in a row line up.
- `src/components/sections/TrophyRoom.tsx`: the 4 trophies in a 2-column grid from md up, stacked on phones.
- `src/data/portfolio.ts`: **DRAFT** `ui.trophies.stats: "Key numbers"`.
- Checked at 1280 (screenshot): the stat rows of side-by-side cards share a bottom edge, and there are no empty elements. No horizontal overflow at 360.
- Lint, typecheck and build pass.

## 2026-12-11 · Step 2.7: Skills (DOM)
- `src/components/sections/Skills.tsx`: one tab per `skills` key (9 categories, D8), following the WAI-ARIA tabs pattern.
  - `role="tablist"`/`tab`/`tabpanel` with `aria-selected`/`aria-controls`/`aria-labelledby`, and a roving `tabIndex`.
  - ←/→ move between tabs (wrapping at the ends); Home/End jump to the first and last.
  - Inactive panels are `hidden`.
- Logos only, with no visible text labels:
  - each tile is focusable;
  - the name shows on hover, keyboard focus and tap (`:focus`, so touch works too);
  - screen readers read the name from the logo's `aria-label`.
  - Tooltips are capped at 6 rem wide and wrap, so long names stay on screen at 320 px.
- Phones: the tab strip scrolls sideways with snap points (bleeding to the screen edge, scrollbar hidden). From md up it wraps.
- Without JavaScript every category is listed under its own heading with its logos.
- `src/data/portfolio.ts`: **DRAFT** `ui.skills.tabs: "Skill categories"`.
- Checks:
  - keyboard → / ← / Home moved focus and selection correctly: Frontend, then wrapping to Tools & Auth, then Languages.
  - Exactly 1 panel is visible.
  - The focus tooltip shows (screenshot).
  - At 360 and 320 px every tab's tooltips stay within the screen; at 390 the strip scrolls sideways and there is no page overflow.
- Lint, typecheck and build pass.

## 2026-12-11 · Step 2.6: Projects (DOM)
- `src/components/sections/ProjectCard.tsx`:
  - Screenshot on the left from `lg` up and on top on phones. Then context · period, title, tagline, bullets, 3 stats, logos and links.
  - The `<img>` has width/height (16:10), `loading="lazy"` and alt text "<title>: screenshot". A project whose file isn't in `public/screens/` yet shows its "No signal" `ScreenPlaceholder`.
  - Links are `ExternalLink`s with 44 px tall hit areas. An absent `live` is not shown; a TODO link renders as disabled "Classified".
- `src/components/sections/Projects.tsx`: the Projects section with the 3 cards.
- `vite.config.ts`: `define: { __SCREENS__ }` lists the files in `public/screens/` at build time, typed in `src/env.d.ts`. No runtime 404s and no broken images in the prerender. Restart the dev server after adding a screenshot.
- `StatBlock` / `StatCounter`: values top-aligned, so they line up when labels wrap to different heights on phones.
- `src/data/portfolio.ts`: **DRAFT** `ui.projects` labels: "Live", "GitHub", "screenshot", "Key numbers", "Stack".
- Checked at 1280 and 360:
  - 3 cards with 3 placeholders; all 5 TODO links disabled;
  - stat values align (same top);
  - no horizontal overflow.
- Lint, typecheck and build pass. CLS is measured in 2.12.

## 2026-12-11 · Step 2.5: Evidence board layout (DOM)
- `src/components/sections/CaseFiles.tsx`: the experience cards pinned to a board and joined by red string.
  - From md (768 px) up: two columns, with the right column staggered down 5 rem. Each card's pin sits on its inner edge, so every string runs through the centre gap and never crosses card text.
  - Below 768 px: cards stack and the pins and string run down a left gutter like a timeline.
  - The string is one SVG path behind the cards, measured from the pins' centres. Each span sags 8% of its length.
  - A `ResizeObserver` on the board and each card redraws it on resize, font load or opening a `<details>`.
  - DOM and reading order stay newest first. Without JavaScript the pins show but no string.
- `CaseFileCard`: the headline stat is left-aligned when it wraps under the logos on phones.
- Checked at 360, 768, 1280 and 1920: 3 string spans each time and no horizontal overflow. Screenshots at 1280 and 360.
- Lint, typecheck and build pass.

## 2026-12-11 · Step 2.4: Case File card (DOM)
- `src/components/sections/CaseFileCard.tsx`: each card shows:
  - kicker, company (`<h3>`), role · period, objective, 3 impact bullets;
  - tech logos (`TechList`) and the headline stat.
  - `variant` defaults to the entry's `type`. The founding card (Zyke) gets the "Wayne Enterprises R&D" kicker, a raised background and a signal-yellow edge.
  - `productAngle` sits in a native `<details>` with a 44 px summary row whose "+" turns to "×" when open.
- `src/components/sections/CaseFiles.tsx`: the Experience section, holding the 4 cards in a simple newest-first list for now (the evidence board is 2.5).
- `src/data/portfolio.ts`: **DRAFT** `ui.caseFile` labels: "Case file", "Wayne Enterprises R&D", "Objective", "Product angle", "Stack".
- Bundle: this is the first time logos ship on the main page, so the JS grew to 293 kB (98.8 kB gzip), about 25 kB gzip for 41 tree-shaken Simple Icons plus the glyphs. Checked that only imported icons are bundled. The size budget is reviewed in Phase 11.
- Checked by screenshot at 1280 with the Zyke product angle open. Lint, typecheck and build pass.

## 2026-12-11 · Step 2.3: About: The Wayne File (DOM)
- `src/components/sections/WayneFile.tsx`: a dossier card with a Bruce Wayne ⇄ Batman switch.
  - The switch is one real `<button>` with `aria-pressed`, accessible name "Batman mode". Both labels show beside it.
  - Wayne mode shows the `about.wayne` intro, location, the 3 education entries and coursework.
  - Batman mode shows the `about.batman` lines, the alias and the profile handles. A TODO handle (LinkedIn) is left out.
  - Without JavaScript (the prerender, 2.11) both identities are shown one after the other and the switch is hidden. This uses `useHydrated`.
- `src/components/ui/StatCounter.tsx`: counts up once (1.2 s, ease-out) the first time it scrolls into view.
  - It shows the final value in the prerendered HTML, under reduced motion, and for counters already on screen at load.
  - Screen readers always get the final value.
- The 4 `counters` sit in a `<dl>` under the card.
- `src/data/portfolio.ts`: **DRAFT** `ui.about` labels: "Classified · Personnel file", "Batman mode", "Base", "Education", "Coursework", "Computer science", "Mathematics", "Alias", "Handles", "By the numbers".
- Checked at 1280 and 360:
  - the click flips `aria-pressed` false → true and swaps the content;
  - the counters were caught mid count-up (2, 1, 64+, 32K+);
  - no horizontal overflow.
- Lint, typecheck and build pass.

## 2026-12-11 · Step 2.2: Hero (DOM)
- `src/components/sections/Hero.tsx` (replaces the inline hero in `App.tsx`):
  - Shows the name (the page's only `<h1>`), roles, one-liner, location and a "Scroll" cue linking to `#about`. Everything comes from `profile`.
  - Roles fade through in pure CSS, so they cycle even before JavaScript loads. The keyframes are built from the role count. Screen readers get one plain sentence listing the roles.
  - Under reduced motion the roles show as a static list separated by "·", and the bouncing cue arrow stops.
  - Static noir backdrop:
    - a signal glow in the sky and the original emblem in a faint ellipse;
    - a skyline drawn as SVG from a seeded generator, so it is the same in the prerender and the browser.
- `src/data/portfolio.ts`: **DRAFT** `ui.hero.rolesLabel: "Roles"` and `ui.hero.scrollCue: "Scroll"`.
- Checked at 360×640, 768×1024 and 1280×800:
  - one `<h1>` and no horizontal overflow;
  - at 360×640 all content ends at 531 px.
- Reduced motion checked by emulation: all four roles are visible, against one at a time without it.
- Lint, typecheck and build pass. JS bundle: 224.43 kB, 70.90 kB gzip.

## 2026-12-11 · Step 2.1: Shared DOM primitives
- `src/components/ui/`:
  - `TechList`: a labelled list of logos, names from `skills` with the first entry winning (so `postgresql` reads PostgreSQL), plus a hover title.
  - `StatBlock`: a number and label as a `<dt>`/`<dd>` pair inside a `<dl>`.
  - `Placeholder`: a TODO value becomes a redacted "CLASSIFIED" bar; screen readers hear "Not yet available".
  - `ExternalLink`: opens in a new tab with `rel="noopener noreferrer"`, a visible ↗ and screen-reader text "(opens in a new tab)". A TODO URL renders as struck-through text with a "Classified" tag, not a link.
- `src/lib/useHydrated.ts`: false in the prerendered HTML, true once React runs. Later widgets use it to show everything without JavaScript.
- `src/data/portfolio.ts`: **DRAFT** `ui.newTab: "opens in a new tab"`.
- `/styleguide.html`: new "Primitives" panel with real data (Datsol stack, load-balancer stats, GitHub link) and TODO examples (email, a block bar, a TODO GitHub link). Checked by screenshot.
- Lint, typecheck and build pass.

## 2026-12-11 · Step 1.23: Thunder sound (procedural)
- `src/lib/audio/thunder.ts`: `play(distance)`, where 0 is overhead and 1 is far.
  - Each strike is a short high-passed white-noise crack (overhead to mid-distance only, duller with distance) plus a 3–9 s low-passed brown-noise rumble.
  - The rumble has a random attack, 2–5 random swells and a random decay, played from a random point in a shared 12 s noise buffer.
  - The sound lags the flash by up to ~3 s with distance, plus 50–400 ms of jitter.
  - Everything goes through a soft limiter (`0.75·tanh(x/0.75)`), so no strike can exceed 0.75.
  - It uses its own AudioContext, created on the first `play()` (call it only after a gesture). It shares `noise()` with rain.ts, which now exports it.
- `measure(trials, distance)`: an offline self-check returning each strike's peak and length.
- `/styleguide.html`: the Sound panel adds Thunder buttons (overhead, mid, far) and a line with 5 offline overhead strikes.
- Results (offline renders):
  - overhead peak median 0.54, range 0.39–0.69 over 30 strikes;
  - mid 0.26–0.53; far 0.18–0.30;
  - 5 consecutive strikes all differ in peak and length (e.g. 0.63 / 3.4 s · 0.47 / 5.0 s · 0.53 / 3.8 s · 0.49 / 7.0 s · 0.48 / 5.3 s).

  The loudest stays under the rain's peak + 6 dB (≈ 0.79–0.87; rain peaks vary 0.396–0.432 per render), so there is no clipping.
- Revised during tuning: without the limiter, random swells occasionally stacked to 1.14 (clipping). The limiter fixed that and let the typical overhead strike sit above the rain.
- A real-gesture click plays with no console warnings (checked over the DevTools protocol; my own dev server on 5199 and headless Chrome, both stopped afterwards).
- Lint, typecheck and build pass. Site bundle unchanged.
- Need from you: please press the three Thunder buttons on `/styleguide.html` (ideally with rain playing) and tell me if it sounds right. I can't listen to it.

## 2026-12-11 · Decision: no licensed assets (plan update, no step)
- Your decision: you won't buy or supply licensed assets. I make every asset or use free ones, and each must look realistic and fit the noir theme. Follow-up choices: free sources may be **CC0 or CC-BY** (CC-BY credited in the footer), and designs are **original, inspired by the theme**, not copies of DC characters or the Batmobile.
- `docs/BUILD_PLAN.md`: Phase 1 intro states the rule. 1.24 is now "Realistic caped figure (original)" (free base mesh plus my own cowl and cape, or built by me; posing tools agreed with you first). 1.25 is now "Realistic armoured car (original)". 1.26–1.29 are now realistic aged wanted posters I make, each built around a symbol (joker card with a cracked grin, question mark, scarred coin, umbrella and monocle). None are blocked on you any more. The footer step (2.10) adds a Credits line for CC-BY assets, and references in 2.9, 3.x and 5.x are updated.
- `docs/ASSETS.md`: the figure, car and poster rows moved from "Awaiting user" to a new "Realistic assets made or sourced by me" table. Still waiting on you: the 3 project screenshots (1.30–1.32) and résumé links (1.33).
- `PLAN.md`: figure, villain art and the IP note now say the same.
- Need from you: nothing.

## 2026-12-11 · Step 1.22: Ambient rain sound (procedural)
- `src/lib/audio/rain.ts`: `start()`, `stop()`, `playing()`. It builds the rain in Web Audio with no files:
  - a band-passed white-noise hiss (7.3 s buffer);
  - a low-passed brown-noise rumble (11.1 s buffer). The two lengths never line up, and each buffer's first 50 ms is blended from its own continuation so the wrap has no jump;
  - droplet ticks: 30 ms decaying noise bursts, band-passed at random 2–6 kHz, randomly panned, at random 12–72 ms gaps, scheduled 300 ms ahead.

  The `AudioContext` is created only inside `start()`. Master gain ramps 0 → 0.5 over 600 ms on start and back to 0 on stop, then the context is closed.
- `measurePeak()`: a self-check that renders 4 s offline (an `OfflineAudioContext` needs no gesture and plays nothing) and returns the peak. Result: **0.393 (−8.1 dBFS)**, so no clipping.
- `/styleguide.html`: new "Sound (procedural)" panel with a Play/Stop rain button (`aria-pressed`) and the offline peak.
- Checked by driving headless Chrome over the DevTools protocol (`--dump-dom` captures the page before audio rendering finishes):
  - no autoplay warning on load, so no AudioContext exists before a click;
  - with a real user-gesture click it plays, and a second click stops it;
  - a synthetic click without a gesture is blocked by Chrome as expected.
- Noticed while checking: the 3D placeholders panel (1.20) logs "Attempted to synchronously unmount a root while React was already rendering" twice in dev. It comes from R3F's `<Canvas>` under React StrictMode's double mount (it stays with my triangle-count refs removed), is dev-only, and doesn't affect rendering. I'll recheck it when the hero canvas lands in Phase 3.
- Lint, typecheck and build pass. Site bundle unchanged (nothing imports it until the sound toggle).
- Need from you: please press "Play rain" on `/styleguide.html` once and tell me if the mix sounds right (louder or softer, more drops or fewer). I can't listen to it.

## 2026-12-11 · Step 1.21: Batmobile placeholder (primitive)
- `src/components/canvas/Batmobile/BatmobilePlaceholder.tsx`: a low-poly stand-in car facing +X, 4.6 m long. An extruded wedge side profile (low nose, canopy, raised tail) 1.6 m wide, four 12-sided wheels as separate meshes named `wheel-fl`/`wheel-fr`/`wheel-rl`/`wheel-rr` with `userData.wheel = true` (5.x spins them by name), red emissive tail-lights (`toneMapped={false}` so bloom can catch them later) and dim white headlights. 268 triangles (budget 800). `userData.placeholder = true` and a dev-only "PLACEHOLDER" tag, like the figure.
- `/styleguide.html`: the "3D placeholders" panel now has two slots (figure on a ledge, car on a road slab), each with a live triangle count. The car is viewed from a rear three-quarter angle so the tail-lights show which end is the back.
- Revised after the first render: from the front-right only the headlights showed and the body was too dark to read, so I moved the camera behind and lightened the body a little.
- Fixed in the styleguide panel: the triangle-count ref callback skips the state update when the count hasn't changed, so the per-render callback can't loop.
- Checked with SwiftShader WebGL in headless Chrome (my own dev server on 5199, stopped afterwards). Site bundle unchanged.
- Lint, typecheck and build pass.
- Need from you: nothing now. The real Batmobile model (licensed GLB) is step 1.25.

## 2026-12-11 · Step 1.20: Figure placeholder (primitive)
- `src/components/canvas/GothamHero/FigurePlaceholder.tsx`: the crouched caped figure from primitives. It has an extruded front silhouette (hunched shoulders rising above the neck, a cape flaring to a pointed hem, 0.55 m deep), a low-poly head set low and slightly forward, and two cowl ears. 184 triangles (budget 500). Flat near-black `meshStandardMaterial`, `userData.placeholder = true`, and a red "PLACEHOLDER" tag (drei `<Html>`) only when `import.meta.env.DEV`. It takes normal group props (`position`, `rotation`, `ref`) so 3.x can place it on the ledge.
- `/styleguide.html`: new "3D placeholders" panel. A small R3F canvas shows the figure on a ledge against a lit sky colour and counts its triangles live. This is the first 3D canvas in the project; 1.21 adds the Batmobile placeholder to it.
- Revised after the first render: it read as standing, so the shoulders now rise above the neck and the head sits lower and forward. That reads as a crouch.
- Checked by screenshot with SwiftShader WebGL in headless Chrome (my own dev server on 5199, stopped afterwards). The site bundle is unchanged until 3.x uses it.
- ASSETS.md lists it as "placeholder done → awaiting user asset (1.24)".
- Lint, typecheck and build pass.
- Need from you: nothing now. The real figure model (licensed GLB) is step 1.24.

## 2026-12-11 · Step 1.19: Project screen placeholder texture (procedural)
- `src/lib/textures/screenPlaceholder.ts`: `screenPlaceholderTexture({ id, title })` draws a 1024×640 (16:10) canvas texture, cached per project. It has a `surface` background with scanlines, a red dot and "NO SIGNAL" top left, the project title in Montserrat 800 (wrapped and centred), a tilted signal-yellow "CLASSIFIED" stamp, and the project id bottom left. It redraws once the webfonts are ready, so the first frame may use a fallback font. The layout numbers live in the exported `screenLayout`.
- `src/components/ui/ScreenPlaceholder.tsx`: the DOM twin for Phase 2, built from the same `screenLayout` numbers in container-query units so it scales like the texture. Screen readers hear "<title>: Not yet available".
- `src/lib/token.ts`: `token()` (reads a palette CSS variable) moved here from the styleguide so the texture can share it. It is browser-only, so it stays out of `color.ts`, which the Node audit script also type-checks.
- `src/data/portfolio.ts`: **DRAFT** label `ui.placeholder.noSignal: "No signal"`. The stamp reuses `ui.placeholder.redacted` ("Classified").
- `/styleguide.html`: new "Screen placeholders" panel shows texture and DOM side by side for all 3 projects. Each has its own title and id, and the pairs match (checked by screenshot at 1200 px).
- Your dev server on 5173 was down, so I used my own on 5199 and stopped it afterwards.
- Lint, typecheck and build pass. Site JS 221.16 kB (+0.02 kB for the new label).
- Need from you: approve the DRAFT "No signal" label (or reword it).

## 2026-12-11 · Step 1.18: Cloud sprite texture (procedural)
- `src/lib/textures/cloud.ts`: `cloudTextureUrl()` draws a 256² white puff once and returns it as a cached `data:` PNG URL. The alpha is four octaves of seeded value noise (the same puff on every load), each octave rotated so lattice lines never line up, multiplied by a smooth radial falloff that reaches zero before the edge. It returns a URL because drei's `<Clouds texture>` prop only takes a URL string (it loads it with `useTexture`). Usage in 3.x: `<Clouds texture={cloudTextureUrl()}>`.
- `/styleguide.html`: new "Cloud puff (procedural)" panel shows the puff alone and 20 overlapping sprites at random sizes and opacities.
- Revised after the first render: high-contrast noise on an 8-cell grid gave blocky dark holes. A 4-cell base grid, rotated octaves and a softer density curve give a smooth puff, and the layered sprites blend with no visible edges.
- Network check: a Chrome net-log of the styleguide shows no requests to `githack` or `drei-assets` (the only outside requests are Chrome's own update checks).
- Lint, typecheck and build pass. The site bundle is unchanged.
- Need from you: nothing.

## 2026-12-11 · Step 1.17: Signal gobo texture (procedural)
- `src/lib/textures/gobo.ts`: `goboTexture()` draws a 512² canvas on first call (black background, a white ellipse 94% × 60% of the square fading to black over its outer 18%, and the emblem in black, 64% of the width, centred) and wraps it in a `THREE.CanvasTexture` (sRGB). Later calls return the same cached texture. No image file is shipped.
- Used a normal `<canvas>` rather than `OffscreenCanvas`: the styleguide preview reads it back with `toDataURL`, and the texture is only built in the browser.
- `/styleguide.html`: new "Signal gobo (procedural)" panel shows the cached texture's own canvas and "cached: yes" (the same object comes back on a second call).
- Checked by screenshot. The site bundle is unchanged (221.14 kB / 69.47 kB gzip), because nothing on the page imports it until 3.6.
- Lint, typecheck and build pass.
- Need from you: nothing.

## 2026-12-11 · Step 1.16: Bat cursor
- `public/cursor/bat.svg`: 32×32, the approved emblem scaled to 29 px wide, filled `signal` with a 2.8 px `night` outline drawn under the fill (`paint-order="stroke"`). The yellow shows on dark backgrounds and the dark outline on yellow ones. 0.5 KB. Hotspot: the centre, `16 16`; use `cursor: url(/cursor/bat.svg) 16 16, auto` (10.5 applies it site-wide).
- `/styleguide.html`: new "Cursor" panel with a night area and a signal area that both use the cursor on hover, plus a 4× preview.
- Revised after the first render: a 1.6 px outline left only a hairline on yellow. 2.8 px gives a clear shape.
- Checked by screenshot at 1× and 2× (the SVG stays sharp). A headless screenshot can't capture the real pointer, so please hover the two areas once to confirm it on your screen.
- Lint, typecheck and build pass.
- Need from you: nothing, beyond that quick hover check.

## 2026-12-11 · Step 1.15: Favicon and app icons
- `public/favicon.svg`: the emblem in `signal` on a `night` rounded square (0.4 KB), so it shows on both light and dark tab bars. Checked at 16 and 32 px on white and dark grey.
- `public/apple-touch-icon.png`: 180×180, 4.0 KB, the signal bat on a full-bleed night square (iOS rounds the corners itself). It is drawn on a canvas in the new "App icons" panel on `/styleguide.html`, which has an "Export PNG" link. I took the same canvas data URL from the page and saved it, so the file matches what the button downloads.
- `index.html` and `styleguide.html`: `<link rel="icon" href="/favicon.svg">` and `<link rel="apple-touch-icon">`. With an explicit icon link the browser no longer asks for `/favicon.ico`.
- Both files are served (200, correct content types) by the dev server.
- Lint, typecheck and build pass.
- Need from you: nothing. If you change the emblem later, open the App icons panel, click Export PNG and replace `public/apple-touch-icon.png`.

## 2026-12-11 · Step 1.14: Original Bat-Signal emblem
- `src/lib/emblem.ts`: `emblem = { viewBox: '0 0 120 64', path }`, one closed path of 266 bytes, mirrored left to right. The shape: wings swept up to sharp tips, four concave scallops a side on the trailing edge (the largest by the tip), short pointed ears, and a body that tapers to a point. It was drawn from scratch and does not follow any official bat logo (those have flat or drooping wings and two or three scallops).
- `public/emblem.svg`: the same path in `signal` (#F5C518), 0.4 KB.
- `/styleguide.html`: new "Emblem (original)" panel after Spacing. It shows the bat on the signal ellipse, as a gobo (white ellipse with a soft edge, black bat), and at 16/24/32/64 px both bare and on the ellipse.
- Revised after the first render: I made the wings deeper and the ears shorter so the bat keeps its body at 16 px.
- Checked by screenshot at 1× and 2× (on my own dev server on 5199, stopped afterwards).
- Lint, typecheck and build pass.
- Sign-off: you approved the shape on 2026-12-11. Step done.
- Need from you: nothing.

## 2026-12-11 · Step 1.13e: Glyph: Microsoft Clarity (closes 1.13)
- `src/lib/glyphs.ts`: `microsoftclarity`, a solid cursor arrow with a heat spot (a ring cut out around a hot core) at the centre of its body. An original motif, not the Clarity logo. In `sodium` (#FFB347), with the product-analytics family. 0.2 KB.
- Revised after the first render: a narrow arrow with a small spot looked like a magnifier. A wider arrow and a bigger ring read as a heat spot.
- `src/data/portfolio.ts`: Clarity's "check availability" comment now says it is a custom glyph.
- Checked by screenshot at 1× and 2×. Your dev server on 5173 had stopped, so I used my own on 5199 and stopped it afterwards.
- Audit: 41 Simple Icons, 3 Devicon, 14 glyphs, 0 monograms. `node scripts/audit-icons.ts` now exits 0, which completes step 1.13.
- Lint, typecheck and build pass.
- Need from you: nothing.

## 2026-12-11 · Step 1.13d: Glyph: LlamaIndex
- `src/lib/glyphs.ts`: `llamaindex`, a bound document cover with a spine slit, three index tabs (of the pages behind it) down the right edge, and two page edges stacked below. An original motif, not the LlamaIndex logo. In `fog` (#7FA7C9), with the AI tools. 0.4 KB.
- Revised after the first render: with the tabs attached flush to the cover, the shape read as a letter "E". A small gap now separates the tabs from the cover, so they read as tabs on the pages behind it.
- `src/data/portfolio.ts`: LlamaIndex's "check availability" comment now says it is a custom glyph.
- Checked by screenshot at 1× and 2×.
- Audit: 41 Simple Icons, 3 Devicon, 13 glyphs, 1 monogram left.
- Lint, typecheck and build pass.
- Need from you: nothing.

## 2026-12-11 · Step 1.13c: Glyph: Pinecone
- `src/lib/glyphs.ts`: `pinecone`, a pine cone of shingle scales (flat top, round bottom) in rows of 2-3-2-1 under a short stem. An original motif, not the Pinecone logo. In `fog` (#7FA7C9), with the databases. 0.3 KB.
- Revised after the first render: 3-2-1 rows with a dot hole in each scale looked like grapes or a honeycomb. An egg-shaped 2-3-2-1 outline without the dots reads as a pine cone. The planned "vector-dot accents" were dropped.
- `src/data/portfolio.ts`: Pinecone's "check availability" comment now says it is a custom glyph.
- Checked by screenshot at 1× and 2×.
- Audit: 41 Simple Icons, 3 Devicon, 12 glyphs, 2 monograms left.
- Lint, typecheck and build pass.
- Need from you: nothing.

## 2026-12-11 · Step 1.13b: Glyph: OpenAI API
- `src/lib/glyphs.ts`: `openai`, a rounded chat bubble (tail at bottom left) with a six-point spark cut out of it, for generative AI behind an API. In `text` (#E8EAED), since OpenAI's own colours are black and white. 0.2 KB.
- Changed motif from the plan: I drew the planned six-lobed knot twice. As plain overlapping rings it looked like a flower; with over-under gaps it looked too much like the real OpenAI logo (also a six-fold woven knot) and was 1.4 KB. The bubble with a spark is clearly original and reads at 20 px. BUILD_PLAN 1.13b updated.
- Checked by screenshot at 1× and 2×.
- Audit: 41 Simple Icons, 3 Devicon, 11 glyphs, 3 monograms left.
- Lint, typecheck and build pass.
- Need from you: nothing (say if you'd prefer a different motif).

## 2026-12-11 · Step 1.13a: Glyph: Excel
- `src/lib/glyphs.ts`: `microsoftexcel`, a spreadsheet frame whose large top-left (merged) cell is solid with a bold X cut out, and six small cells cut out along the right column and the bottom row. An original motif, not the Excel logo. In `fog` (#7FA7C9), because it sits with pandas and NumPy in the data group. 0.5 KB.
- Revised after the first render: as an outline grid with a thin X it looked much lighter than the solid brand icons beside it. Making the X cell solid evens out the weight.
- `src/data/portfolio.ts`: the stale "use Devicon" comment on Excel now says it is a custom glyph (Devicon has no Excel).
- Checked by screenshot at 1× and 2×.
- Audit: 41 Simple Icons, 3 Devicon, 10 glyphs, 4 monograms left.
- Lint, typecheck and build pass.
- Need from you: nothing.

## 2026-12-11 · Step 1.12: Glyph: bcrypt
- `src/lib/glyphs.ts`: `bcrypt`, a padlock (round shackle, rounded body) with a slanted hash `#` cut out of the body. In `fog` (#7FA7C9) like the other tech-concept glyphs (SQL, RAG), 0.5 KB. The `#` is one outline hole plus its centre square, so nonzero fill keeps the crossings empty.
- Kept as first drawn: it read cleanly at 20, 32 and 48 px (1× and 2×).
- Step 1.11 stays skipped (Devicon already has OAuth).
- Audit: 41 Simple Icons, 3 Devicon, 9 glyphs, 5 monograms left (the five brands in 1.13a–e).
- Lint, typecheck and build pass.
- Need from you: nothing.

## 2026-12-11 · Step 1.10: Glyph: Unit-Economics Modeling
- `src/lib/glyphs.ts`: `uniteconomics`, a coin (outer rim, gap, face) with a rising zigzag arrow (the margin line) cut out of the face. In `sodium` (#FFB347), 0.3 KB. The arrow is one hole shape, so nonzero fill keeps it empty where its segments meet.
- Revised after the first render: a small coin with a separate arrow beside it looked like the ♂ symbol and left most of the box empty. Putting the arrow inside the coin fills the box and reads as money going up.
- Checked by screenshot at 1× and 2×.
- Audit: 41 Simple Icons, 3 Devicon, 8 glyphs, 6 monograms left.
- Lint, typecheck and build pass.
- Need from you: nothing.

## 2026-12-11 · Step 1.9: Glyph: Requirements Traceability
- `src/lib/glyphs.ts`: `traceability`, two columns of three rounded rows; connectors cross in an X between the top two pairs (each requirement traced to a different item) and run straight between the bottom pair. In `sodium` (#FFB347), 0.9 KB (six rounded rows make the path longer; still under the 1 KB budget).
- Revised after the first render: the connectors floated in gaps between the rows and read as a loose "X" and "–". They now attach to the rows and are longer.
- Checked by screenshot at 1× and 2×.
- Audit: 41 Simple Icons, 3 Devicon, 7 glyphs, 7 monograms left.
- Lint, typecheck and build pass.
- Need from you: nothing.

## 2026-12-11 · Step 1.8: Glyph: BRD Authoring
- `src/lib/glyphs.ts`: `brd`, a document with a folded corner, a title bar and three bulleted section lines (different lengths) cut out of it, with a fountain-pen nib (breather hole and slit) tilted 14° toward the page. In `sodium` (#FFB347), 0.5 KB.
- Revised after the first render: four evenly cut rows made the page look like a spreadsheet at 20 px (it would clash with the Excel glyph in 1.13a), so I added the folded corner and title bar and varied the line lengths.
- Checked by screenshot at 1× and 2×.
- Audit: 41 Simple Icons, 3 Devicon, 6 glyphs, 8 monograms left.
- Lint, typecheck and build pass.
- Need from you: nothing.

## 2026-12-11 · Step 1.7: Glyph: User Flows
- `src/lib/glyphs.ts`: `userflows`, a round start node joined to a vertical connector that branches into two arrows, each pointing at a screen (rounded box). In `sodium` (#FFB347), 0.4 KB.
- Two revisions after rendering: the first draft was too light next to brand logos (thicker lines, bigger nodes), and the second had short branches that read as a `{` brace at small sizes (trunk moved left, longer branches, bigger arrowheads, start node joined to the line).
- Checked by screenshot at 1× and 2×: arrows and both screens are clear at 20 px.
- Audit: 41 Simple Icons, 3 Devicon, 5 glyphs, 9 monograms left.
- Lint, typecheck and build pass.
- Need from you: nothing.

## 2026-12-11 · Step 1.6: Glyph: Wireframing
- `src/lib/glyphs.ts`: `wireframing`, a rounded browser window with three window dots cut out of the title bar, holding a tall image block and three text lines (the last one shorter). In `sodium` (#FFB347), 0.5 KB.
- Colour plan for the remaining product glyphs (User Flows, BRD, Traceability, Unit Economics): `sodium` too, so the Product & Design skills read as one family. Tech-concept glyphs (SQL, RAG) use `fog`.
- Checked by screenshot at 1× and 2×: the window dots, block and lines stay distinct at 20 px.
- Audit: 41 Simple Icons, 3 Devicon, 4 glyphs, 10 monograms left.
- Lint, typecheck and build pass.
- Need from you: nothing.

## 2026-12-11 · Step 1.5: Glyph: RAG
- `src/lib/glyphs.ts`: `rag`, two stacked documents (the front one has a folded corner and three text lines cut out of it), with an arrow rising from them into a four-point spark: documents retrieved into generation. In `fog` (#7FA7C9), 0.3 KB.
- After the first render the arrow and spark looked thin at 20 px next to the documents, so I made the shaft bolder and the arrowhead and spark larger.
- Checked by screenshot at 1× and 2× on the styleguide's "Glyphs" panel.
- Audit: 41 Simple Icons, 3 Devicon, 3 glyphs, 11 monograms left.
- Lint, typecheck and build pass.
- Need from you: nothing.

## 2026-12-11 · Step 1.4: Glyph: Recharts
- `src/lib/glyphs.ts`: `recharts`, four bars with a line series and dot markers floating above them, in `sodium` (#FFB347). Not the Recharts logo. One path of separate shapes (bars, line segments, dots), 0.4 KB. The line is kept at least 2 units clear of the bars so they don't merge at small sizes.
- Checked by screenshot at 1× and 2× on the styleguide's "Glyphs" panel: bars and line stay separate at 20 px.
- Audit: 41 Simple Icons, 3 Devicon, 2 glyphs, 12 monograms left.
- Lint, typecheck and build pass.
- Need from you: nothing (shape or colour can change any time).

## 2026-12-11 · Step 1.3: Glyph: SQL
- `src/lib/glyphs.ts`: `sql`, an original database cylinder (top cap + two bands) with a query chevron `>` to its right, in `fog` (#7FA7C9). One path (4 separate shapes, no overlaps), about 200 bytes.
- Styleguide: new "Glyphs (original)" panel showing each glyph at 20/32/48 px between Python, PostgreSQL and Docker logos, to compare weight.
- Checked by screenshot at 1× and 2×: the bands and chevron stay distinct at 20 px. I made the chevron a little bolder after the first render so it matches the cylinder's weight.
- Audit: 41 Simple Icons, 3 Devicon, 1 glyph, 13 monograms left.
- Lint, typecheck and build pass.
- Need from you: tell me if you'd like a different colour or shape (it can be changed any time).

## 2026-12-11 · Step 1.2: Devicon fallback logos
- `public/icons/devicon/`: `amazonwebservices.svg` (1.7 KB), `linkedin.svg` (0.5 KB), `oauth.svg` (3.2 KB), each with a one-line MIT credit comment. Registered in `src/lib/icons.ts`. Checked: no scripts or links inside.
- Recoloured for the dark theme: AWS's dark lettering and the all-black OAuth badge now use `text` (#E8EAED). LinkedIn's blue box is unchanged.
- Minified with SVGO 4 via `npx` (you approved it; not added to `package.json`). OAuth was 10.6 KB: at 1 decimal place it was still 5.3 KB, and whole-number coordinates (2.8 KB) made the ring wobble. So I doubled its canvas to 256 units before rounding: 3.1 KB, and it looks the same as the original at 200 px.
- Audit: 41 Simple Icons, 3 Devicon, 14 monograms left (glyph steps 1.3–1.10, 1.12, 1.13a–e).
- Lint, typecheck and build pass.
- Need from you: nothing.

## 2026-12-11 · Step 1.1: TechIcon resolver and icon audit
- `src/lib/icons.ts`: slug → Simple Icons (41 named imports, so only those ship) → Devicon file → original glyph → monogram. Brand colours under 3:1 contrast on our lightest card colour (Next.js, Notion, pandas, NumPy, PostHog, Razorpay, Redux, GitHub, Express, Django, JWT) render in the text colour instead of disappearing. Also `usedIcons()`: every slug in skills, experience, projects and profiles.
- `src/components/ui/TechIcon.tsx`: inline SVG with `aria-label`; `<img>` for Devicons; a bordered two-letter monogram as the last resort. `name` is optional (stacks only have slugs) and falls back to the logo title.
- `src/lib/glyphs.ts` (empty until 1.3) and `src/lib/color.ts` (WCAG contrast, moved out of the styleguide so both share it).
- `scripts/audit-icons.ts`: table of slug → source → where used. Result: **58 slugs: 41 Simple Icons, 17 monograms.** Exits 1 until the monograms are gone (by 1.13).
- Plan changes from the audit:
  - 1.2 Devicon list is now AWS, LinkedIn, **OAuth** (Devicon has it, so glyph 1.11 is skipped). Devicon has no Excel.
  - New 1.13a–e: original glyphs for Excel, OpenAI, Pinecone, LlamaIndex, Microsoft Clarity (all removed from or never in Simple Icons). LangGraph turned out to be in Simple Icons.
  - 1.2 must recolour dark Devicon fills (OAuth is black, AWS has dark lettering).
- Styleguide: new "Icons" grid of all 58 (monograms tagged in red). Checked by screenshot; no horizontal scroll at 360 px.
- Lint, typecheck and build pass. The site bundle is unchanged (nothing on the page uses icons yet).
- Need from you: nothing.

## 2026-12-11 · Step 0.5: Base layout
- `index.html`: `viewport-fit=cover` (notches), dark `color-scheme` and `theme-color`, and `%SITE_TITLE%` / `%SITE_DESCRIPTION%`, filled at dev and build time by a small `site-meta` plugin in `vite.config.ts` from `ui.meta.title` and `profile.oneLiner` (HTML-escaped).
- New DRAFT in data: `ui.meta.title` = "Rupam Mahato | Full Stack & AI Engineer, Aspiring PM" (all 4 roles would be too long for a search result).
- `App.tsx`: skip link (first Tab stop) → `<main id="main">`; full-height hero (`min-h-svh`) with the single `<h1>` (your name); 7 sections via the new `SectionShell` (kicker + `<h2>`), in PLAN.md §3 order from `ui.sections`. `px-safe` utility keeps content clear of phone notches.
- Verified: 8 `<section>`s, 1 `<h1>`, 7 `<h2>`, skip link first; screenshots at 360×740 (name wraps cleanly), 390×844 and 768×1024.
- Known until step 2.11: opening a `/#section` link directly doesn't jump there yet (content renders after the browser tries). Prerendering fixes it; added to 2.11's done-when.
- Lint, typecheck and build pass.
- Need from you: approve or edit `ui.meta.title`.

## 2026-12-11 · Plan update: phones and tablets (D15)
- You asked whether phones and tablets were considered. They partly were (DOM-first sections, hero video on phones, fluid type, touch flip, mobile Lighthouse target), but there were gaps. Added to BUILD_PLAN.md:
  - **Device classes** (new section after the palette): phone → fast DOM version + hero video, no 3D downloaded; tablet → 3D at medium quality with tap instead of hover; laptop/desktop → everything. Detected at runtime and re-checked on rotation (step 3.1).
  - **Responsive rules** for every UI step: mobile-first, no horizontal scroll from 320 px, `svh` heights, notch safe areas, 44 px touch targets, nothing hover-only, phone-sized images. A **RESPONSIVE check** list of 7 viewport sizes, plus testing on your real phone with `npm run dev -- --host`.
  - **New steps:** 2.10a section navigation (sticky header, menu on phones/tablets); 11.10 real-device pass. Steps changed: 0.5 (viewport/safe areas), 1.30–1.32 (800 px screenshot variants), 2.7 (scrollable tabs on phones), 3.1, 3.11, 12.1, 12.2.
- Need from you: nothing now; your phone (and a tablet if you have one) for step 11.10.

## 2026-12-11 · Step 0.4: Design tokens (noir theme)
- `src/index.css`: Tailwind v4 `@theme` with the Gotham Noir palette (Tailwind's default colours removed, so only our 11 exist), the three font families, fluid `text-display` / `text-title` / `text-kicker`, `section` and `gutter` spacing, `max-w-content`, card/control radius, card/signal shadows, `ease-noir` easings; plain vars for durations (zeroed under reduced motion) and z-layers; base styles (dark colour-scheme, underlined fog links, Signal-yellow focus ring and selection).
- Fonts self-hosted in `public/fonts/` with their OFL licences: Montserrat 37.9 KB, Inter 48.4 KB (both preloaded), JetBrains Mono 40.4 KB (not preloaded; budget raised 40 → 45 KB).
- Dev-only styleguide: `npm run dev`, then http://localhost:5173/styleguide.html. It shows swatches, live WCAG contrast per background (no FAIL), the type scale, weights, spacing, radius, shadow and motion. Confirmed not in `dist/`; I checked it with a headless Chrome screenshot.
- Known, minor: production CSS also includes the styleguide's utility classes (well under 1 KB gzip) because Tailwind scans the whole project. Revisit in the 11.1 bundle audit.
- Lint, typecheck and build pass.
- Need from you: open the styleguide and tell me if you want any colour or font adjusted.

## 2026-12-11 · Step 0.3: Data file and TODO helper
- `git mv portfolio-data.ts src/data/portfolio.ts` (history kept). Added types `Trophy`, `Profile`, `Counter`.
- New fields: `profile.contactForm: "TODO"` (Formspree endpoint). `profile.resumes.*` set to `"TODO"` (the old PDF paths pointed at files that don't exist; you'll send links).
- New **DRAFT** exports for your approval: `about` (Wayne-mode intro + 4 Batman-mode lines, written only from facts already in the file) and `ui` (skip link, 8 section titles/kickers, placeholder labels). Later steps add their own UI copy, also marked DRAFT.
- `src/lib/todo.ts`: `isTodo()`. Rule: a "TODO" value shows a placeholder; an absent optional field (e.g. Consistent Hashing has no `live`) is just not shown.
- `scripts/list-todos.ts`: lists TODO values and missing local asset files; exits 1 while any remain (launch gate). Currently 14 items (see below). Scripts are now typechecked (`tsconfig.node.json`).
- Typecheck, lint and build pass.
- **Need from you:** approve or edit the DRAFT `about` and `ui` text in `src/data/portfolio.ts` (any time before Phase 2).

## 2026-12-11 · Step 0.2: Folder structure and boilerplate removal
- Created the PLAN.md §6 layout with `.gitkeep` placeholders: `src/{data,store,lib,shaders}`, `src/components/{canvas/{GothamHero,Batmobile,Batcomputer,UtilityBelt,TrophyRoom,shared},sections,ui}`, `api/`, `public/{models,textures,screens,audio,icons,fonts}`.
- Removed the Vite demo: `src/App.css`, `src/assets/*`, `public/icons.svg`, `public/favicon.svg` and its `<link>`, demo markup (App now renders an empty `<main>`), template styles (`src/index.css` is just the Tailwind import). README replaced with a short project readme.
- Known until later steps: the tab title still says "vite-scaffold" (step 0.5 fills it from data), and there's no favicon (step 1.15).
- Lint and build pass; dev server serves a blank page. Bundle is now 68.45 KB gzip (React only).
- Need from you: nothing.

## 2026-12-11 · Step 0.1: Install dependencies
- Runtime: three 0.187.0, @react-three/fiber 9.8.2, @react-three/drei 10.7.9, @react-three/postprocessing 3.2.2, postprocessing 6.39.6, gsap 3.15.1, lenis 1.3.30, zustand 5.1.0, react-icons 5.7.0, simple-icons 16.40.0. Dev: @types/three 0.187.0.
- Peer ranges checked: R3F needs React < 19.4 (we have 19.3.1); postprocessing needs three < 0.188 (we have 0.187). **Don't bump three to 0.188 until postprocessing widens its range.**
- Nothing imports them yet; the build output is byte-identical (same bundle hash). Lint and build pass.
- Need from you: nothing.

## 2026-12-11 · Palette and fonts decided
- Colour scheme "Gotham Noir" (D14) with measured WCAG contrast; fonts Montserrat / Inter / JetBrains Mono (D10). Recorded in BUILD_PLAN.md, ASSETS.md and PLAN.md; applied in step 0.4.

## 2026-12-11 · Switched to Vite, decisions resolved
- Replaced the Next.js scaffold with Vite 8 + React 19.3 + TypeScript 7 + Tailwind v4 (`@tailwindcss/vite`). Lint is oxlint (template default) because `typescript-eslint` doesn't support TS 7 yet (D13). Build and lint pass.
- Added `vercel.json` (`"framework": "vite"`), so this branch builds as Vite on Vercel while `main` keeps its Next.js setting until the merge.
- All decisions D1–D13 resolved with the recommendations; production URL https://rupam-mahato-portfolio.vercel.app/. Plan updated: Vite-specific steps (fonts, styleguide, favicon, OG image, SEO), new step 2.11 "Prerender to static HTML" (audit is now 2.12), stats via Vercel functions in `api/`.
- Commit: `chore: switch scaffold from Next.js to Vite`.
- **Need from you (later, not blocking Phase 0):** Formspree form ID (step 9.2); optional read-only GitHub token (step 8.2).

## 2026-12-11 · Part 2: build plan written
- Added `docs/BUILD_PLAN.md` (108 steps across Phases 0–12; 109 after the Vite switch), `docs/ASSETS.md`, `docs/COMPONENTS.md` and this log.
- **Need from you:** answers to decisions D1–D12 at the top of BUILD_PLAN.md (or "go" to accept the recommendations), then "go".

## 2026-12-11 · Part 1: repo reset
- Tagged old site `v1-old-portfolio` (= `main` @ `7ee2c1a`) and pushed the tag. Created `dark-knight-v2` from `main`.
- Deployment: Vercel Git integration, no config files in the repo. Two Vercel projects deploy `main`: `rupam-mahato-portfolio` and `rupam-portfolio`.
- Deleted all old files (old résumé/project PDFs included, as you asked). `redesign/interactive` stays local-only.
- Scaffolded Next.js 16.5.1 (App Router, TS, Tailwind v4, ESLint, `src/`, npm; previously pnpm). Build and lint pass.
- Commit: `chore: reset repo for dark-knight v2`.

## Open TODOs from the data file
Run `node scripts/list-todos.ts` for the live list. As of step 0.3 (14):
- `profile.email`: contact email
- `profile.contactForm`: Formspree endpoint
- `profile.resumes.tech` / `.product`: résumé links
- `profiles[3]` (LinkedIn): `handle`, `url`
- `projects[*].github` (all 3), `projects[1].live` (Megalith), `projects[2].live` (Membition)
- `projects[*].screenshot`: 3 screenshot files missing from `public/screens/`
