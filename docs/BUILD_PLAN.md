# Build Plan: "The Dark Knight" Portfolio (v2)

Source of truth: [`PLAN.md`](../PLAN.md) (design) and `src/data/portfolio.ts` (content; currently `portfolio-data.ts` at the repo root until step 0.3).
Companion docs: [`ASSETS.md`](ASSETS.md) · [`COMPONENTS.md`](COMPONENTS.md) · [`PROGRESS.md`](PROGRESS.md)

Branch: `dark-knight-v2` (from `main` @ `7ee2c1a`, old site tagged `v1-old-portfolio`). `main` is not touched until Phase 12.
Stack: Next.js 16.5 (App Router, Turbopack, `cacheComponents` on), React 19.3, TypeScript, Tailwind v4, ESLint, npm. Hosting: Vercel (Git integration).

## How to use this plan

- One step at a time. After each step: tick its status here and in ASSETS.md / COMPONENTS.md, add a PROGRESS.md entry, commit as `step X.Y: <name>`, run `npm run lint && npm run build`, then summarize and wait for **"next"**.
- Status legend: `[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked (awaiting user asset or decision).
- Steps marked **awaiting user** can be done out of order as soon as the file arrives (after their dependencies).
- Before writing code that uses a Next.js API, read the matching guide in `node_modules/next/dist/docs/` (this Next version differs from older docs).
- Content comes only from `src/data/portfolio.ts`. A value of `"TODO"` renders a tasteful placeholder (step 0.3 helper) and is listed in PROGRESS.md.
- Every R3F canvas is a client component loaded with `next/dynamic({ ssr: false })` **from inside a client wrapper** (Next 16 rejects `ssr: false` in Server Components). The DOM version of every section stays in the HTML.
- No libraries beyond the Phase 0 list without asking. Dev-only CLIs run through `npx` (not added to `package.json`) unless agreed.

Standard checks, referenced below as **CHECK**: `npm run lint` passes, `npm run build` passes, `npm run dev` serves http://localhost:3000 with no console errors.

## Decisions needed before "go"

These came up while planning: places where PLAN.md is ambiguous or conflicts with Next.js. Each has a recommendation; the steps below assume the recommendation until you say otherwise.

| # | Question | Recommendation | Affects |
|---|---|---|---|
| D1 | PLAN.md §2 says Vite; you asked to keep Next.js. | Next.js (already scaffolded). I'll note it in PLAN.md's Decisions log. | all |
| D2 | Contact form: EmailJS or Formspree? | **Formspree**: a plain HTML `<form>` POST that works without JS and needs no SDK. You provide the form ID. | 9.2 |
| D3 | Live stats: PLAN says a client-side community LeetCode proxy. With Next we can fetch server-side (no CORS, no third-party proxy, cached hourly with `use cache`). | **Server-side fetch** for GitHub, Codeforces and LeetCode, with an "offline" fallback card on failure. | 8.2–8.5 |
| D4 | GitHub's green contribution graph is only in the GraphQL API, which needs a token. | A read-only fine-grained token stored as a Vercel env var (`GITHUB_TOKEN`), never in the repo. Without it: repos, stars and followers only, and no graph. | 8.2 |
| D5 | Experience road: drei `ScrollControls` makes its own scroll container, which fights Lenis + GSAP page scroll. | Drive the Batmobile from **GSAP ScrollTrigger** progress on a pinned section. | 5.2 |
| D6 | Ambient rain/thunder sound: you'd supply royalty-free recordings, or I'd synthesize them in code. | **Procedural Web Audio** (0 KB of files, fully original). Swap in recordings later if you prefer. | 1.22, 1.23, 10.4 |
| D7 | UI copy (section titles, button labels, loader boot lines) and the About "Batman mode" text don't exist in the data file, and components may not hardcode text. | Add `ui` and `about` exports to `portfolio.ts` with my drafts marked `// DRAFT`, for your approval. | 0.3, 2.x |
| D8 | Skill tabs: PLAN §4.5 names 8 categories; the data file has 9 different keys. | Use the **data file keys** (content source of truth). | 2.7, 6.x |
| D9 | Theatre.js cave fly-through (PLAN §4.4, optional) isn't in the dependency list. | Drop it; a GSAP camera tween does the cave entry. | 4.6 |
| D10 | Fonts (all OFL, self-hosted via `next/font`). | Display **Big Shoulders Display**, body **IBM Plex Sans**, mono **IBM Plex Mono** (Batcomputer/dossier text). | 0.4 |
| D11 | Which custom domain, and which of the two Vercel projects (`rupam-mahato-portfolio`, `rupam-portfolio`) serves it? | Needed for `metadataBase`, canonical URL, OG tags and the launch check. | 11.8, 12.x |
| D12 | How 3D sections share WebGL: one global canvas (drei `View`) or one canvas per section? | **One canvas per section, mounted only while in view**, so at most 2 contexts are live and each scene keeps its own post-FX. | 3.1 onward |

---

## Phase 0: Setup

### Step 0.1: Install dependencies
- Status: [ ] todo
- Goal: Add the approved runtime libraries at versions compatible with React 19.3 / Next 16.5.
- Builds: `package.json`, `package-lock.json`. Runtime: `three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, `postprocessing`, `gsap`, `lenis`, `zustand`, `react-icons`, `simple-icons`. Dev: `@types/three`.
- Assets needed: none
- Depends on: none
- Done when: all packages install with no peer-dependency errors; installed versions are listed in PROGRESS.md; nothing imports them yet, so the bundle is unchanged.
- How to verify: `npm ls three @react-three/fiber @react-three/drei @react-three/postprocessing gsap lenis zustand react-icons simple-icons` shows no `UNMET`/`invalid`; CHECK.

### Step 0.2: Folder structure and boilerplate removal
- Status: [ ] todo
- Goal: Create the PLAN.md §6 layout (adapted to App Router) and remove create-next-app demo content.
- Builds: `src/{data,store,lib,shaders}/`, `src/components/{canvas/{GothamHero,Batmobile,Batcomputer,UtilityBelt,TrophyRoom,shared},sections,ui}/`, `public/{models,textures,screens,audio,icons}/` (`.gitkeep` in empty ones); delete `public/{file,globe,next,vercel,window}.svg`, demo markup in `src/app/page.tsx`, default `README.md` content (replaced with a 10-line project readme).
- Assets needed: none
- Depends on: 0.1
- Done when: the tree matches the list above; the home page renders an empty `<main>`; no demo assets remain.
- How to verify: `git ls-files src public` and a quick look at http://localhost:3000 (blank page, no Next logo); CHECK.

### Step 0.3: Data file and TODO helper
- Status: [ ] todo
- Goal: Move the content into `src/data/portfolio.ts` with history preserved, and add the placeholder logic for `TODO` values.
- Builds: `git mv portfolio-data.ts src/data/portfolio.ts`; explicit types for `trophies`, `profiles`, `counters`; `ui` and `about` exports drafted per D7; `src/lib/todo.ts` (`isTodo(value)`); `scripts/list-todos.ts` (prints every `TODO` path in the data).
- Assets needed: none
- Depends on: 0.2
- Done when: the data typechecks; `isTodo` treats `"TODO"`, `"TODO@example.com"` and missing optional links as TODO; the script lists all current TODOs (email, LinkedIn, 3 screenshots, project links); drafts are marked `// DRAFT`.
- How to verify: `node scripts/list-todos.ts` prints the TODO list; `npx tsc --noEmit`; CHECK.

### Step 0.4: Design tokens (noir theme)
- Status: [ ] todo
- Goal: Define colors, type, spacing, radii, shadows, motion and z-layers once, as Tailwind v4 `@theme` tokens.
- Builds: `src/app/globals.css` (`@theme` block); fonts via `next/font/google` in `src/app/fonts.ts` (D10); `src/app/styleguide/page.tsx` (dev-only token/asset gallery; `notFound()` in production, `noindex`).
- Assets needed: fonts Big Shoulders Display, IBM Plex Sans, IBM Plex Mono (Google Fonts, OFL; self-hosted at build by `next/font`)
- Depends on: 0.2
- Done when: palette tokens exist (night `#07080a`, asphalt, steel greys, sodium window amber, Signal yellow, evidence-string red, fog blue-grey) and every text/background pair used passes WCAG AA (contrast ratios listed on the styleguide); a type scale, spacing scale and motion durations/easings exist; the styleguide renders all of them.
- How to verify: open http://localhost:3000/styleguide; check swatches, contrast labels and the three font samples; `npm run build && npm start`, then `/styleguide` returns 404; CHECK.

### Step 0.5: Base layout
- Status: [ ] todo
- Goal: The site shell: root layout, metadata from data, skip link, and empty landmark sections in PLAN.md §3 order.
- Builds: `src/app/layout.tsx` (fonts, `lang`, base metadata from `profile`, dark `color-scheme`, skip link), `src/app/page.tsx` (sections `#hero #about #experience #projects #skills #trophies #rogues #contact` rendering headings from `ui`), `src/components/sections/SectionShell.tsx`.
- Assets needed: fonts (0.4)
- Depends on: 0.3, 0.4
- Done when: the page shows 8 titled, empty sections on the noir background; Tab reaches the skip link first; `<title>` and description come from the data file.
- How to verify: http://localhost:3000, press Tab once (skip link appears), then view source (one `<h1>`, 8 `<section>`s with ids); CHECK.

---

## Phase 1: Asset pipeline

Every asset gets its own step. Procedural 3D scene assets (city, windows, fog, clouds, rain, beam) are built in Phase 3. Character, vehicle and villain art is **never created or downloaded by me**: each gets a labeled placeholder here and an "awaiting user" ingestion step.

### Step 1.1: TechIcon resolver and icon audit
- Status: [ ] todo
- Goal: One component that turns any skill/stack slug into a logo, plus a script that reports which slugs resolve where.
- Builds: `src/lib/icons.ts` (slug → Simple Icons `si*` export → local Devicon SVG → custom glyph → monogram fallback), `src/components/ui/TechIcon.tsx` (inline SVG, brand color, `aria-label`/`title` = skill name), `scripts/audit-icons.ts`, icon grid on `/styleguide`.
- Assets needed: `simple-icons` package (CC0)
- Depends on: 0.3, 0.4
- Done when: the audit lists every slug used in `skills`, `experience[].stack`, `projects[].stack` and `profiles` with its source; any slug that resolves only to a monogram gets a new glyph step (1.13+) added to this plan before moving on.
- How to verify: `node scripts/audit-icons.ts` (table: slug → source); `/styleguide` icon grid; CHECK.

### Step 1.2: Devicon fallback logos
- Status: [ ] todo
- Goal: Add brand logos that Simple Icons removed (expected: AWS, Microsoft Excel, LinkedIn; final list from 1.1).
- Builds: `public/icons/devicon/<slug>.svg` (SVGO-minified, MIT license header kept), registered in `src/lib/icons.ts`.
- Assets needed: Devicon SVGs (MIT, github.com/devicons/devicon), copied individually, not the whole package
- Depends on: 1.1
- Done when: the audit shows these slugs as `devicon`; each file is ≤ 4 KB; the license is noted in ASSETS.md.
- How to verify: `node scripts/audit-icons.ts`; `/styleguide` icon grid shows real logos; CHECK.

The custom glyphs (1.3 to 1.12) share one spec: 24×24 viewBox, single filled path in the Simple Icons style, optical weight matched to neighbouring brand icons, one assigned noir-palette color, stored as `{ title, path, hex }` in `src/lib/glyphs.ts` so `TechIcon` treats them like Simple Icons. Each glyph is done when it reads clearly at 20 px and 48 px next to brand icons on `/styleguide`, and the audit shows it as `glyph`. To verify each one: `/styleguide`, "Glyphs" row at 20/32/48 px; CHECK.

### Step 1.3: Glyph: SQL
- Status: [ ] todo
- Goal: Original glyph for SQL (database cylinder with a query bracket).
- Builds: `sql` entry in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: meets the glyph spec above.
- How to verify: as the glyph spec above.

### Step 1.4: Glyph: Recharts
- Status: [ ] todo
- Goal: Original glyph for Recharts (bar and line chart motif; not the Recharts logo).
- Builds: `recharts` entry in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: meets the glyph spec above.
- How to verify: as the glyph spec above.

### Step 1.5: Glyph: RAG
- Status: [ ] todo
- Goal: Original glyph for RAG (document stack plus retrieval arrow into a spark).
- Builds: `rag` entry in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: meets the glyph spec above.
- How to verify: as the glyph spec above.

### Step 1.6: Glyph: Wireframing
- Status: [ ] todo
- Goal: Original glyph for Wireframing (browser frame with placeholder blocks).
- Builds: `wireframing` entry in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: meets the glyph spec above.
- How to verify: as the glyph spec above.

### Step 1.7: Glyph: User Flows
- Status: [ ] todo
- Goal: Original glyph for User Flows (three nodes joined by a branching arrow).
- Builds: `userflows` entry in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: meets the glyph spec above.
- How to verify: as the glyph spec above.

### Step 1.8: Glyph: BRD Authoring
- Status: [ ] todo
- Goal: Original glyph for BRD authoring (document with a section list and a pen nib).
- Builds: `brd` entry in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: meets the glyph spec above.
- How to verify: as the glyph spec above.

### Step 1.9: Glyph: Requirements Traceability
- Status: [ ] todo
- Goal: Original glyph for traceability (two columns of rows linked by connector lines).
- Builds: `traceability` entry in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: meets the glyph spec above.
- How to verify: as the glyph spec above.

### Step 1.10: Glyph: Unit-Economics Modeling
- Status: [ ] todo
- Goal: Original glyph for unit economics (coin with a rising margin line).
- Builds: `uniteconomics` entry in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: meets the glyph spec above.
- How to verify: as the glyph spec above.

### Step 1.11: Glyph: OAuth 2.0
- Status: [ ] todo
- Goal: Original glyph for OAuth 2.0 (key passing through a token ring). Skipped if 1.1 finds a usable brand icon.
- Builds: `oauth` entry in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: meets the glyph spec above, or it is marked skipped with the reason.
- How to verify: as the glyph spec above.

### Step 1.12: Glyph: bcrypt
- Status: [ ] todo
- Goal: Original glyph for bcrypt (padlock with a hash `#` on the body).
- Builds: `bcrypt` entry in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: meets the glyph spec above.
- How to verify: as the glyph spec above.

> Steps 1.13+ are reserved for glyphs for any brand slugs the 1.1 audit can't resolve (candidates: `openai`, `pinecone`, `llamaindex`, `langgraph`, `microsoftclarity`, `recharts`). They are inserted after 1.1 runs, one step per glyph, same spec. The steps below keep their numbers regardless (1.14 onward are fixed IDs; any extra glyph steps use 1.13a, 1.13b, …).

### Step 1.13: Glyph placeholder slot
- Status: [ ] todo
- Goal: Hold the place for audit-driven glyphs (see note above); closed as "none needed" if the audit is clean.
- Builds: zero or more entries in `src/lib/glyphs.ts` (as 1.13a…)
- Assets needed: none (original)
- Depends on: 1.1
- Done when: the audit reports zero `monogram` fallbacks.
- How to verify: `node scripts/audit-icons.ts` shows no `monogram` rows; CHECK.

### Step 1.14: Original Bat-Signal emblem
- Status: [ ] todo
- Goal: Design an original bat silhouette (not the DC logo) used by the signal, favicon, loader and cursor.
- Builds: `src/lib/emblem.ts` (SVG path + viewBox), `public/emblem.svg`, emblem panel on `/styleguide` (inside a yellow ellipse, as a gobo, and at 16 px).
- Assets needed: none (original). Must not trace or approximate any official bat logo.
- Depends on: 0.4
- Done when: the silhouette reads as a bat at 16 px and at full screen; it is a single path ≤ 2 KB; you approve the shape.
- How to verify: `/styleguide` emblem panel; your sign-off noted in PROGRESS.md; CHECK.

### Step 1.15: Favicon and app icons
- Status: [ ] todo
- Goal: Replace the default favicon with icons built from the emblem.
- Builds: `src/app/icon.svg`, `src/app/apple-icon.tsx` (generated with `next/og`); delete `src/app/favicon.ico`.
- Assets needed: emblem (1.14)
- Depends on: 1.14
- Done when: the browser tab shows the emblem; `/apple-icon` renders a 180×180 PNG; no `favicon.ico` 404 appears.
- How to verify: look at the tab icon at http://localhost:3000, then open http://localhost:3000/apple-icon; CHECK.

### Step 1.16: Bat cursor
- Status: [ ] todo
- Goal: A small original bat cursor (used in 10.5).
- Builds: `public/cursor/bat.svg` (32×32, defined hotspot), plus a cursor preview area on `/styleguide`.
- Assets needed: emblem (1.14)
- Depends on: 1.14
- Done when: the cursor is crisp on 1× and 2× screens, ≤ 1.5 KB, and visible on both dark and light (Signal-yellow) backgrounds.
- How to verify: hover the `/styleguide` cursor preview area; CHECK.

### Step 1.17: Signal gobo texture (procedural)
- Status: [ ] todo
- Goal: The projection mask for the Bat-Signal spotlight, generated at runtime from the emblem path.
- Builds: `src/lib/textures/gobo.ts` (`OffscreenCanvas`/`canvas` → `THREE.CanvasTexture`, 512²), preview on `/styleguide`.
- Assets needed: emblem (1.14)
- Depends on: 1.14, 0.1
- Done when: the texture shows a white ellipse with a black bat cut-out and a soft edge; it is generated once and cached; no file is shipped.
- How to verify: `/styleguide` gobo preview; CHECK.

### Step 1.18: Cloud sprite texture (procedural)
- Status: [ ] todo
- Goal: Our own soft cloud puff so drei `<Clouds>` never loads its default texture from a CDN.
- Builds: `src/lib/textures/cloud.ts` (noise-based radial puff, 256²), preview on `/styleguide`.
- Assets needed: none (original)
- Depends on: 0.1
- Done when: the puff has no hard edges and tiles convincingly when layered (preview shows 20 overlapping sprites); there are no network requests to `githack`/`drei-assets`.
- How to verify: `/styleguide` cloud preview; DevTools Network panel filtered for "cloud" is empty; CHECK.

### Step 1.19: Project screen placeholder texture (procedural)
- Status: [ ] todo
- Goal: A "NO SIGNAL / CLASSIFIED" screen used until real project screenshots arrive.
- Builds: `src/lib/textures/screenPlaceholder.ts` (canvas texture showing the project title from data, 1600×1000 aspect), plus a DOM equivalent `src/components/ui/ScreenPlaceholder.tsx` for Phase 2.
- Assets needed: none (original)
- Depends on: 0.3, 0.4
- Done when: each of the 3 projects gets a distinct placeholder with its title (from data); the DOM version and the texture look alike.
- How to verify: `/styleguide` screen placeholders; CHECK.

### Step 1.20: Figure placeholder (primitive)
- Status: [ ] todo
- Goal: A clearly labeled stand-in for the caped figure on the ledge until you supply a licensed GLB.
- Builds: `src/components/canvas/GothamHero/FigurePlaceholder.tsx` (extruded cowl/cape silhouette from primitives, flat dark material, `userData.placeholder = true`, small "PLACEHOLDER" tag visible in dev only).
- Assets needed: none (primitive); real model awaiting user (1.24)
- Depends on: 0.1
- Done when: it reads as a crouched caped silhouette at hero distance; it is ≤ 500 triangles; it is listed in ASSETS.md as "placeholder → awaiting user asset".
- How to verify: `/styleguide` 3D preview slot (small canvas); CHECK.

### Step 1.21: Batmobile placeholder (primitive)
- Status: [ ] todo
- Goal: A labeled low-poly stand-in vehicle for the Experience road.
- Builds: `src/components/canvas/Batmobile/BatmobilePlaceholder.tsx` (wedge body, 4 wheels, emissive tail-lights, `userData.placeholder = true`).
- Assets needed: none (primitive); real model awaiting user (1.25)
- Depends on: 0.1
- Done when: it is recognisably a vehicle with a clear front and back; it is ≤ 800 triangles; the wheels are separate meshes (so they can spin).
- How to verify: `/styleguide` 3D preview slot; CHECK.

### Step 1.22: Ambient rain sound (procedural)
- Status: [ ] todo
- Goal: A rain loop synthesized with Web Audio (D6), so no audio files ship.
- Builds: `src/lib/audio/rain.ts` (filtered noise layers + random droplet ticks, `start()`/`stop()` with fade, created only after a user gesture).
- Assets needed: none (procedural)
- Depends on: 0.1
- Done when: it plays seamlessly with no audible loop point and no clipping; it fades in/out over about 600 ms; no `AudioContext` is created before a click.
- How to verify: `/styleguide` "Play rain" button; DevTools console shows no autoplay warnings; CHECK.

### Step 1.23: Thunder sound (procedural)
- Status: [ ] todo
- Goal: A thunder crack-and-rumble one-shot, randomized each time, to sync with lightning.
- Builds: `src/lib/audio/thunder.ts` (`play(distance)`: noise burst plus low-passed rumble, randomized delay and length).
- Assets needed: none (procedural)
- Depends on: 1.22
- Done when: 5 consecutive plays sound different; peak level is under the rain bed + 6 dB; there is no clipping.
- How to verify: `/styleguide` "Thunder" button; CHECK.

### Step 1.24: Ingest figure model (awaiting user)
- Status: [!] blocked: awaiting user asset
- Goal: Replace the figure placeholder with your licensed GLB.
- Builds: `public/models/figure.glb` (via `npx @gltf-transform/cli optimize --compress meshopt --texture-compress webp`), `src/components/canvas/GothamHero/Figure.tsx` (from `npx gltfjsx --types`), license line in ASSETS.md.
- Assets needed: figure GLB from you (CC-BY or Sketchfab Free Standard; no game rips), plus its attribution text
- Depends on: 1.20, 3.9
- Done when: file ≤ 1.5 MB; the model sits on the ledge at the same scale as the placeholder; the cape wobble shader (3.9) applies to its cape mesh; attribution appears in the footer credits.
- How to verify: hero on desktop; `ls -l public/models/figure.glb`; CHECK.

### Step 1.25: Ingest Batmobile model (awaiting user)
- Status: [!] blocked: awaiting user asset
- Goal: Replace the Batmobile placeholder with your licensed GLB.
- Builds: `public/models/batmobile.glb` (gltf-transform as 1.24), `src/components/canvas/Batmobile/Batmobile.tsx` (gltfjsx), license line in ASSETS.md.
- Assets needed: vehicle GLB from you (license as above), plus attribution
- Depends on: 1.21, 5.2
- Done when: file ≤ 2 MB; it follows the road curve with correct heading; the wheels spin if they are separate nodes; attribution is credited.
- How to verify: Experience section on desktop; CHECK.

### Step 1.26: Ingest Joker poster (awaiting user)
- Status: [!] blocked: awaiting user asset
- Goal: Use your licensed or original Joker art on the GitHub wanted poster.
- Builds: `public/posters/joker.webp` (800×1100, quality ~80), `poster` field wired in data.
- Assets needed: Joker art from you
- Depends on: 2.9
- Done when: ≤ 150 KB; the placeholder for this villain is gone; alt text comes from data.
- How to verify: Rogues Gallery, GitHub card; CHECK.

### Step 1.27: Ingest Riddler poster (awaiting user)
- Status: [!] blocked: awaiting user asset
- Goal: Riddler art on the LeetCode wanted poster.
- Builds: `public/posters/riddler.webp`, data `poster` field.
- Assets needed: Riddler art from you
- Depends on: 2.9
- Done when: ≤ 150 KB; placeholder replaced; alt text from data.
- How to verify: Rogues Gallery, LeetCode card; CHECK.

### Step 1.28: Ingest Two-Face poster (awaiting user)
- Status: [!] blocked: awaiting user asset
- Goal: Two-Face art on the Codeforces wanted poster.
- Builds: `public/posters/two-face.webp`, data `poster` field.
- Assets needed: Two-Face art from you
- Depends on: 2.9
- Done when: ≤ 150 KB; placeholder replaced; alt text from data.
- How to verify: Rogues Gallery, Codeforces card; CHECK.

### Step 1.29: Ingest Penguin poster (awaiting user)
- Status: [!] blocked: awaiting user asset
- Goal: Penguin art on the LinkedIn wanted poster.
- Builds: `public/posters/penguin.webp`, data `poster` field.
- Assets needed: Penguin art from you
- Depends on: 2.9
- Done when: ≤ 150 KB; placeholder replaced; alt text from data.
- How to verify: Rogues Gallery, LinkedIn card; CHECK.

### Step 1.30: Ingest screenshot: Consistent Hashing LB (awaiting user)
- Status: [!] blocked: awaiting user asset
- Goal: Real screenshot on the Batcomputer screen and project card.
- Builds: `public/screens/consistent-hashing-lb.webp` (1600×1000, ≤ 250 KB), data `screenshot` confirmed.
- Assets needed: screenshot from you (1600×1000 ideal)
- Depends on: 2.6
- Done when: the DOM card uses `next/image`; the 3D screen (once 4.3 is done) shows it; the placeholder is used only for projects still missing a screenshot.
- How to verify: Projects section, DOM and 3D; CHECK.

### Step 1.31: Ingest screenshot: Megalith Website (awaiting user)
- Status: [!] blocked: awaiting user asset
- Goal: As 1.30, for Megalith.
- Builds: `public/screens/megalith-website.webp`
- Assets needed: screenshot from you
- Depends on: 2.6
- Done when: as 1.30.
- How to verify: as 1.30.

### Step 1.32: Ingest screenshot: Membition Chatbot (awaiting user)
- Status: [!] blocked: awaiting user asset
- Goal: As 1.30, for Membition.
- Builds: `public/screens/membition-chatbot.webp`
- Assets needed: screenshot from you
- Depends on: 2.6
- Done when: as 1.30.
- How to verify: as 1.30.

### Step 1.33: Wire résumé links (awaiting user)
- Status: [!] blocked: awaiting user asset
- Goal: Point the Tech and Product résumé buttons at the links you provide.
- Builds: `profile.resumes` in `src/data/portfolio.ts` (URLs instead of local PDF paths).
- Assets needed: 2 résumé URLs from you
- Depends on: 9.3
- Done when: both buttons open the right document in a new tab; with TODO values they render as disabled "Available on request".
- How to verify: Footer résumé buttons; CHECK.

---

## Phase 2: Content-first DOM version

Plain, responsive HTML/CSS from the data file, with no WebGL. This is also the permanent mobile, reduced-motion and no-WebGL fallback, and what search engines index.

### Step 2.1: Shared DOM primitives
- Status: [ ] todo
- Goal: The small building blocks every section reuses.
- Builds: `src/components/ui/{TechList,StatBlock,Placeholder,ExternalLink}.tsx` (`Placeholder` renders TODO values as a redacted "CLASSIFIED" bar with screen-reader text "not yet available"; `ExternalLink` disables itself for TODO URLs).
- Assets needed: TechIcon (1.1)
- Depends on: 0.5, 1.1
- Done when: each primitive is shown on `/styleguide` with real data, including a TODO example; they are keyboard and screen-reader sane.
- How to verify: `/styleguide` primitives panel; Tab through the links; CHECK.

### Step 2.2: Hero (DOM)
- Status: [ ] todo
- Goal: Name, cycling roles, one-liner, location and scroll cue on a static noir backdrop. This is the no-WebGL hero.
- Builds: `src/components/sections/Hero.tsx`
- Assets needed: emblem (1.14) for the CSS backdrop glow
- Depends on: 2.1, 1.14
- Done when: everything comes from `profile`; roles cycle with a CSS fade (static list under reduced motion); it fits a 360×640 screen without overflow; there is exactly one `<h1>`.
- How to verify: http://localhost:3000 at widths 360/768/1280; toggle "Emulate prefers-reduced-motion" in DevTools Rendering; CHECK.

### Step 2.3: About: The Wayne File (DOM)
- Status: [ ] todo
- Goal: Dossier card with an accessible Bruce Wayne ⇄ Batman toggle and stat counters.
- Builds: `src/components/sections/WayneFile.tsx`, `src/components/ui/StatCounter.tsx` (count-up on first view; final value immediately under reduced motion)
- Assets needed: none
- Depends on: 2.1
- Done when: Wayne mode shows education, location and coursework; Batman mode shows the `about` copy (D7), alias and handles; the toggle is a real `button` with `aria-pressed`; counters come from `counters`.
- How to verify: About section: click and keyboard-toggle the modes; check the counters animate once; CHECK.

### Step 2.4: Case File card (DOM)
- Status: [ ] todo
- Goal: The reusable experience card: company, role, dates, objective, 3 impact bullets, tech logos, headline stat.
- Builds: `src/components/sections/CaseFileCard.tsx` (variant `founding` = "Wayne Enterprises R&D" styling; optional `productAngle` disclosure)
- Assets needed: none
- Depends on: 2.1
- Done when: all 4 experience entries render correctly from data; the Zyke card is visibly distinct; the product angle expands with a `<details>` element.
- How to verify: Experience section; CHECK.

### Step 2.5: Evidence board layout (DOM)
- Status: [ ] todo
- Goal: Pinned case-file cards joined by red string: the mobile and fallback experience view (Option B).
- Builds: `src/components/sections/CaseFiles.tsx` (CSS grid board; SVG string lines computed from card positions, redrawn on resize; stacked timeline under 768 px)
- Assets needed: none
- Depends on: 2.4
- Done when: the strings connect the pins in chronological order at every width; reading order equals DOM order (newest first); nothing overlaps at 360 px.
- How to verify: Experience section at 360/768/1280/1920; CHECK.

### Step 2.6: Projects (DOM)
- Status: [ ] todo
- Goal: Project cards: screenshot (or placeholder), tagline, bullets, stats, tech logos, Live ↗ / GitHub ↗.
- Builds: `src/components/sections/Projects.tsx`, `src/components/sections/ProjectCard.tsx`
- Assets needed: screen placeholders (1.19); screenshots awaiting user (1.30–1.32)
- Depends on: 2.1, 1.19
- Done when: the 3 projects render from data; TODO links appear as disabled "Classified"; images have width/height (no layout shift).
- How to verify: Projects section; Lighthouse CLS for the section is ~0; CHECK.

### Step 2.7: Skills (DOM)
- Status: [ ] todo
- Goal: Category tabs (data keys, D8) with logo grids; names shown on hover and focus only.
- Builds: `src/components/sections/Skills.tsx` (WAI-ARIA tablist with arrow-key navigation; tooltip via CSS `:hover`/`:focus-visible`; `aria-label` on each logo)
- Assets needed: all icons and glyphs (1.1–1.13)
- Depends on: 2.1, 1.13
- Done when: all 9 categories and every skill render as logos with no visible text labels; arrow keys switch tabs; a screen reader announces skill names.
- How to verify: Skills section: mouse over logos, then Tab and arrow keys through the tabs; CHECK.

### Step 2.8: Trophy Room (DOM)
- Status: [ ] todo
- Goal: Achievement cards with role, period, story, bullets and stats.
- Builds: `src/components/sections/TrophyRoom.tsx`, `TrophyCard.tsx`
- Assets needed: none
- Depends on: 2.1
- Done when: the 4 trophies render; empty `bullets`/`stats`/`period` values collapse cleanly (no empty boxes).
- How to verify: Trophy section; CHECK.

### Step 2.9: Rogues Gallery (DOM)
- Status: [ ] todo
- Goal: Wanted-poster cards that flip (hover, focus or tap) to the platform logo, handle and link.
- Builds: `src/components/sections/RoguesGallery.tsx`, `src/components/ui/WantedPoster.tsx` (placeholder poster: "WANTED" type, villain name from data, original "?" silhouette; CSS 3D flip with `backface-visibility`), stats slot showing "—" until Phase 8
- Assets needed: poster placeholders (this step); real posters awaiting user (1.26–1.29)
- Depends on: 2.1
- Done when: 4 cards render from `profiles`; flip works with mouse, keyboard (Enter/Space) and touch; under reduced motion the flip becomes a crossfade; the LinkedIn TODO renders as a placeholder.
- How to verify: Rogues section at desktop and mobile emulation; CHECK.

### Step 2.10: Footer: Light the Signal (DOM)
- Status: [ ] todo
- Goal: Email, profile icons, résumé buttons, and the contact form markup (not yet submitting).
- Builds: `src/components/sections/Footer.tsx`, `src/components/ui/ContactForm.tsx` (labelled fields, native validation, disabled submit until 9.2)
- Assets needed: icons (1.1)
- Depends on: 2.1
- Done when: TODO email and résumés show placeholders; form fields have labels and autocomplete; the "Light the Signal" button is present (animation comes in 9.1).
- How to verify: Footer; Tab through every control; CHECK.

### Step 2.11: DOM version audit
- Status: [ ] todo
- Goal: Confirm the full site works as plain HTML before any 3D lands.
- Builds: fixes only
- Assets needed: none
- Depends on: 2.2–2.10
- Done when: there is no horizontal scroll at 360 px; all sections are readable with JS disabled (except the tab and flip interactions, which degrade to showing everything); keyboard-only navigation reaches everything; Lighthouse accessibility ≥ 95.
- How to verify: DevTools at 360/768/1280/1920; Settings → Disable JavaScript and reload; `npx lighthouse http://localhost:3000 --only-categories=accessibility --view` (after `npm run build && npm start`).

---

## Phase 3: Hero 3D scene

### Step 3.1: 3D foundation
- Status: [ ] todo
- Goal: The shared plumbing: capability detection, UI store, and a lazily mounted canvas behind the DOM hero.
- Builds: `src/store/useUI.ts` (Zustand: `quality: 'high'|'medium'|'low'`, `reducedMotion`, `webgl`, `sound`, `section`), `src/lib/capability.ts` (WebGL2 check, `prefers-reduced-motion`, coarse pointer / narrow screen), `src/components/canvas/shared/LazyCanvas.tsx` (client wrapper: `next/dynamic` with `ssr:false`, mounts only while in view via IntersectionObserver, unmounts off-screen), `src/components/canvas/GothamHero/HeroCanvas.tsx` (empty scene, night background).
- Assets needed: none
- Depends on: 2.2, 0.1
- Done when: desktop shows a dark canvas behind the hero text; mobile, reduced-motion and no-WebGL show only the DOM hero; three.js is **not** in the initial JS chunk.
- How to verify: DevTools Network: the three chunk loads after first paint; emulate mobile and confirm no `<canvas>`; CHECK.

### Step 3.2: City skyline
- Status: [ ] todo
- Goal: A procedural skyline: one `InstancedMesh` of a few thousand boxes in depth layers.
- Builds: `src/components/canvas/GothamHero/City.tsx` (seeded RNG layout, height falloff toward the horizon, instance count per quality tier)
- Assets needed: none (procedural)
- Depends on: 3.1
- Done when: the skyline reads as a dense city from the rooftop camera; it costs 1 draw call; the layout is identical on every load (seeded).
- How to verify: hero on desktop; `?debug` shows drei `<Stats>` (draw calls); CHECK.

### Step 3.3: Window shader
- Status: [ ] todo
- Goal: Randomly lit, occasionally flickering windows on every building, all in one shader.
- Builds: `src/shaders/windows.ts` (window grid from UVs and instance id, sodium/cool-white mix, slow flicker), applied to `City`
- Assets needed: none (procedural)
- Depends on: 3.2
- Done when: roughly 30% of windows are lit, a few flicker, windows get sparser with distance, and there is no visible tiling pattern.
- How to verify: hero on desktop, watch for 30 s; CHECK.

### Step 3.4: Fog and clouds
- Status: [ ] todo
- Goal: Exponential fog and a slow, low cloud deck for the signal to hit.
- Builds: scene `FogExp2` tuned per palette, `src/components/canvas/GothamHero/CloudDeck.tsx` (drei `<Clouds>` with our sprite from 1.18), sky gradient backdrop
- Assets needed: cloud sprite (1.18)
- Depends on: 3.2, 1.18
- Done when: the distant city fades into fog; clouds drift slowly; no CDN cloud texture is requested.
- How to verify: hero on desktop; Network panel has no external texture requests; CHECK.

### Step 3.5: Rain
- Status: [ ] todo
- Goal: Instanced rain streaks with wind slant, moving entirely on the GPU.
- Builds: `src/components/canvas/GothamHero/Rain.tsx`, `src/shaders/rain.ts` (vertex-shader fall and wrap; count per quality tier)
- Assets needed: none (procedural)
- Depends on: 3.1
- Done when: rain reads in front of and behind the city; it costs 1 draw call; there is no per-frame JS loop over drops.
- How to verify: hero on desktop; `?debug` stats; CHECK.

### Step 3.6: Bat-Signal and beam
- Status: [ ] todo
- Goal: A rooftop signal lamp with a soft volumetric beam that projects the emblem onto the clouds.
- Builds: `src/components/canvas/GothamHero/BatSignal.tsx` (drei volumetric `<SpotLight>` + `useDepthBuffer()`, `map` = gobo texture from 1.17, lamp housing from primitives)
- Assets needed: gobo (1.17)
- Depends on: 3.4, 1.17
- Done when: the beam is visible through the fog and the bat shape is readable on the cloud deck; the beam softens where it meets geometry.
- How to verify: hero on desktop; CHECK.

### Step 3.7: Distant searchlights
- Status: [ ] todo
- Goal: Two or three slow-sweeping searchlight beams far off in the city (PLAN §4.1).
- Builds: `src/components/canvas/GothamHero/Searchlights.tsx` (cheap additive cone meshes, no shadow-casting lights)
- Assets needed: none (procedural)
- Depends on: 3.4
- Done when: the beams sweep out of sync and stay subtle (they never upstage the Bat-Signal); they cost ≤ 3 draw calls.
- How to verify: hero on desktop; CHECK.

### Step 3.8: Selective bloom and post-FX
- Status: [ ] todo
- Goal: Glow only on windows, signal and beam, plus vignette and film grain.
- Builds: `src/components/canvas/GothamHero/PostFX.tsx` (`@react-three/postprocessing` `EffectComposer`, `Selection`/`Select` bloom, `Vignette`, `Noise`); disabled on the `low` tier
- Assets needed: none
- Depends on: 3.3, 3.6
- Done when: non-selected meshes don't bloom; the grain is subtle; toggling the quality tier to `low` removes the composer.
- How to verify: hero on desktop; `?quality=low` query override; CHECK.

### Step 3.9: Rooftop, ledge and figure placeholder
- Status: [ ] todo
- Goal: The foreground rooftop and ledge with the placeholder figure, plus the cape wind shader ready for the real model.
- Builds: `src/components/canvas/GothamHero/Rooftop.tsx` (procedural parapet, water tower, vents), `src/shaders/cape.ts` (vertex wind wobble, applied to the placeholder cape), placement of `FigurePlaceholder`
- Assets needed: figure placeholder (1.20); real figure awaiting user (1.24)
- Depends on: 3.2, 1.20
- Done when: the figure is silhouetted against the signal glow; the cape moves subtly; the composition leaves room for the text overlay on the left.
- How to verify: hero on desktop; CHECK.

### Step 3.10: Lightning
- Status: [ ] todo
- Goal: Random lightning flashes that light the clouds and city, with a hook for thunder.
- Builds: `src/components/canvas/GothamHero/Lightning.tsx` (random interval 8–20 s, ambient/hemisphere intensity spike, cloud emissive flash; emits a `lightning` event for 10.4)
- Assets needed: none
- Depends on: 3.4
- Done when: flashes feel natural (double-flicker) and never repeat faster than 8 s; they are disabled under reduced motion; they stay within the WCAG 2.3.1 flash limit (≤ 3 per second).
- How to verify: hero on desktop, wait about 30 s; CHECK.

### Step 3.11: Camera: idle drift and mouse parallax
- Status: [ ] todo
- Goal: Slow idle drift plus damped mouse parallax.
- Builds: `src/components/canvas/GothamHero/CameraRig.tsx`
- Assets needed: none
- Depends on: 3.9
- Done when: motion is smooth and damped with no jitter, and is off under reduced motion; the figure and signal stay framed at every aspect ratio from 4:3 to 21:9.
- How to verify: hero on desktop, move the mouse and resize the window; CHECK.

### Step 3.12: Hero text overlay
- Status: [ ] todo
- Goal: The DOM hero becomes the overlay: SplitText name reveal, typewriter roles, one-liner and scroll cue.
- Builds: `src/components/sections/Hero.tsx` (enhanced; GSAP SplitText + typewriter loaded client-side; the static DOM from 2.2 stays the SSR output)
- Assets needed: none
- Depends on: 3.1, 2.2
- Done when: the text is readable over every part of the scene (contrast scrim if needed); the animation plays once; screen readers get the plain name and roles (no per-letter spans read aloud); reduced motion shows the static version.
- How to verify: hero on desktop and with reduced motion; VoiceOver/NVDA reads the name once; CHECK.

---

## Phase 4: Projects (Batcomputer)

### Step 4.1: Batcave scene
- Status: [ ] todo
- Goal: The cave around the Batcomputer: dark rock, hanging stalactites, cold rim light, fog.
- Builds: `src/components/canvas/Batcomputer/BatcomputerCanvas.tsx` (via `LazyCanvas`), `CaveBackdrop.tsx` (procedural rock planes, instanced stalactites)
- Assets needed: none (procedural)
- Depends on: 3.1, 2.6
- Done when: the scene mounts only when Projects scrolls into view; the hero canvas has unmounted by then; the cave reads as deep and dark without hiding the monitors.
- How to verify: scroll to Projects; DevTools → Performance → Memory or `?debug` shows one active canvas; CHECK.

### Step 4.2: Monitor wall
- Status: [ ] todo
- Goal: A curved bank of monitors, one main screen per project from data plus decorative side screens.
- Builds: `src/components/canvas/Batcomputer/MonitorWall.tsx`, `Monitor.tsx`
- Assets needed: screen placeholders (1.19)
- Depends on: 4.1, 1.19
- Done when: the number of project screens equals `projects.length` (adding a project adds a screen with no code change); bezels are lit by the screens' glow.
- How to verify: Projects section on desktop; CHECK.

### Step 4.3: CRT and scanline shader
- Status: [ ] todo
- Goal: The screens show screenshots (or placeholders) through a subtle CRT effect.
- Builds: `src/shaders/crt.ts` (scanlines, slight barrel distortion, vignette, flicker), screen textures via `useTexture` with placeholder fallback
- Assets needed: screenshots awaiting user (1.30–1.32), placeholders (1.19)
- Depends on: 4.2
- Done when: text on the screenshots stays legible; the effect intensifies on hover and calms when focused; there is no flicker under reduced motion.
- How to verify: Projects section on desktop; CHECK.

### Step 4.4: Screen selection and camera fly-in
- Status: [ ] todo
- Goal: Hover highlights a screen; click or Enter flies the camera in; Esc or Back returns.
- Builds: `src/components/canvas/Batcomputer/BatcomputerControls.tsx` (drei `CameraControls`, user input locked, animated `setLookAt`); a visually hidden DOM button per project that mirrors the screens for keyboard and screen-reader users
- Assets needed: none
- Depends on: 4.3
- Done when: mouse and keyboard both select every project; focus is visible; Esc always returns to the overview.
- How to verify: Projects section: mouse, Tab plus Enter, then Esc; CHECK.

### Step 4.5: Project detail panel
- Status: [ ] todo
- Goal: A side panel with the selected project's details and Live/GitHub links.
- Builds: `src/components/sections/ProjectPanel.tsx` (reuses `ProjectCard` content blocks, focus moves into the panel on open)
- Assets needed: none
- Depends on: 4.4, 2.6
- Done when: the panel content comes from data; focus is managed (in on open, back to the screen on close); TODO links are disabled.
- How to verify: open each project; keyboard-only round trip; CHECK.

### Step 4.6: Cave entry and scroll integration
- Status: [ ] todo
- Goal: Entering the section plays a short GSAP camera move into the cave (D9); the DOM cards stay as the fallback.
- Builds: `src/components/sections/Projects.tsx` (switches between 3D and DOM by capability), entry tween in `BatcomputerCanvas.tsx`
- Assets needed: none
- Depends on: 4.5
- Done when: the entry plays once per visit; scrolling past doesn't trap the user; mobile and reduced motion get the DOM cards from 2.6.
- How to verify: scroll through Projects on desktop and in mobile emulation; CHECK.

---

## Phase 5: Experience (Case Files and Batmobile road)

### Step 5.1: Road and night street
- Status: [ ] todo
- Goal: A curving night road through a dim street, built in code.
- Builds: `src/components/canvas/Batmobile/RoadCanvas.tsx`, `Road.tsx` (CatmullRom curve, extruded ribbon, lane-line shader `src/shaders/road.ts`), instanced street lamps, a low-count reuse of `City`
- Assets needed: none (procedural)
- Depends on: 3.2, 2.5
- Done when: the road reads clearly at night; lamps pool light (fake, no real lights per lamp); there are ≤ 10 draw calls.
- How to verify: Experience section on desktop; `?debug` stats; CHECK.

### Step 5.2: Scroll-driven Batmobile
- Status: [ ] todo
- Goal: The Batmobile placeholder drives along the road as you scroll (D5).
- Builds: pinned section with GSAP ScrollTrigger, progress mapped to a curve position and heading in `RoadCanvas.tsx`; chase camera
- Assets needed: Batmobile placeholder (1.21); real model awaiting user (1.25)
- Depends on: 5.1, 1.21
- Done when: scrolling forward and back moves the car smoothly both ways; the pin releases cleanly at the end; there is no scroll-jacking (scroll speed is native).
- How to verify: Experience section, scroll down and up; CHECK.

### Step 5.3: Checkpoints and case-file pop-ups
- Status: [ ] todo
- Goal: Each experience entry is a checkpoint on the road; reaching it pops its Case File.
- Builds: checkpoint markers on the curve (count = `experience.length`), DOM overlay reusing `CaseFileCard` (2.4) with a GSAP pop-in
- Assets needed: none
- Depends on: 5.2, 2.4
- Done when: each card shows at its checkpoint and hides after it; all cards stay in the DOM for screen readers; adding an experience entry adds a checkpoint with no code change.
- How to verify: scroll through Experience; check the DOM in Elements; CHECK.

### Step 5.4: Zyke "Wayne Enterprises R&D" checkpoint
- Status: [ ] todo
- Goal: The founding-engineer entry gets its own checkpoint treatment (special gate or lighting, R&D card style).
- Builds: variant handling for `type: "founding"` in `RoadCanvas.tsx` and `CaseFileCard`
- Assets needed: none
- Depends on: 5.3
- Done when: Zyke's checkpoint is visually distinct in 3D and on the card; it is driven by `type`, not by id.
- How to verify: scroll to the Zyke checkpoint; CHECK.

### Step 5.5: Experience fallback switch
- Status: [ ] todo
- Goal: Desktop with WebGL gets the road; everyone else gets the evidence board.
- Builds: capability switch in `src/components/sections/CaseFiles.tsx`
- Assets needed: none
- Depends on: 5.4, 2.5
- Done when: mobile emulation, reduced motion and WebGL disabled each show the evidence board with no road chunk downloaded.
- How to verify: those three modes, plus Network panel; CHECK.

---

## Phase 6: Skills (Utility Belt)

### Step 6.1: Belt geometry
- Status: [ ] todo
- Goal: A procedural utility belt: curved band, original emblem buckle, one pouch per skill category.
- Builds: `src/components/canvas/UtilityBelt/BeltCanvas.tsx`, `Belt.tsx`, `Pouch.tsx` (count = number of `skills` keys)
- Assets needed: emblem (1.14)
- Depends on: 3.1, 2.7, 1.14
- Done when: 9 pouches sit evenly on the belt; it reads as a belt from a 3/4 view; it is lit in the noir palette.
- How to verify: Skills section on desktop; CHECK.

### Step 6.2: Pouch interaction synced with tabs
- Status: [ ] todo
- Goal: Hovering, focusing or clicking a pouch opens it; the DOM tabs (2.7) and the pouches drive the same state.
- Builds: `activeCategory` in `useUI`, lid animation in `Pouch.tsx`, tabs wired in `Skills.tsx`
- Assets needed: none
- Depends on: 6.1
- Done when: clicking a pouch selects its tab and vice versa; arrow keys on the tabs open pouches; only one pouch is open at a time.
- How to verify: Skills section: mouse and keyboard; CHECK.

### Step 6.3: Pop-out logos and charge meters
- Status: [ ] todo
- Goal: The open pouch fans out its tech logos as flat colored 3D chips with a "charge" meter.
- Builds: `src/components/canvas/UtilityBelt/LogoChip.tsx` (SVG path → `ShapeGeometry` via three's `SVGLoader`, brand color, cached per slug), charge meter animation; names via DOM tooltip, never as 3D text
- Assets needed: icons and glyphs (1.1–1.13)
- Depends on: 6.2
- Done when: every skill in the category appears as a logo; hover or focus shows its name tooltip; geometry is created once per slug.
- How to verify: open each pouch; CHECK.

### Step 6.4: Skills fallback and accessibility pass
- Status: [ ] todo
- Goal: Make sure the belt never hides information.
- Builds: capability switch in `Skills.tsx`; `aria-live` announcement of the open category
- Assets needed: none
- Depends on: 6.3
- Done when: mobile, reduced motion and no-WebGL get the 2.7 grid; a screen reader hears the category and skill names; no belt chunk loads on mobile.
- How to verify: those modes plus a screen reader; CHECK.

---

## Phase 7: Trophy Room

### Step 7.1: Display cases
- Status: [ ] todo
- Goal: A dim gallery with one glass display case per trophy, built in code with cheap fake glass.
- Builds: `src/components/canvas/TrophyRoom/TrophyCanvas.tsx`, `DisplayCase.tsx` (fresnel-edged transparent material, not costly transmission; plinth; dormant spotlight)
- Assets needed: none (procedural)
- Depends on: 3.1, 2.8
- Done when: the number of cases equals `trophies.length`; the glass reads as glass; it holds 60 fps on a mid-range laptop.
- How to verify: Trophy section on desktop; `?debug` stats; CHECK.

### Step 7.2: Trophy objects
- Status: [ ] todo
- Goal: An original abstract trophy inside each case (cup, shield, medal, star), built from primitives.
- Builds: `src/components/canvas/TrophyRoom/Trophy.tsx` (shape chosen from a `kind` field added to `trophies` in data, so there is no id-based hardcoding)
- Assets needed: none (procedural)
- Depends on: 7.1
- Done when: each case holds a distinct trophy; materials catch the case light.
- How to verify: Trophy section; CHECK.

### Step 7.3: Light-up and story panel
- Status: [ ] todo
- Goal: Hovering or focusing a case lights it and shows the story and numbers.
- Builds: spotlight fade in `DisplayCase.tsx`; DOM panel reusing `TrophyCard` (2.8); hidden DOM buttons mirror the cases for keyboard use; capability fallback to the 2.8 grid
- Assets needed: none
- Depends on: 7.2
- Done when: mouse and keyboard reach all 4 trophies; the panel content comes from data; mobile and reduced motion get the DOM grid.
- How to verify: Trophy section: mouse, keyboard, mobile emulation; CHECK.

---

## Phase 8: About (Wayne File) and Rogues Gallery with live stats

### Step 8.1: Wayne File motion polish
- Status: [ ] todo
- Goal: The dossier gets its character: a "CLASSIFIED" stamp, typewriter text on mode toggle, counters triggered by scroll.
- Builds: `src/components/sections/WayneFile.tsx` (GSAP), `StatCounter.tsx`
- Assets needed: none
- Depends on: 2.3
- Done when: the toggle animates in under 600 ms; reduced motion swaps instantly; all text stays selectable and readable by screen readers.
- How to verify: About section, with and without reduced motion; CHECK.

### Step 8.2: GitHub stats (server)
- Status: [ ] todo
- Goal: Live GitHub numbers and the contribution graph, fetched server-side and cached (D3, D4).
- Builds: `src/lib/stats/github.ts` (`'use cache'` + `cacheLife('hours')`; GraphQL contribution calendar when `GITHUB_TOKEN` is set, REST repos/stars/followers otherwise; typed result or `null`)
- Assets needed: `GITHUB_TOKEN` env var from you (optional, read-only fine-grained token, local `.env.local` + Vercel)
- Depends on: 2.9
- Done when: it returns data with and without the token; a network failure returns `null` (never throws into the page); there are no client-side calls to GitHub.
- How to verify: `npm run dev`, then check a temporary dev log or `/styleguide` stats panel; disconnect the network and confirm the fallback; CHECK.

### Step 8.3: Codeforces stats (server)
- Status: [ ] todo
- Goal: Rating, max rating, rank and rating history (Two-Face's "swings") from the official API.
- Builds: `src/lib/stats/codeforces.ts` (`user.info` + `user.rating`, cached hourly)
- Assets needed: none
- Depends on: 2.9
- Done when: handle `DarkKnight05` (from data) returns the current rating and a history array; failure returns `null`.
- How to verify: `/styleguide` stats panel; CHECK.

### Step 8.4: LeetCode stats (server)
- Status: [ ] todo
- Goal: Solved counts by difficulty and contest rating, fetched server-side from LeetCode's GraphQL endpoint (D3).
- Builds: `src/lib/stats/leetcode.ts` (cached hourly; tolerant of schema changes, returning `null` on any surprise)
- Assets needed: none
- Depends on: 2.9
- Done when: handle `DarkKnight_05` returns easy/medium/hard solved counts; failure returns `null`.
- How to verify: `/styleguide` stats panel; CHECK.

### Step 8.5: Rogues cards wired to live stats
- Status: [ ] todo
- Goal: The back of each poster shows live stats: a contribution mini-graph (Joker), solved puzzles (Riddler), a rating sparkline (Two-Face), and a profile link only (Penguin, LinkedIn has no public API).
- Builds: `src/components/sections/RoguesGallery.tsx` (server component streaming stats in `<Suspense>` with skeleton backs), `src/components/ui/{ContributionGraph,Sparkline}.tsx` (inline SVG, no chart library)
- Assets needed: none
- Depends on: 8.2, 8.3, 8.4
- Done when: the static shell prerenders and stats stream in; a failed source shows a "Signal lost" back with just the link; stats refresh at most hourly.
- How to verify: `npm run build && npm start`, then the Rogues section; block `api.github.com` in DevTools to test the fallback; CHECK.

### Step 8.6: Poster tilt and flip polish
- Status: [ ] todo
- Goal: Pointer-tracking tilt and a smoother 3D flip on desktop.
- Builds: `src/components/ui/WantedPoster.tsx` (CSS transforms driven by pointer position; no WebGL)
- Assets needed: posters awaiting user (1.26–1.29)
- Depends on: 8.5
- Done when: the tilt is ≤ 10°, eases back on leave, and is off for coarse pointers and reduced motion.
- How to verify: Rogues section on desktop and mobile emulation; CHECK.

---

## Phase 9: Footer: Light the Signal and contact form

### Step 9.1: Light the Signal animation
- Status: [ ] todo
- Goal: The button fires a mini Bat-Signal beam into the footer sky, then reveals the contact form.
- Builds: `src/components/sections/Footer.tsx` (SVG beam + emblem, CSS/GSAP, no WebGL)
- Assets needed: emblem (1.14)
- Depends on: 2.10, 1.14
- Done when: the animation is ≤ 1.2 s; focus moves to the first form field; reduced motion reveals the form instantly; the form is still reachable with JS off.
- How to verify: Footer: click and keyboard; JS disabled; CHECK.

### Step 9.2: Contact form submission
- Status: [ ] todo
- Goal: Working submission through Formspree (D2) with good states.
- Builds: `src/components/ui/ContactForm.tsx` (native POST to Formspree as the no-JS path; `fetch` enhancement with sending/success/error states, honeypot field, `aria-live` status), `NEXT_PUBLIC_FORMSPREE_ID` env var
- Assets needed: Formspree form ID from you
- Depends on: 9.1
- Done when: a test message arrives in your inbox; invalid input is blocked with clear messages; the error state offers the email address as a fallback.
- How to verify: send a test message from `npm run dev`; submit empty and invalid fields; CHECK.

### Step 9.3: Footer links and credits
- Status: [ ] todo
- Goal: Email, profile icons, résumé buttons, and an asset credits line for licensed models and art.
- Builds: `src/components/sections/Footer.tsx`, credits list generated from a `credits` array in data
- Assets needed: résumé links awaiting user (1.33)
- Depends on: 9.2
- Done when: all links come from data; TODOs render as placeholders; credits appear only when the data lists them.
- How to verify: Footer; CHECK.

---

## Phase 10: Global polish

### Step 10.1: Loader: Batcomputer boot sequence
- Status: [ ] todo
- Goal: A short boot-sequence overlay while the hero 3D chunk loads.
- Builds: `src/components/ui/Loader.tsx` (boot lines from `ui` data, tied to the actual load progress via drei `useProgress`)
- Assets needed: emblem (1.14)
- Depends on: 3.12
- Done when: it never blocks content for more than 2.5 s; it is skipped on repeat visits in the same session and under reduced motion; DOM content is in the HTML underneath (LCP is not the loader).
- How to verify: hard reload with DevTools "Fast 4G" throttling; reload again (skipped); CHECK.

### Step 10.2: Lenis smooth scroll
- Status: [ ] todo
- Goal: Smooth scrolling that stays in sync with GSAP ScrollTrigger and anchor links.
- Builds: `src/components/ui/SmoothScroll.tsx` (Lenis driven by `gsap.ticker`, `ScrollTrigger.update` on scroll, anchor handling, off for reduced motion and touch)
- Assets needed: none
- Depends on: 5.2
- Done when: the road (5.2), pinned sections and the skip link all still work; keyboard scrolling (Space/PgDn) works; there is no double-scroll on touch.
- How to verify: scroll the whole page with mouse wheel, keyboard and trackpad; CHECK.

### Step 10.3: Section transitions
- Status: [ ] todo
- Goal: Consistent enter transitions between sections (fog wipe / fade-up) using the motion tokens.
- Builds: `src/lib/motion.ts` (one shared ScrollTrigger reveal helper), applied in each section
- Assets needed: none
- Depends on: 10.2
- Done when: every section reveals once with the same easing family; nothing starts hidden if JS fails (progressive enhancement); reduced motion shows everything immediately.
- How to verify: scroll the page; JS disabled; reduced motion; CHECK.

### Step 10.4: Sound toggle
- Status: [ ] todo
- Goal: An off-by-default toggle for rain ambience and thunder synced to lightning.
- Builds: `src/components/ui/SoundToggle.tsx` (store `sound`, persisted in `localStorage`, `aria-pressed`), wiring of 1.22/1.23 to the `lightning` event (3.10)
- Assets needed: rain (1.22), thunder (1.23)
- Depends on: 3.10, 1.23
- Done when: there is no audio until clicked; thunder follows a flash by a short random delay; audio pauses when the tab is hidden.
- How to verify: toggle on, wait for lightning, switch tabs; CHECK.

### Step 10.5: Bat cursor
- Status: [ ] todo
- Goal: The custom bat cursor on fine-pointer devices.
- Builds: CSS `cursor: url(/cursor/bat.svg) x y, auto` in `globals.css`, scoped to `(pointer: fine)`; interactive elements keep `pointer`
- Assets needed: cursor (1.16)
- Depends on: 1.16
- Done when: the bat cursor shows on desktop; links and buttons still show a pointer; touch devices are unaffected. CSS only, no JS cursor follower.
- How to verify: desktop hover; mobile emulation; CHECK.

### Step 10.6: Konami easter egg
- Status: [ ] todo
- Goal: Typing ↑↑↓↓←→←→BA triggers a hidden moment (a bat swarm across the screen and a signal flicker).
- Builds: `src/components/ui/KonamiEgg.tsx` (key-sequence listener, lazy-loaded effect, copy from `ui` data)
- Assets needed: emblem (1.14)
- Depends on: 3.12
- Done when: the sequence triggers it once per press-through; it doesn't interfere with typing in the form; reduced motion gets a static toast instead.
- How to verify: type the sequence on the page and inside the form (no trigger there); CHECK.

---

## Phase 11: Performance and accessibility

### Step 11.1: Bundle audit
- Status: [ ] todo
- Goal: Measure and trim JS: initial route JS and each 3D chunk.
- Builds: fixes only (import narrowing, e.g. per-icon `simple-icons` imports and per-component drei imports)
- Assets needed: none
- Depends on: Phase 10
- Done when: initial JS (without 3D) ≤ 150 KB gzip; each 3D section chunk ≤ 350 KB gzip including three; budgets recorded in PROGRESS.md. Uses Next's built-in analyzer if 16.5 ships one; otherwise I ask before adding `@next/bundle-analyzer`.
- How to verify: `npm run build` route table plus the analyzer report.

### Step 11.2: Model and texture compression pass
- Status: [ ] todo
- Goal: Compress every shipped model and texture to budget.
- Builds: re-run gltf-transform on supplied GLBs (meshopt + WebP textures, or KTX2 where it measurably wins); screenshots/posters checked against budgets
- Assets needed: whatever user assets have arrived
- Depends on: 11.1
- Done when: every row in ASSETS.md is within its size budget, or the overrun is justified in PROGRESS.md.
- How to verify: `ls -l public/models public/screens public/posters`; ASSETS.md budgets.

### Step 11.3: Adaptive quality
- Status: [ ] todo
- Goal: drei `PerformanceMonitor` + `AdaptiveDpr` on every canvas, driving the quality tiers.
- Builds: `src/components/canvas/shared/LazyCanvas.tsx` (monitor → `useUI.quality`), tier rules (rain/instance counts, bloom on/off, DPR cap)
- Assets needed: none
- Depends on: 11.1
- Done when: with 6× CPU throttling the tier drops within about 3 s and fps recovers; there is no tier ping-pong (flip-flop limit).
- How to verify: DevTools Performance with CPU 6× slowdown; `?debug` shows the tier; CHECK.

### Step 11.4: Lazy loading and context audit
- Status: [ ] todo
- Goal: Confirm only on-screen scenes exist and nothing loads early.
- Builds: fixes only
- Assets needed: none
- Depends on: 11.3
- Done when: at most 2 WebGL contexts are alive at any scroll position; each 3D chunk downloads only near its section; there are no "too many WebGL contexts" warnings after scrolling top-to-bottom three times.
- How to verify: scroll the page with DevTools console and Network open; CHECK.

### Step 11.5: Mobile hero video fallback
- Status: [ ] todo
- Goal: Mobile and reduced-motion visitors see a short pre-rendered loop of the real hero scene (PLAN §5).
- Builds: an 8 s seamless loop captured from our own scene (dev-only capture page using `canvas.captureStream` + `MediaRecorder`), encoded to `public/video/hero-loop.webm` + `.mp4`, plus poster `hero-poster.webp`; `<video muted playsinline loop>` in `Hero.tsx` (paused under reduced motion, poster only)
- Assets needed: hero loop video and poster (made by us from the procedural scene)
- Depends on: 3.12
- Done when: video ≤ 2.5 MB; it doesn't load on desktop; the poster shows instantly; no autoplay under reduced motion.
- How to verify: mobile emulation plus Network panel; reduced motion; CHECK.

### Step 11.6: Reduced-motion audit
- Status: [ ] todo
- Goal: Every animation respects `prefers-reduced-motion`.
- Builds: fixes only
- Assets needed: none
- Depends on: 11.5
- Done when: with reduced motion on there is no parallax, auto-animation, lightning, flip spin or smooth scroll, and all content is still reachable.
- How to verify: DevTools Rendering → emulate reduced motion, then scroll the full page.

### Step 11.7: Accessibility audit
- Status: [ ] todo
- Goal: Keyboard, screen reader, contrast and focus checks across the finished site.
- Builds: fixes only
- Assets needed: none
- Depends on: 11.6
- Done when: Lighthouse accessibility ≥ 95; every interactive 3D element has a DOM equivalent; focus order is logical; there are no `aria` errors.
- How to verify: `npx lighthouse <url> --only-categories=accessibility`; full keyboard pass; NVDA (Windows) quick pass.

### Step 11.8: SEO and social tags
- Status: [ ] todo
- Goal: Search and link previews that show the real site.
- Builds: `metadata` (title template, description, canonical, `metadataBase` from D11), `src/app/opengraph-image.tsx` (`next/og`, emblem + name), `src/app/sitemap.ts`, `src/app/robots.ts`, JSON-LD `Person` (from data)
- Assets needed: OG image (generated in code)
- Depends on: 11.7
- Done when: `/opengraph-image`, `/sitemap.xml` and `/robots.txt` render; JSON-LD validates; `/styleguide` is excluded and 404s in production.
- How to verify: open those URLs on `npm start`; paste the JSON-LD into validator.schema.org.

### Step 11.9: Lighthouse pass
- Status: [ ] todo
- Goal: Hit the targets on a production build.
- Builds: fixes only
- Assets needed: none
- Depends on: 11.8
- Done when: desktop Performance ≥ 80 (PLAN §5), Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95; mobile Performance ≥ 70; scores recorded in PROGRESS.md.
- How to verify: `npm run build && npm start`, then `npx lighthouse http://localhost:3000 --preset=desktop --view` and the mobile default.

---

## Phase 12: Launch

### Step 12.1: TODO sweep
- Status: [ ] todo
- Goal: Every TODO in the data is filled or consciously left as a placeholder.
- Builds: `src/data/portfolio.ts` updates from your inputs; PLAN.md Decisions and Open items updated
- Assets needed: everything still marked "awaiting user" in ASSETS.md
- Depends on: 11.9
- Done when: `node scripts/list-todos.ts` prints nothing, or only items you approve shipping as placeholders.
- How to verify: run the script; read through the site.

### Step 12.2: Preview deployment
- Status: [ ] todo
- Goal: Push `dark-knight-v2` so Vercel builds a preview.
- Builds: `git push -u origin dark-knight-v2`; env vars (`NEXT_PUBLIC_FORMSPREE_ID`, `GITHUB_TOKEN`) added to the Vercel project(s) for Preview and Production by you
- Assets needed: none
- Depends on: 12.1
- Done when: the preview build succeeds on the Vercel project that serves your domain; the preview URL loads; live stats and the form work there.
- How to verify: the Vercel dashboard deployment for `dark-knight-v2`; open the preview URL on desktop and phone.

### Step 12.3: Your review
- Status: [ ] todo
- Goal: You review the preview; feedback becomes fix steps 12.3a, 12.3b, …
- Builds: fixes as listed
- Assets needed: none
- Depends on: 12.2
- Done when: you approve the preview for launch.
- How to verify: your sign-off in PROGRESS.md.

### Step 12.4: Merge to main
- Status: [ ] todo
- Goal: Ship it: merge `dark-knight-v2` into `main` (method chosen with you then: a GitHub PR or a local merge and push).
- Builds: merge commit on `main`
- Assets needed: none
- Depends on: 12.3
- Done when: `main` equals the approved preview commit; the Vercel production build succeeds.
- How to verify: the Vercel production deployment is green; `git log origin/main -1`.

### Step 12.5: Verify the custom domain
- Status: [ ] todo
- Goal: Confirm the live domain serves v2 correctly, with a rollback ready.
- Builds: none (checks only). Rollback is Vercel "Instant Rollback" to the previous production deployment, or redeploying tag `v1-old-portfolio`.
- Assets needed: none
- Depends on: 12.4
- Done when: the custom domain loads v2 over HTTPS; OG preview renders in a link unfurl; the form delivers; stats load; Lighthouse on the live URL matches 11.9.
- How to verify: open the domain in a private window; send a test message; check an OG debugger; run `npx lighthouse https://<domain> --preset=desktop`.
