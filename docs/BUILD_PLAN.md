# Build Plan: "The Dark Knight" Portfolio (v2)

Source of truth: [`PLAN.md`](../PLAN.md) (design) and `src/data/portfolio.ts` (content; currently `portfolio-data.ts` at the repo root until step 0.3).
Companion docs: [`ASSETS.md`](ASSETS.md) · [`COMPONENTS.md`](COMPONENTS.md) · [`PROGRESS.md`](PROGRESS.md)

Branch: `dark-knight-v2` (from `main` @ `7ee2c1a`, old site tagged `v1-old-portfolio`). `main` is not touched until Phase 12.
Stack: Vite 8, React 19.3, TypeScript 7, Tailwind v4 (`@tailwindcss/vite`), oxlint, npm. Hosting: Vercel (Git integration; `vercel.json` pins the framework preset to Vite). Production URL: https://rupam-mahato-portfolio.vercel.app/

## How to use this plan

- One step at a time. After each step: tick its status here and in ASSETS.md / COMPONENTS.md, add a PROGRESS.md entry, commit as `step X.Y: <name>`, run `npm run lint && npm run build`, then summarize and wait for **"next"**.
- Status legend: `[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked (awaiting user asset or decision).
- Steps marked **awaiting user** can be done out of order as soon as the file arrives (after their dependencies).
- Content comes only from `src/data/portfolio.ts`. A value of `"TODO"` renders a tasteful placeholder (step 0.3 helper) and is listed in PROGRESS.md.
- Every R3F canvas is its own `React.lazy` chunk inside `<Suspense>`, so three.js never sits in the initial bundle. The first render is always the DOM version (it must match the prerendered HTML from 2.11); capability checks run in an effect and only then swap in 3D. The DOM content of every section stays in the HTML.
- No libraries beyond the Phase 0 list without asking. Dev-only CLIs run through `npx` (not added to `package.json`) unless agreed.

Standard checks, referenced below as **CHECK**: `npm run lint` passes, `npm run build` passes (typecheck + Vite build + SSR build + prerender), `npm run dev` serves http://localhost:5173 with no console errors. Production checks use `npm run build && npm run preview` (http://localhost:4173).

## Decisions (resolved 2026-12-11)

| # | Question | Decision | Affects |
|---|---|---|---|
| D1 | Framework: Next.js or Vite (PLAN.md §2)? | **Vite**. One scroll-driven page where the 3D is the experience; the only server needs are small Vercel functions. Content is prerendered into `index.html` at build (2.11) so it works without JS. | all |
| D2 | Contact form: EmailJS or Formspree? | **Formspree**: a plain HTML `<form>` POST that works without JS and needs no SDK. You provide the form ID. | 9.2 |
| D3 | Live stats: client-side community proxy, or our own? | **Vercel serverless functions** in `api/` fetch GitHub, Codeforces and LeetCode, cached at the CDN for an hour (`Cache-Control: s-maxage=3600, stale-while-revalidate`). No third-party proxy. "Offline" fallback card on failure. | 8.2–8.5 |
| D4 | GitHub contribution graph needs a token (GraphQL). | Read-only fine-grained token as a Vercel env var `GITHUB_TOKEN` (no `VITE_` prefix, so it never reaches the browser). Without it: repos, stars and followers only, and no graph. | 8.2 |
| D5 | Experience road: drei `ScrollControls` fights Lenis + GSAP page scroll. | **GSAP ScrollTrigger** progress on a pinned section drives the Batmobile. | 5.2 |
| D6 | Ambient rain/thunder sound. | **Procedural Web Audio** (0 KB of files, fully original). | 1.22, 1.23, 10.4 |
| D7 | UI copy and the About "Batman mode" text aren't in the data file. | Add `ui` and `about` exports to `portfolio.ts` with drafts marked `// DRAFT`, for your approval. | 0.3, 2.x |
| D8 | Skill tabs: PLAN §4.5 has 8 names; the data has 9 keys. | Use the **data file keys**. | 2.7, 6.x |
| D9 | Theatre.js cave fly-through. | Dropped; a GSAP camera tween does the cave entry. | 4.6 |
| D10 | Fonts (simple and readable, from Google Fonts). | **Montserrat** (headings; the Google Fonts cousin of the Gotham typeface), **Inter** (body and UI), **JetBrains Mono** (stats, Batcomputer and dossier labels only). All OFL variable fonts, one latin-subset woff2 each, self-hosted in `public/fonts/`, no font package. | 0.4 |
| D14 | Colour scheme. | **Gotham Noir**, see the palette table below. | 0.4 onward |
| D15 | Phones, tablets and laptops get what? | **Three device classes** (table below): phones get the fast DOM version + hero video; tablets get the 3D at medium quality with tap instead of hover; laptops/desktops get everything. | 0.5, 2.x, 3.1 onward |
| D11 | Production URL. | **https://rupam-mahato-portfolio.vercel.app/** (Vercel project `rupam-mahato-portfolio`): canonical URL, OG tags, sitemap, launch check. | 0.5, 11.8, 12.x |
| D12 | How 3D sections share WebGL. | **One canvas per section, mounted only while in view** (at most 2 live contexts; each scene keeps its own post-FX). | 3.1 onward |
| D13 | Linter: you asked for ESLint, but `typescript-eslint` doesn't support TypeScript 7 (which the Vite template ships). | **oxlint** (the Vite template default; same React/TS rule coverage). Swap to ESLint later by pinning TypeScript to 6.0 if you prefer. | all |

---

### Palette: Gotham Noir (D14)

Contrast is measured with the WCAG formula. Body text needs ≥ 4.5:1 and form-field borders ≥ 3:1. Every text colour passes on all three backgrounds.

| Token | Hex | Role | Contrast on night / surface / raised |
|---|---|---|---|
| `night` | `#0A0C10` | page background, sky | n/a |
| `surface` | `#12161D` | cards, sections | n/a |
| `raised` | `#1A1F28` | hover states, panels, popovers | n/a |
| `line` | `#2A313C` | decorative dividers and card edges only | decorative |
| `control` | `#677180` | form-field and toggle borders | 3.96 / 3.67 / 3.35 |
| `text` | `#E8EAED` | primary text | 16.24 / 15.04 / 13.71 |
| `muted` | `#9AA3AF` | secondary text, dates, captions | 7.67 / 7.11 / 6.48 |
| `signal` | `#F5C518` | primary accent: Bat-Signal, CTAs, focus ring, key numbers (text on it uses `night`, 12.01) | 12.01 / 11.12 / 10.14 |
| `sodium` | `#FFB347` | warm accent: lit windows, street lamps, stat highlights | 10.99 / 10.18 / 9.28 |
| `fog` | `#7FA7C9` | cool accent: links (always underlined), fog, rain, cold rim light | 7.71 / 7.14 / 6.51 |
| `evidence` | `#EF5B5F` | red string, "CLASSIFIED" stamps, error messages | 5.90 / 5.47 / 4.98 |

Use: about 90% `night`/`surface` with `text`/`muted`, `signal` as the one loud accent, and `sodium`/`fog`/`evidence` sparingly. Brand logos keep their own colours.

### Devices and responsiveness (D15)

The site is mobile-first: CSS is written for a 360 px phone first, then widened. Device class is decided at runtime (in `src/lib/capability.ts`, step 3.1) and re-checked on resize and orientation change.

| Class | How it's detected | Gets |
|---|---|---|
| **Phone** | shorter screen side < 600 px, or Save-Data on, or no WebGL2 | DOM version of every section (Phase 2), hero video loop (11.5), native scroll (no Lenis), no custom cursor, no 3D chunks downloaded |
| **Tablet** | touch-first (`pointer: coarse`) and shorter side ≥ 600 px | 3D sections at `medium` quality; every hover becomes a tap; camera idle drift only (no parallax); native scroll; no custom cursor |
| **Laptop / desktop** | fine pointer, shorter side ≥ 600 px | everything at `high` quality, lowered automatically by `PerformanceMonitor` (11.3) if the frame rate drops |

`prefers-reduced-motion` gives any class the DOM version with no animation. Content is identical in all three classes; only presentation changes.

Rules for every step that changes what's on screen:
- Mobile-first Tailwind with the default breakpoints (`sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536); fluid type and spacing tokens from 0.4.
- No horizontal scrolling at any width from 320 px up. Full-height areas use `svh`/`dvh`, not `vh` (mobile browser toolbars). Notched phones: `viewport-fit=cover` plus `env(safe-area-inset-*)` padding.
- Touch targets are at least 44 × 44 px. Nothing is hover-only: every hover reveal also works on tap and keyboard focus.
- Images ship a phone-sized variant via `srcset`/`sizes`.
- **RESPONSIVE check** (part of CHECK for these steps): DevTools device toolbar at 360×740, 390×844, 844×390 (phone landscape), 768×1024 and 1024×768 (tablet), 1280×800, 1920×1080. For real devices, run `npm run dev -- --host` and open the printed network URL on your phone or tablet (same Wi-Fi).

---

## Phase 0: Setup

### Step 0.1: Install dependencies
- Status: [x] done
- Goal: Add the approved runtime libraries at versions compatible with React 19.3 and TypeScript 7.
- Builds: `package.json`, `package-lock.json`. Runtime: `three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, `postprocessing`, `gsap`, `lenis`, `zustand`, `react-icons`, `simple-icons`. Dev: `@types/three`.
- Assets needed: none
- Depends on: none
- Done when: all packages install with no peer-dependency errors; installed versions are listed in PROGRESS.md; nothing imports them yet, so the bundle is unchanged.
- How to verify: `npm ls three @react-three/fiber @react-three/drei @react-three/postprocessing gsap lenis zustand react-icons simple-icons` shows no `UNMET`/`invalid`; CHECK.

### Step 0.2: Folder structure and boilerplate removal
- Status: [x] done
- Goal: Create the PLAN.md §6 layout and remove the create-vite demo content.
- Builds: `src/{data,store,lib,shaders}/`, `src/components/{canvas/{GothamHero,Batmobile,Batcomputer,UtilityBelt,TrophyRoom,shared},sections,ui}/`, `api/` (Vercel functions, Phase 8), `public/{models,textures,screens,audio,icons,fonts}/` (`.gitkeep` in empty ones); delete `src/App.css`, `src/assets/*`, `public/icons.svg`, the template `favicon.svg` and demo markup in `src/App.tsx`; replace `README.md` with a 10-line project readme.
- Assets needed: none
- Depends on: 0.1
- Done when: the tree matches the list above; the home page renders an empty `<main>`; no demo assets remain.
- How to verify: `git ls-files src public` and a quick look at http://localhost:5173 (blank page, no Vite/React logos); CHECK.

### Step 0.3: Data file and TODO helper
- Status: [x] done
- Goal: Move the content into `src/data/portfolio.ts` with history preserved, and add the placeholder logic for `TODO` values.
- Builds: `git mv portfolio-data.ts src/data/portfolio.ts`; explicit types for `trophies`, `profiles`, `counters`; `ui` and `about` exports drafted per D7; `profile.contactForm: "TODO"` (Formspree endpoint, D2); `src/lib/todo.ts` (`isTodo(value)`); `scripts/list-todos.ts` (prints every `TODO` path in the data).
- Assets needed: none
- Depends on: 0.2
- Done when: the data typechecks; `isTodo` treats `"TODO"` and `"TODO@example.com"` as TODO, while an absent optional field (e.g. no `live` link) is simply not rendered; the script lists all current TODOs (email, contact form, résumés, LinkedIn, project links) plus local asset paths whose file is missing (3 screenshots); drafts are marked `// DRAFT`.
- How to verify: `node scripts/list-todos.ts` prints the TODO list; `npx tsc --noEmit`; CHECK.

### Step 0.4: Design tokens (noir theme)
- Status: [x] done
- Goal: Define colors, type, spacing, radii, shadows, motion and z-layers once, as Tailwind v4 `@theme` tokens.
- Builds: `src/index.css` (`@theme` block + `@font-face` rules, `font-display: swap`, preload of the display font in `index.html`); `public/fonts/*.woff2` (latin subset); `styleguide.html` + `src/styleguide/{main,Styleguide}.tsx` (dev-only token/asset gallery: Vite serves it in dev, and it is not a build input so it never ships).
- Assets needed: fonts Montserrat, Inter, JetBrains Mono (Google Fonts, OFL; variable woff2, latin subset, downloaded once and committed with their `OFL.txt`)
- Depends on: 0.2
- Done when: the Gotham Noir palette tokens (above) exist exactly as listed, with contrast ratios shown on the styleguide; a type scale, spacing scale and motion durations/easings exist; the styleguide renders all of them.
- How to verify: open http://localhost:5173/styleguide.html; check swatches, contrast labels and the three font samples; `npm run build`, then confirm `dist/` has no `styleguide.html`; CHECK.

### Step 0.5: Base layout
- Status: [x] done
- Goal: The site shell: root layout, metadata from data, skip link, and empty landmark sections in PLAN.md §3 order.
- Builds: `index.html` (`lang`, dark `color-scheme`, `theme-color` night, viewport with `viewport-fit=cover`, `%PLACEHOLDERS%` for title/description), safe-area padding on the page shell, a small `transformIndexHtml` plugin in `vite.config.ts` that fills them from `profile` (so metadata comes from data), `src/App.tsx` (skip link + sections `#hero #about #experience #projects #skills #trophies #rogues #contact` rendering headings from `ui`), `src/components/sections/SectionShell.tsx`.
- Assets needed: fonts (0.4)
- Depends on: 0.3, 0.4
- Done when: the page shows 8 titled, empty sections on the noir background; Tab reaches the skip link first; `<title>` and description come from the data file.
- How to verify: http://localhost:5173, press Tab once (skip link appears), then check the DevTools Elements panel (one `<h1>`, 8 `<section>`s with ids) and the tab title; CHECK.

---

## Phase 1: Asset pipeline

Every asset gets its own step. Procedural 3D scene assets (city, windows, fog, clouds, rain, beam) are built in Phase 3.

**Asset sourcing (your decision, 2026-12-11):** you will not buy or supply licensed assets. I make every asset myself or use free ones, and each must look realistic and fit the noir theme. Free sources: CC0 (no credit needed) or CC-BY (credited in the footer, 2.10); no paid or "editorial only" licences, no game rips. Designs are **original and inspired by the theme**, never copies of DC characters, the Batmobile or official logos (same rule as the emblem in 1.14). The figure, car and villain posters each get a labeled placeholder first (1.20, 1.21, 2.9), then a "realistic asset" step (1.24–1.29) that I do myself.

### Step 1.1: TechIcon resolver and icon audit
- Status: [x] done
- Goal: One component that turns any skill/stack slug into a logo, plus a script that reports which slugs resolve where.
- Builds: `src/lib/icons.ts` (slug → Simple Icons `si*` export → local Devicon SVG → custom glyph → monogram fallback), `src/components/ui/TechIcon.tsx` (inline SVG, brand color, `aria-label`/`title` = skill name), `scripts/audit-icons.ts`, icon grid on `/styleguide.html`.
- Assets needed: `simple-icons` package (CC0)
- Depends on: 0.3, 0.4
- Done when: the audit lists every slug used in `skills`, `experience[].stack`, `projects[].stack` and `profiles` with its source; any slug that resolves only to a monogram gets a new glyph step (1.13+) added to this plan before moving on.
- How to verify: `node scripts/audit-icons.ts` (table: slug → source); `/styleguide.html` icon grid; CHECK.

### Step 1.2: Devicon fallback logos
- Status: [x] done
- Goal: Add brand logos that Simple Icons removed. Final list from the 1.1 audit: `amazonwebservices` (AWS), `linkedin`, `oauth` (OAuth 2.0). Microsoft Excel is not in Devicon, so it moved to glyph 1.13a.
- Builds: `public/icons/devicon/<slug>.svg` (SVGO-minified, MIT license header kept), registered in `src/lib/icons.ts`.
- Assets needed: Devicon SVGs (MIT, github.com/devicons/devicon), copied individually, not the whole package
- Depends on: 1.1
- Done when: the audit shows these slugs as `devicon`; each file is ≤ 4 KB; the license is noted in ASSETS.md; dark fills (OAuth is all black, AWS has dark lettering) are recoloured to `text` (#E8EAED) so every logo shows on `night`/`surface`/`raised` (Devicons render as `<img>`, so `currentColor` can't fix them at runtime).
- How to verify: `node scripts/audit-icons.ts`; `/styleguide.html` icon grid shows real logos; CHECK.

The custom glyphs (1.3 to 1.12) share one spec: 24×24 viewBox, single filled path in the Simple Icons style, optical weight matched to neighbouring brand icons, one assigned noir-palette color, stored as `{ title, path, hex }` in `src/lib/glyphs.ts` so `TechIcon` treats them like Simple Icons. Each glyph is done when it reads clearly at 20 px and 48 px next to brand icons on `/styleguide.html`, and the audit shows it as `glyph`. To verify each one: `/styleguide.html`, "Glyphs" row at 20/32/48 px; CHECK.

### Step 1.3: Glyph: SQL
- Status: [x] done
- Goal: Original glyph for SQL (database cylinder with a query bracket).
- Builds: `sql` entry in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: meets the glyph spec above.
- How to verify: as the glyph spec above.

### Step 1.4: Glyph: Recharts
- Status: [x] done
- Goal: Original glyph for Recharts (bar and line chart motif; not the Recharts logo).
- Builds: `recharts` entry in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: meets the glyph spec above.
- How to verify: as the glyph spec above.

### Step 1.5: Glyph: RAG
- Status: [x] done
- Goal: Original glyph for RAG (document stack plus retrieval arrow into a spark).
- Builds: `rag` entry in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: meets the glyph spec above.
- How to verify: as the glyph spec above.

### Step 1.6: Glyph: Wireframing
- Status: [x] done
- Goal: Original glyph for Wireframing (browser frame with placeholder blocks).
- Builds: `wireframing` entry in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: meets the glyph spec above.
- How to verify: as the glyph spec above.

### Step 1.7: Glyph: User Flows
- Status: [x] done
- Goal: Original glyph for User Flows (three nodes joined by a branching arrow).
- Builds: `userflows` entry in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: meets the glyph spec above.
- How to verify: as the glyph spec above.

### Step 1.8: Glyph: BRD Authoring
- Status: [x] done
- Goal: Original glyph for BRD authoring (document with a section list and a pen nib).
- Builds: `brd` entry in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: meets the glyph spec above.
- How to verify: as the glyph spec above.

### Step 1.9: Glyph: Requirements Traceability
- Status: [x] done
- Goal: Original glyph for traceability (two columns of rows linked by connector lines).
- Builds: `traceability` entry in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: meets the glyph spec above.
- How to verify: as the glyph spec above.

### Step 1.10: Glyph: Unit-Economics Modeling
- Status: [x] done
- Goal: Original glyph for unit economics (coin with a rising margin line).
- Builds: `uniteconomics` entry in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: meets the glyph spec above.
- How to verify: as the glyph spec above.

### Step 1.11: Glyph: OAuth 2.0
- Status: [x] skipped: the 1.1 audit found the OAuth logo in Devicon; it is added in 1.2.
- Goal: Original glyph for OAuth 2.0 (key passing through a token ring). Skipped if 1.1 finds a usable brand icon.
- Builds: `oauth` entry in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: meets the glyph spec above, or it is marked skipped with the reason.
- How to verify: as the glyph spec above.

### Step 1.12: Glyph: bcrypt
- Status: [x] done
- Goal: Original glyph for bcrypt (padlock with a hash `#` on the body).
- Builds: `bcrypt` entry in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: meets the glyph spec above.
- How to verify: as the glyph spec above.

> The 1.1 audit (2026-12-11) found 41 slugs in Simple Icons, 3 in Devicon (1.2) and 14 needing glyphs: the 9 concept glyphs above (1.3–1.10, 1.12) plus 5 brands listed in 1.13a–e. `langgraph` turned out to be in Simple Icons.

### Step 1.13: Audit-driven glyphs
- Status: [x] done
- Goal: Original glyphs for the 5 brand slugs the 1.1 audit couldn't resolve from Simple Icons or Devicon. Each is an original motif in the glyph spec, not the brand's logo. One sub-step each:
  - **1.13a** `microsoftexcel` (Excel): spreadsheet grid with a bold X cell. Done: solid merged cell with the X cut out, `fog`, 0.5 KB.
  - **1.13b** `openai` (OpenAI API): ~~six-lobed knot of interlocking rounded strokes~~. Done instead as a chat bubble with a six-point spark cut out, `text`, 0.2 KB: the knot, once drawn, looked too close to the OpenAI logo.
  - **1.13c** `pinecone` (Pinecone): stacked scale rows forming a cone, vector-dot accents. Done as 2-3-2-1 rows of shingle scales under a stem, `fog`, 0.3 KB; dots dropped (they made it read as grapes).
  - **1.13d** `llamaindex` (LlamaIndex): index tabs on a stacked-document spine. Done: bound cover with a spine slit, three tabs beside it, two page edges below, `fog`, 0.4 KB.
  - **1.13e** `microsoftclarity` (Microsoft Clarity): heatmap blob inside a cursor-pointer outline. Done as a solid cursor arrow with a heat ring and hot core cut into it, `sodium`, 0.2 KB.
- Builds: 5 entries in `src/lib/glyphs.ts`
- Assets needed: none (original)
- Depends on: 1.1
- Done when: the audit reports zero `monogram` fallbacks.
- How to verify: `node scripts/audit-icons.ts` shows no `monogram` rows; CHECK.

### Step 1.14: Original Bat-Signal emblem
- Status: [x] done (shape approved 2026-12-11)
- Goal: Design an original bat silhouette (not the DC logo) used by the signal, favicon, loader and cursor.
- Builds: `src/lib/emblem.ts` (SVG path + viewBox), `public/emblem.svg`, emblem panel on `/styleguide.html` (inside a yellow ellipse, as a gobo, and at 16 px).
- Assets needed: none (original). Must not trace or approximate any official bat logo.
- Depends on: 0.4
- Done when: the silhouette reads as a bat at 16 px and at full screen; it is a single path ≤ 2 KB; you approve the shape.
- How to verify: `/styleguide.html` emblem panel; your sign-off noted in PROGRESS.md; CHECK.

### Step 1.15: Favicon and app icons
- Status: [x] done
- Goal: Replace the default favicon with icons built from the emblem.
- Builds: `public/favicon.svg` (emblem), `public/apple-touch-icon.png` (180×180, exported once from an "Export PNG" button on the styleguide via canvas, no tooling dependency), `<link>` tags in `index.html`.
- Assets needed: emblem (1.14)
- Depends on: 1.14
- Done when: the browser tab shows the emblem; `/apple-touch-icon.png` is a 180×180 PNG ≤ 10 KB; no `favicon.ico` 404 appears.
- How to verify: look at the tab icon at http://localhost:5173, then open http://localhost:5173/apple-touch-icon.png; CHECK.

### Step 1.16: Bat cursor
- Status: [x] done
- Goal: A small original bat cursor (used in 10.5).
- Builds: `public/cursor/bat.svg` (32×32, defined hotspot), plus a cursor preview area on `/styleguide.html`.
- Assets needed: emblem (1.14)
- Depends on: 1.14
- Done when: the cursor is crisp on 1× and 2× screens, ≤ 1.5 KB, and visible on both dark and light (Signal-yellow) backgrounds.
- How to verify: hover the `/styleguide.html` cursor preview area; CHECK.

### Step 1.17: Signal gobo texture (procedural)
- Status: [x] done
- Goal: The projection mask for the Bat-Signal spotlight, generated at runtime from the emblem path.
- Builds: `src/lib/textures/gobo.ts` (`OffscreenCanvas`/`canvas` → `THREE.CanvasTexture`, 512²), preview on `/styleguide.html`.
- Assets needed: emblem (1.14)
- Depends on: 1.14, 0.1
- Done when: the texture shows a white ellipse with a black bat cut-out and a soft edge; it is generated once and cached; no file is shipped.
- How to verify: `/styleguide.html` gobo preview; CHECK.

### Step 1.18: Cloud sprite texture (procedural)
- Status: [x] done
- Goal: Our own soft cloud puff so drei `<Clouds>` never loads its default texture from a CDN.
- Builds: `src/lib/textures/cloud.ts` (noise-based radial puff, 256²), preview on `/styleguide.html`.
- Assets needed: none (original)
- Depends on: 0.1
- Done when: the puff has no hard edges and tiles convincingly when layered (preview shows 20 overlapping sprites); there are no network requests to `githack`/`drei-assets`.
- How to verify: `/styleguide.html` cloud preview; DevTools Network panel filtered for "cloud" is empty; CHECK.

### Step 1.19: Project screen placeholder texture (procedural)
- Status: [x] done
- Goal: A "NO SIGNAL / CLASSIFIED" screen used until real project screenshots arrive.
- Builds: `src/lib/textures/screenPlaceholder.ts` (canvas texture showing the project title from data, 1600×1000 aspect), plus a DOM equivalent `src/components/ui/ScreenPlaceholder.tsx` for Phase 2.
- Assets needed: none (original)
- Depends on: 0.3, 0.4
- Done when: each of the 3 projects gets a distinct placeholder with its title (from data); the DOM version and the texture look alike.
- How to verify: `/styleguide.html` screen placeholders; CHECK.

### Step 1.20: Figure placeholder (primitive)
- Status: [x] done
- Goal: A clearly labeled stand-in for the caped figure on the ledge until the realistic model (1.24) replaces it.
- Builds: `src/components/canvas/GothamHero/FigurePlaceholder.tsx` (extruded cowl/cape silhouette from primitives, flat dark material, `userData.placeholder = true`, small "PLACEHOLDER" tag visible in dev only).
- Assets needed: none (primitive); realistic model in 1.24
- Depends on: 0.1
- Done when: it reads as a crouched caped silhouette at hero distance; it is ≤ 500 triangles; it is listed in ASSETS.md as "placeholder → todo (1.24)".
- How to verify: `/styleguide.html` 3D preview slot (small canvas); CHECK.

### Step 1.21: Batmobile placeholder (primitive)
- Status: [x] done
- Goal: A labeled low-poly stand-in vehicle for the Experience road.
- Builds: `src/components/canvas/Batmobile/BatmobilePlaceholder.tsx` (wedge body, 4 wheels, emissive tail-lights, `userData.placeholder = true`).
- Assets needed: none (primitive); realistic model in 1.25
- Depends on: 0.1
- Done when: it is recognisably a vehicle with a clear front and back; it is ≤ 800 triangles; the wheels are separate meshes (so they can spin).
- How to verify: `/styleguide.html` 3D preview slot; CHECK.

### Step 1.22: Ambient rain sound (procedural)
- Status: [x] done
- Goal: A rain loop synthesized with Web Audio (D6), so no audio files ship.
- Builds: `src/lib/audio/rain.ts` (filtered noise layers + random droplet ticks, `start()`/`stop()` with fade, created only after a user gesture).
- Assets needed: none (procedural)
- Depends on: 0.1
- Done when: it plays seamlessly with no audible loop point and no clipping; it fades in/out over about 600 ms; no `AudioContext` is created before a click.
- How to verify: `/styleguide.html` "Play rain" button; DevTools console shows no autoplay warnings; CHECK.

### Step 1.23: Thunder sound (procedural)
- Status: [x] done
- Goal: A thunder crack-and-rumble one-shot, randomized each time, to sync with lightning.
- Builds: `src/lib/audio/thunder.ts` (`play(distance)`: noise burst plus low-passed rumble, randomized delay and length).
- Assets needed: none (procedural)
- Depends on: 1.22
- Done when: 5 consecutive plays sound different; peak level is under the rain bed + 6 dB; there is no clipping.
- How to verify: `/styleguide.html` "Thunder" button; CHECK.

### Step 1.24: Realistic caped figure (original)
- Status: [x] done (built in code instead of a GLB, by your choice; see PROGRESS)
- Goal: Replace the figure placeholder with a realistic, original caped vigilante crouched on the ledge: not Batman's likeness, suit or logo.
- Builds: `public/models/figure.glb` (optimised with `npx @gltf-transform/cli optimize --compress meshopt --texture-compress webp`), `src/components/canvas/GothamHero/Figure.tsx` (from `npx gltfjsx --types`), source and licence line in ASSETS.md.
- Assets needed: a free human base mesh (CC0, e.g. a MakeHuman export, or CC-BY with credit), posed in a crouch, with my own cowl and cape added; or built entirely by me if no suitable base exists. How it gets posed (any tool beyond `npx`) is agreed with you before I start.
- Depends on: 1.20, 3.9
- Done when: it reads as a realistic crouched caped figure at hero distance under the scene's lighting; file ≤ 1.5 MB; same scale and spot as the placeholder; the cape wobble shader (3.9) applies to its cape; any CC-BY credit appears in the footer credits.
- How to verify: hero on desktop; `ls -l public/models/figure.glb`; CHECK.

### Step 1.25: Realistic armoured car (original)
- Status: [x] done (built in code, option (a) by your choice; see PROGRESS)
- Goal: Replace the car placeholder with a realistic, original armoured night car for the Experience road: not a copy of any Batmobile.
- Builds: `public/models/car.glb` (gltf-transform as 1.24) or a detailed procedural model, `src/components/canvas/Batmobile/Car.tsx`, source and licence line in ASSETS.md.
- Assets needed: a free realistic car model (CC0, or CC-BY with credit) restyled into an original armoured design, or built by me in code (bevelled panels, PBR paint, emissive lights).
- Depends on: 1.21, 5.2
- Done when: it looks like a real vehicle under the road lighting; file ≤ 2 MB; it follows the road curve with correct heading; the wheels are separate nodes and spin; any CC-BY credit appears in the footer credits.
- How to verify: Experience section on desktop; CHECK.

### Step 1.26: Villain poster: Joker (original, symbol-based)
- Status: [x] done
- Goal: A realistic aged "wanted" poster for the GitHub card, built around a symbol (a worn joker playing card with a cracked grin), not the character's likeness.
- Builds: `public/posters/joker.webp` (800×1100, quality ~80), drawn on a canvas in the styleguide (aged paper, halftone print, grime, creases) and exported like the app icon (1.15); `poster` field wired in data.
- Assets needed: none, or a CC0 paper/grime texture
- Depends on: 2.9
- Done when: ≤ 150 KB; looks like a real printed poster under the gallery lighting; the placeholder is gone; alt text comes from data.
- How to verify: Rogues Gallery, GitHub card; CHECK.

### Step 1.27: Villain poster: Riddler (original, symbol-based)
- Status: [x] done
- Goal: Same poster treatment for the LeetCode card, built around a question mark.
- Builds: `public/posters/riddler.webp`, data `poster` field.
- Assets needed: as 1.26
- Depends on: 1.26
- Done when: ≤ 150 KB; placeholder replaced; alt text from data.
- How to verify: Rogues Gallery, LeetCode card; CHECK.

### Step 1.28: Villain poster: Two-Face (original, symbol-based)
- Status: [x] done
- Goal: Same poster treatment for the Codeforces card, built around a coin scarred on one side.
- Builds: `public/posters/two-face.webp`, data `poster` field.
- Assets needed: as 1.26
- Depends on: 1.26
- Done when: ≤ 150 KB; placeholder replaced; alt text from data.
- How to verify: Rogues Gallery, Codeforces card; CHECK.

### Step 1.29: Villain poster: Penguin (original, symbol-based)
- Status: [x] done
- Goal: Same poster treatment for the LinkedIn card, built around an umbrella and monocle.
- Builds: `public/posters/penguin.webp`, data `poster` field.
- Assets needed: as 1.26
- Depends on: 1.26
- Done when: ≤ 150 KB; placeholder replaced; alt text from data.
- How to verify: Rogues Gallery, LinkedIn card; CHECK.

### Step 1.30: Ingest screenshot: Consistent Hashing LB
- Status: [x] done
- Goal: Real screenshot on the Batcomputer screen and project card.
- Builds: `public/screens/consistent-hashing-lb.webp` (1600×1000, ≤ 250 KB) plus `-800.webp` (800×500, ≤ 80 KB) for phones via `srcset`, data `screenshot` confirmed.
- Assets needed: screenshot from you (1600×1000 ideal)
- Depends on: 2.6
- Done when: the DOM card uses `<img>` with width/height, `loading="lazy"` and `decoding="async"`; the 3D screen (once 4.3 is done) shows it; the placeholder is used only for projects still missing a screenshot.
- How to verify: Projects section, DOM and 3D; CHECK.

### Step 1.31: Ingest screenshot: Megalith Website
- Status: [x] done
- Goal: As 1.30, for Megalith.
- Builds: `public/screens/megalith-website.webp` + `-800.webp`
- Assets needed: screenshot from you
- Depends on: 2.6
- Done when: as 1.30.
- How to verify: as 1.30.

### Step 1.32: Ingest screenshot: Membition Chatbot (awaiting user)
- Status: [!] blocked: awaiting user asset
- Goal: As 1.30, for Membition.
- Builds: `public/screens/membition-chatbot.webp` + `-800.webp`
- Assets needed: screenshot from you
- Depends on: 2.6
- Done when: as 1.30.
- How to verify: as 1.30.

### Step 1.33: Wire résumé links
- Status: [x] done (Tech résumé only; you dropped the Product résumé on 2026-12-12)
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
- Status: [x] done
- Goal: The small building blocks every section reuses.
- Builds: `src/components/ui/{TechList,StatBlock,Placeholder,ExternalLink}.tsx` (`Placeholder` renders TODO values as a redacted "CLASSIFIED" bar with screen-reader text "not yet available"; `ExternalLink` disables itself for TODO URLs).
- Assets needed: TechIcon (1.1)
- Depends on: 0.5, 1.1
- Done when: each primitive is shown on `/styleguide.html` with real data, including a TODO example; they are keyboard and screen-reader sane.
- How to verify: `/styleguide.html` primitives panel; Tab through the links; CHECK.

### Step 2.2: Hero (DOM)
- Status: [x] done
- Goal: Name, cycling roles, one-liner, location and scroll cue on a static noir backdrop. This is the no-WebGL hero.
- Builds: `src/components/sections/Hero.tsx`
- Assets needed: emblem (1.14) for the CSS backdrop glow
- Depends on: 2.1, 1.14
- Done when: everything comes from `profile`; roles cycle with a CSS fade (static list under reduced motion); it fits a 360×640 screen without overflow; there is exactly one `<h1>`.
- How to verify: http://localhost:5173 at widths 360/768/1280; toggle "Emulate prefers-reduced-motion" in DevTools Rendering; CHECK.

### Step 2.3: About: The Wayne File (DOM)
- Status: [x] done
- Goal: Dossier card with an accessible Bruce Wayne ⇄ Batman toggle and stat counters.
- Builds: `src/components/sections/WayneFile.tsx`, `src/components/ui/StatCounter.tsx` (count-up on first view; final value immediately under reduced motion)
- Assets needed: none
- Depends on: 2.1
- Done when: Wayne mode shows education, location and coursework; Batman mode shows the `about` copy (D7), alias and handles; the toggle is a real `button` with `aria-pressed`; counters come from `counters`.
- How to verify: About section: click and keyboard-toggle the modes; check the counters animate once; CHECK.

### Step 2.4: Case File card (DOM)
- Status: [x] done
- Goal: The reusable experience card: company, role, dates, objective, 3 impact bullets, tech logos, headline stat.
- Builds: `src/components/sections/CaseFileCard.tsx` (variant `founding` = "Wayne Enterprises R&D" styling; optional `productAngle` disclosure)
- Assets needed: none
- Depends on: 2.1
- Done when: all 4 experience entries render correctly from data; the Zyke card is visibly distinct; the product angle expands with a `<details>` element.
- How to verify: Experience section; CHECK.

### Step 2.5: Evidence board layout (DOM)
- Status: [x] done
- Goal: Pinned case-file cards joined by red string: the mobile and fallback experience view (Option B).
- Builds: `src/components/sections/CaseFiles.tsx` (CSS grid board; SVG string lines computed from card positions, redrawn on resize; stacked timeline under 768 px)
- Assets needed: none
- Depends on: 2.4
- Done when: the strings connect the pins in chronological order at every width; reading order equals DOM order (newest first); nothing overlaps at 360 px.
- How to verify: Experience section at 360/768/1280/1920; CHECK.

### Step 2.6: Projects (DOM)
- Status: [x] done
- Goal: Project cards: screenshot (or placeholder), tagline, bullets, stats, tech logos, Live ↗ / GitHub ↗.
- Builds: `src/components/sections/Projects.tsx`, `src/components/sections/ProjectCard.tsx`
- Assets needed: screen placeholders (1.19); screenshots awaiting user (1.30–1.32)
- Depends on: 2.1, 1.19
- Done when: the 3 projects render from data; TODO links appear as disabled "Classified"; images have width/height (no layout shift).
- How to verify: Projects section; Lighthouse CLS for the section is ~0; CHECK.

### Step 2.7: Skills (DOM)
- Status: [x] done
- Goal: Category tabs (data keys, D8) with logo grids; names shown on hover and focus only.
- Builds: `src/components/sections/Skills.tsx` (WAI-ARIA tablist with arrow-key navigation; tooltip via CSS `:hover`/`:focus-visible`; `aria-label` on each logo)
- Assets needed: all icons and glyphs (1.1–1.13)
- Depends on: 2.1, 1.13
- Done when: all 9 categories and every skill render as logos with no visible text labels; arrow keys switch tabs; a screen reader announces skill names; on phones the tab strip scrolls sideways (snap) instead of wrapping into a wall of tabs, and tapping a logo shows its name.
- How to verify: Skills section: mouse over logos, then Tab and arrow keys through the tabs; CHECK.

### Step 2.8: Trophy Room (DOM)
- Status: [x] done
- Goal: Achievement cards with role, period, story, bullets and stats.
- Builds: `src/components/sections/TrophyRoom.tsx`, `TrophyCard.tsx`
- Assets needed: none
- Depends on: 2.1
- Done when: the 4 trophies render; empty `bullets`/`stats`/`period` values collapse cleanly (no empty boxes).
- How to verify: Trophy section; CHECK.

### Step 2.9: Rogues Gallery (DOM)
- Status: [x] done
- Goal: Wanted-poster cards that flip (hover, focus or tap) to the platform logo, handle and link.
- Builds: `src/components/sections/RoguesGallery.tsx`, `src/components/ui/WantedPoster.tsx` (placeholder poster: "WANTED" type, villain name from data, original "?" silhouette; CSS 3D flip with `backface-visibility`), stats slot showing "—" until Phase 8
- Assets needed: poster placeholders (this step); realistic posters made in 1.26–1.29
- Depends on: 2.1
- Done when: 4 cards render from `profiles`; flip works with mouse, keyboard (Enter/Space) and touch; under reduced motion the flip becomes a crossfade; the LinkedIn TODO renders as a placeholder.
- How to verify: Rogues section at desktop and mobile emulation; CHECK.

### Step 2.10: Footer: Light the Signal (DOM)
- Status: [x] done
- Goal: Email, profile icons, résumé buttons, a small "Credits" line for any CC-BY assets (from data), and the contact form markup (not yet submitting).
- Builds: `src/components/sections/Footer.tsx`, `src/components/ui/ContactForm.tsx` (labelled fields, native validation, disabled submit until 9.2)
- Assets needed: icons (1.1)
- Depends on: 2.1
- Done when: TODO email and résumés show placeholders; form fields have labels and autocomplete; the "Light the Signal" button is present (animation comes in 9.1).
- How to verify: Footer; Tab through every control; CHECK.

### Step 2.10a: Section navigation
- Status: [x] done
- Goal: A slim sticky header that lets visitors jump between the 8 sections: inline links on laptops, a menu button on phones and tablets.
- Builds: `src/components/ui/SiteNav.tsx` (links from `ui.sections`; the phone menu is a native `<dialog>`/disclosure with focus trap and Esc to close; current section highlighted via IntersectionObserver; hides on scroll down and returns on scroll up; safe-area aware)
- Assets needed: emblem (1.14) as the home link
- Depends on: 2.10, 1.14
- Done when: every section is reachable in one tap or click from anywhere; the menu button and links are ≥ 44 px targets; the header never covers a section heading after a jump (`scroll-margin-top`); it works with JS off (plain anchor links, menu shown as a list).
- How to verify: RESPONSIVE check; open and close the menu with tap, keyboard and Esc; JavaScript disabled; CHECK.

### Step 2.11: Prerender to static HTML
- Status: [x] done
- Goal: Bake the DOM version of every section into `dist/index.html` at build time, so the page has real content before (and without) JavaScript (D1).
- Builds: `src/entry-server.tsx` (`renderToString(<App />)` from `react-dom/server`), `scripts/prerender.ts` (injects the HTML into `dist/index.html`), `src/main.tsx` switched to `hydrateRoot`; `build` script becomes `tsc -b && vite build && vite build --ssr src/entry-server.tsx --outDir dist-ssr && node scripts/prerender.ts`. No new dependencies (this is Vite's documented SSR/prerender pattern).
- Assets needed: none
- Depends on: 2.2–2.10a
- Done when: `dist/index.html` contains every section's text; hydration produces no mismatch warnings in the console; `dist-ssr/` is git-ignored and not deployed; opening a deep link such as `/#projects` lands on that section (it can't before this step, because the content renders after the browser tries the jump).
- How to verify: `npm run build`, then `grep -c "<section" dist/index.html` prints 8; `npm run preview` with JavaScript disabled shows all content; CHECK.

### Step 2.12: DOM version audit
- Status: [x] done
- Goal: Confirm the full site works as plain HTML before any 3D lands.
- Builds: fixes only
- Assets needed: none
- Depends on: 2.11
- Done when: there is no horizontal scroll at 360 px; all sections are readable with JS disabled (except the tab and flip interactions, which degrade to showing everything); keyboard-only navigation reaches everything; Lighthouse accessibility ≥ 95.
- How to verify: RESPONSIVE check (including phone landscape); Settings → Disable JavaScript and reload; `npx lighthouse http://localhost:4173 --only-categories=accessibility --view` (after `npm run build && npm run preview`).

---

## Phase 3: Hero 3D scene

### Step 3.1: 3D foundation
- Status: [x] done
- Goal: The shared plumbing: capability detection, UI store, and a lazily mounted canvas behind the DOM hero.
- Builds: `src/store/useUI.ts` (Zustand: `quality: 'high'|'medium'|'low'`, `reducedMotion`, `webgl`, `sound`, `section`), `src/lib/capability.ts` (device class per the D15 table: phone / tablet / desktop from screen size, pointer type, Save-Data and WebGL2; plus `prefers-reduced-motion`; re-evaluated on resize/orientation change), `src/components/canvas/shared/LazyCanvas.tsx` (`React.lazy` + `<Suspense>`; renders nothing on the first (hydration) render, then mounts only when capable and in view via IntersectionObserver, and unmounts off-screen), `src/components/canvas/GothamHero/HeroCanvas.tsx` (empty scene, night background).
- Assets needed: none
- Depends on: 2.2, 0.1
- Done when: desktop shows a dark canvas behind the hero text; mobile, reduced-motion and no-WebGL show only the DOM hero; three.js is **not** in the initial JS chunk.
- How to verify: DevTools Network: the three chunk loads after first paint; emulate mobile and confirm no `<canvas>`; CHECK.

### Step 3.2: City skyline
- Status: [x] done
- Goal: A procedural skyline: one `InstancedMesh` of a few thousand boxes in depth layers.
- Builds: `src/components/canvas/GothamHero/City.tsx` (seeded RNG layout, height falloff toward the horizon, instance count per quality tier)
- Assets needed: none (procedural)
- Depends on: 3.1
- Done when: the skyline reads as a dense city from the rooftop camera; it costs 1 draw call; the layout is identical on every load (seeded).
- How to verify: hero on desktop; `?debug` shows drei `<Stats>` (draw calls); CHECK.

### Step 3.3: Window shader
- Status: [x] done
- Goal: Randomly lit, occasionally flickering windows on every building, all in one shader.
- Builds: `src/shaders/windows.ts` (window grid from UVs and instance id, sodium/cool-white mix, slow flicker), applied to `City`
- Assets needed: none (procedural)
- Depends on: 3.2
- Done when: roughly 30% of windows are lit, a few flicker, windows get sparser with distance, and there is no visible tiling pattern.
- How to verify: hero on desktop, watch for 30 s; CHECK.

### Step 3.4: Fog and clouds
- Status: [x] done
- Goal: Exponential fog and a slow, low cloud deck for the signal to hit.
- Builds: scene `FogExp2` tuned per palette, `src/components/canvas/GothamHero/CloudDeck.tsx` (drei `<Clouds>` with our sprite from 1.18), sky gradient backdrop
- Assets needed: cloud sprite (1.18)
- Depends on: 3.2, 1.18
- Done when: the distant city fades into fog; clouds drift slowly; no CDN cloud texture is requested.
- How to verify: hero on desktop; Network panel has no external texture requests; CHECK.

### Step 3.5: Rain
- Status: [x] done
- Goal: Instanced rain streaks with wind slant, moving entirely on the GPU.
- Builds: `src/components/canvas/GothamHero/Rain.tsx`, `src/shaders/rain.ts` (vertex-shader fall and wrap; count per quality tier)
- Assets needed: none (procedural)
- Depends on: 3.1
- Done when: rain reads in front of and behind the city; it costs 1 draw call; there is no per-frame JS loop over drops.
- How to verify: hero on desktop; `?debug` stats; CHECK.

### Step 3.6: Bat-Signal and beam
- Status: [x] done
- Goal: A rooftop signal lamp with a soft volumetric beam that projects the emblem onto the clouds.
- Builds: `src/components/canvas/GothamHero/BatSignal.tsx` (drei volumetric `<SpotLight>` + `useDepthBuffer()`, `map` = gobo texture from 1.17, lamp housing from primitives)
- Assets needed: gobo (1.17)
- Depends on: 3.4, 1.17
- Done when: the beam is visible through the fog and the bat shape is readable on the cloud deck; the beam softens where it meets geometry.
- How to verify: hero on desktop; CHECK.

### Step 3.7: Distant searchlights
- Status: [x] done
- Goal: Two or three slow-sweeping searchlight beams far off in the city (PLAN §4.1).
- Builds: `src/components/canvas/GothamHero/Searchlights.tsx` (cheap additive cone meshes, no shadow-casting lights)
- Assets needed: none (procedural)
- Depends on: 3.4
- Done when: the beams sweep out of sync and stay subtle (they never upstage the Bat-Signal); they cost ≤ 3 draw calls.
- How to verify: hero on desktop; CHECK.

### Step 3.8: Selective bloom and post-FX
- Status: [x] done
- Goal: Glow only on windows, signal and beam, plus vignette and film grain.
- Builds: `src/components/canvas/GothamHero/PostFX.tsx` (`@react-three/postprocessing` `EffectComposer`, `Selection`/`Select` bloom, `Vignette`, `Noise`); disabled on the `low` tier
- Assets needed: none
- Depends on: 3.3, 3.6
- Done when: non-selected meshes don't bloom; the grain is subtle; toggling the quality tier to `low` removes the composer.
- How to verify: hero on desktop; `?quality=low` query override; CHECK.

### Step 3.9: Rooftop, ledge and figure placeholder
- Status: [x] done
- Goal: The foreground rooftop and ledge with the placeholder figure, plus the cape wind shader ready for the real model.
- Builds: `src/components/canvas/GothamHero/Rooftop.tsx` (procedural parapet, water tower, vents), `src/shaders/cape.ts` (vertex wind wobble, applied to the placeholder cape), placement of `FigurePlaceholder`
- Assets needed: figure placeholder (1.20); realistic figure (1.24)
- Depends on: 3.2, 1.20
- Done when: the figure is silhouetted against the signal glow; the cape moves subtly; the composition leaves room for the text overlay on the left.
- How to verify: hero on desktop; CHECK.

### Step 3.10: Lightning
- Status: [x] done
- Goal: Random lightning flashes that light the clouds and city, with a hook for thunder.
- Builds: `src/components/canvas/GothamHero/Lightning.tsx` (random interval 8–20 s, ambient/hemisphere intensity spike, cloud emissive flash; emits a `lightning` event for 10.4)
- Assets needed: none
- Depends on: 3.4
- Done when: flashes feel natural (double-flicker) and never repeat faster than 8 s; they are disabled under reduced motion; they stay within the WCAG 2.3.1 flash limit (≤ 3 per second).
- How to verify: hero on desktop, wait about 30 s; CHECK.

### Step 3.11: Camera: idle drift and mouse parallax
- Status: [x] done
- Goal: Slow idle drift plus damped mouse parallax.
- Builds: `src/components/canvas/GothamHero/CameraRig.tsx`
- Assets needed: none
- Depends on: 3.9
- Done when: motion is smooth and damped with no jitter, and is off under reduced motion; the figure and signal stay framed at every aspect ratio from 4:3 to 21:9.
- How to verify: hero on desktop, move the mouse and resize the window; tablet emulation shows idle drift only; CHECK.

### Step 3.12: Hero text overlay
- Status: [x] done
- Goal: The DOM hero becomes the overlay: SplitText name reveal, typewriter roles, one-liner and scroll cue.
- Builds: `src/components/sections/Hero.tsx` (enhanced; GSAP SplitText + typewriter applied after hydration; the static DOM from 2.2 stays the prerendered output)
- Assets needed: none
- Depends on: 3.1, 2.2
- Done when: the text is readable over every part of the scene (contrast scrim if needed); the animation plays once; screen readers get the plain name and roles (no per-letter spans read aloud); reduced motion shows the static version.
- How to verify: hero on desktop and with reduced motion; VoiceOver/NVDA reads the name once; CHECK.

---

## Phase 4: Projects (Batcomputer)

### Step 4.1: Batcave scene
- Status: [x] done
- Goal: The cave around the Batcomputer: dark rock, hanging stalactites, cold rim light, fog.
- Builds: `src/components/canvas/Batcomputer/BatcomputerCanvas.tsx` (via `LazyCanvas`), `CaveBackdrop.tsx` (procedural rock planes, instanced stalactites)
- Assets needed: none (procedural)
- Depends on: 3.1, 2.6
- Done when: the scene mounts only when Projects scrolls into view; the hero canvas has unmounted by then; the cave reads as deep and dark without hiding the monitors.
- How to verify: scroll to Projects; DevTools → Performance → Memory or `?debug` shows one active canvas; CHECK.

### Step 4.2: Monitor wall
- Status: [x] done
- Goal: A curved bank of monitors, one main screen per project from data plus decorative side screens.
- Builds: `src/components/canvas/Batcomputer/MonitorWall.tsx`, `Monitor.tsx`
- Assets needed: screen placeholders (1.19)
- Depends on: 4.1, 1.19
- Done when: the number of project screens equals `projects.length` (adding a project adds a screen with no code change); bezels are lit by the screens' glow.
- How to verify: Projects section on desktop; CHECK.

### Step 4.3: CRT and scanline shader
- Status: [x] done
- Goal: The screens show screenshots (or placeholders) through a subtle CRT effect.
- Builds: `src/shaders/crt.ts` (scanlines, slight barrel distortion, vignette, flicker), screen textures via `useTexture` with placeholder fallback
- Assets needed: screenshots awaiting user (1.30–1.32), placeholders (1.19)
- Depends on: 4.2
- Done when: text on the screenshots stays legible; the effect intensifies on hover and calms when focused; there is no flicker under reduced motion.
- How to verify: Projects section on desktop; CHECK.

### Step 4.4: Screen selection and camera fly-in
- Status: [x] done
- Goal: Hover highlights a screen; click or Enter flies the camera in; Esc or Back returns.
- Builds: `src/components/canvas/Batcomputer/BatcomputerControls.tsx` (drei `CameraControls`, user input locked, animated `setLookAt`); a visually hidden DOM button per project that mirrors the screens for keyboard and screen-reader users
- Assets needed: none
- Depends on: 4.3
- Done when: mouse and keyboard both select every project; focus is visible; Esc always returns to the overview.
- How to verify: Projects section: mouse, Tab plus Enter, then Esc; CHECK.

### Step 4.5: Project detail panel
- Status: [x] done
- Goal: A side panel with the selected project's details and Live/GitHub links.
- Builds: `src/components/sections/ProjectPanel.tsx` (reuses `ProjectCard` content blocks, focus moves into the panel on open)
- Assets needed: none
- Depends on: 4.4, 2.6
- Done when: the panel content comes from data; focus is managed (in on open, back to the screen on close); TODO links are disabled.
- How to verify: open each project; keyboard-only round trip; CHECK.

### Step 4.6: Cave entry and scroll integration
- Status: [x] done
- Goal: Entering the section plays a short GSAP camera move into the cave (D9); the DOM cards stay as the fallback.
- Builds: `src/components/sections/Projects.tsx` (switches between 3D and DOM by capability), entry tween in `BatcomputerCanvas.tsx`
- Assets needed: none
- Depends on: 4.5
- Done when: the entry plays once per visit; scrolling past doesn't trap the user; mobile and reduced motion get the DOM cards from 2.6.
- How to verify: scroll through Projects on desktop and in mobile emulation; CHECK.

---

## Phase 5: Experience (Case Files and Batmobile road)

### Step 5.1: Road and night street
- Status: [x] done
- Goal: A curving night road through a dim street, built in code.
- Builds: `src/components/canvas/Batmobile/RoadCanvas.tsx`, `Road.tsx` (CatmullRom curve, extruded ribbon, lane-line shader `src/shaders/road.ts`), instanced street lamps, a low-count reuse of `City`
- Assets needed: none (procedural)
- Depends on: 3.2, 2.5
- Done when: the road reads clearly at night; lamps pool light (fake, no real lights per lamp); there are ≤ 10 draw calls.
- How to verify: Experience section on desktop; `?debug` stats; CHECK.

### Step 5.2: Scroll-driven Batmobile
- Status: [x] done
- Goal: The Batmobile placeholder drives along the road as you scroll (D5).
- Builds: pinned section with GSAP ScrollTrigger, progress mapped to a curve position and heading in `RoadCanvas.tsx`; chase camera
- Assets needed: car placeholder (1.21); realistic car (1.25)
- Depends on: 5.1, 1.21
- Done when: scrolling forward and back moves the car smoothly both ways; the pin releases cleanly at the end; there is no scroll-jacking (scroll speed is native).
- How to verify: Experience section, scroll down and up; CHECK.

### Step 5.3: Checkpoints and case-file pop-ups
- Status: [x] done
- Goal: Each experience entry is a checkpoint on the road; reaching it pops its Case File.
- Builds: checkpoint markers on the curve (count = `experience.length`), DOM overlay reusing `CaseFileCard` (2.4) with a GSAP pop-in
- Assets needed: none
- Depends on: 5.2, 2.4
- Done when: each card shows at its checkpoint and hides after it; all cards stay in the DOM for screen readers; adding an experience entry adds a checkpoint with no code change.
- How to verify: scroll through Experience; check the DOM in Elements; CHECK.

### Step 5.4: Zyke "Wayne Enterprises R&D" checkpoint
- Status: [x] done
- Goal: The founding-engineer entry gets its own checkpoint treatment (special gate or lighting, R&D card style).
- Builds: variant handling for `type: "founding"` in `RoadCanvas.tsx` and `CaseFileCard`
- Assets needed: none
- Depends on: 5.3
- Done when: Zyke's checkpoint is visually distinct in 3D and on the card; it is driven by `type`, not by id.
- How to verify: scroll to the Zyke checkpoint; CHECK.

### Step 5.5: Experience fallback switch
- Status: [x] done (switch built in 5.3; verified here)
- Goal: Desktop with WebGL gets the road; everyone else gets the evidence board.
- Builds: capability switch in `src/components/sections/CaseFiles.tsx`
- Assets needed: none
- Depends on: 5.4, 2.5
- Done when: mobile emulation, reduced motion and WebGL disabled each show the evidence board with no road chunk downloaded.
- How to verify: those three modes, plus Network panel; CHECK.

---

## Phase 6: Skills (Utility Belt)

### Step 6.1: Belt geometry
- Status: [x] done
- Goal: A procedural utility belt: curved band, original emblem buckle, one pouch per skill category.
- Builds: `src/components/canvas/UtilityBelt/BeltCanvas.tsx`, `Belt.tsx`, `Pouch.tsx` (count = number of `skills` keys)
- Assets needed: emblem (1.14)
- Depends on: 3.1, 2.7, 1.14
- Done when: 9 pouches sit evenly on the belt; it reads as a belt from a 3/4 view; it is lit in the noir palette.
- How to verify: Skills section on desktop; CHECK.

### Step 6.2: Pouch interaction synced with tabs
- Status: [x] done
- Goal: Hovering, focusing or clicking a pouch opens it; the DOM tabs (2.7) and the pouches drive the same state.
- Builds: `activeCategory` in `useUI`, lid animation in `Pouch.tsx`, tabs wired in `Skills.tsx`
- Assets needed: none
- Depends on: 6.1
- Done when: clicking a pouch selects its tab and vice versa; arrow keys on the tabs open pouches; only one pouch is open at a time.
- How to verify: Skills section: mouse and keyboard; CHECK.

### Step 6.3: Pop-out logos and charge meters
- Status: [x] done
- Goal: The open pouch fans out its tech logos as flat colored 3D chips with a "charge" meter.
- Builds: `src/components/canvas/UtilityBelt/LogoChip.tsx` (SVG path → `ShapeGeometry` via three's `SVGLoader`, brand color, cached per slug), charge meter animation; names via DOM tooltip, never as 3D text
- Assets needed: icons and glyphs (1.1–1.13)
- Depends on: 6.2
- Done when: every skill in the category appears as a logo; hover or focus shows its name tooltip; geometry is created once per slug.
- How to verify: open each pouch; CHECK.

### Step 6.4: Skills fallback and accessibility pass
- Status: [x] done
- Goal: Make sure the belt never hides information.
- Builds: capability switch in `Skills.tsx`; `aria-live` announcement of the open category
- Assets needed: none
- Depends on: 6.3
- Done when: mobile, reduced motion and no-WebGL get the 2.7 grid; a screen reader hears the category and skill names; no belt chunk loads on mobile.
- How to verify: those modes plus a screen reader; CHECK.

---

## Phase 7: Trophy Room

### Step 7.1: Display cases
- Status: [x] done
- Goal: A dim gallery with one glass display case per trophy, built in code with cheap fake glass.
- Builds: `src/components/canvas/TrophyRoom/TrophyCanvas.tsx`, `DisplayCase.tsx` (fresnel-edged transparent material, not costly transmission; plinth; dormant spotlight)
- Assets needed: none (procedural)
- Depends on: 3.1, 2.8
- Done when: the number of cases equals `trophies.length`; the glass reads as glass; it holds 60 fps on a mid-range laptop.
- How to verify: Trophy section on desktop; `?debug` stats; CHECK.

### Step 7.2: Trophy objects
- Status: [x] done
- Goal: An original abstract trophy inside each case (cup, shield, medal, star), built from primitives.
- Builds: `src/components/canvas/TrophyRoom/Trophy.tsx` (shape chosen from a `kind` field added to `trophies` in data, so there is no id-based hardcoding)
- Assets needed: none (procedural)
- Depends on: 7.1
- Done when: each case holds a distinct trophy; materials catch the case light.
- How to verify: Trophy section; CHECK.

### Step 7.3: Light-up and story panel
- Status: [x] done
- Goal: Hovering or focusing a case lights it and shows the story and numbers.
- Builds: spotlight fade in `DisplayCase.tsx`; DOM panel reusing `TrophyCard` (2.8); hidden DOM buttons mirror the cases for keyboard use; capability fallback to the 2.8 grid
- Assets needed: none
- Depends on: 7.2
- Done when: mouse and keyboard reach all 4 trophies; the panel content comes from data; mobile and reduced motion get the DOM grid.
- How to verify: Trophy section: mouse, keyboard, mobile emulation; CHECK.

---

## Phase 8: About (Wayne File) and Rogues Gallery with live stats

### Step 8.1: Wayne File motion polish
- Status: [x] done
- Goal: The dossier gets its character: a "CLASSIFIED" stamp, typewriter text on mode toggle, counters triggered by scroll.
- Builds: `src/components/sections/WayneFile.tsx` (GSAP), `StatCounter.tsx`
- Assets needed: none
- Depends on: 2.3
- Done when: the toggle animates in under 600 ms; reduced motion swaps instantly; all text stays selectable and readable by screen readers.
- How to verify: About section, with and without reduced motion; CHECK.

### Step 8.2: Stats API plumbing and GitHub stats
- Status: [x] done
- Goal: The first Vercel function: live GitHub numbers and the contribution graph, fetched server-side and cached at the CDN (D3, D4).
- Builds: `api/stats/github.ts` (Web-standard `GET(request) → Response` handler; GraphQL contribution calendar when `GITHUB_TOKEN` is set, REST repos/stars/followers otherwise; `Cache-Control: s-maxage=3600, stale-while-revalidate=86400`; typed JSON or `{ ok: false }`), a small dev/preview plugin in `vite.config.ts` that serves `api/*` from the same handlers locally (no Vercel CLI login needed), `src/lib/stats.ts` (typed client fetchers)
- Assets needed: `GITHUB_TOKEN` env var from you (optional, read-only fine-grained token; local `.env.local` + Vercel; never `VITE_`-prefixed)
- Depends on: 2.9
- Done when: `/api/stats/github` returns data with and without the token; an upstream failure returns `{ ok: false }` with status 200 (the page never breaks); the token never appears in `dist/`.
- How to verify: `npm run dev`, open http://localhost:5173/api/stats/github; `grep -r ghp_ dist` finds nothing after a build; CHECK.

### Step 8.3: Codeforces stats function
- Status: [x] done
- Goal: Rating, max rating, rank and rating history (Two-Face's "swings") from the official API.
- Builds: `api/stats/codeforces.ts` (`user.info` + `user.rating`, same caching and failure shape as 8.2)
- Assets needed: none
- Depends on: 8.2
- Done when: handle `DarkKnight05` (read from data) returns the current rating and a history array; failure returns `{ ok: false }`.
- How to verify: http://localhost:5173/api/stats/codeforces; CHECK.

### Step 8.4: LeetCode stats function
- Status: [x] done
- Goal: Solved counts by difficulty and contest rating, fetched server-side from LeetCode's GraphQL endpoint (D3).
- Builds: `api/stats/leetcode.ts` (same caching; tolerant of schema changes, returning `{ ok: false }` on any surprise)
- Assets needed: none
- Depends on: 8.2
- Done when: handle `DarkKnight_05` returns easy/medium/hard solved counts; failure returns `{ ok: false }`.
- How to verify: http://localhost:5173/api/stats/leetcode; CHECK.

### Step 8.5: Rogues cards wired to live stats
- Status: [x] done
- Goal: The back of each poster shows live stats: a contribution mini-graph (Joker), solved puzzles (Riddler), a rating sparkline (Two-Face), and a profile link only (Penguin, LinkedIn has no public API).
- Builds: `src/components/sections/RoguesGallery.tsx` (fetches `/api/stats/*` after hydration when the section nears the viewport; skeleton backs meanwhile), `src/components/ui/{ContributionGraph,Sparkline}.tsx` (inline SVG, no chart library)
- Assets needed: none
- Depends on: 8.3, 8.4
- Done when: the prerendered cards show handles and links without JS; stats load only when the section is near; a failed source shows a "Signal lost" back with just the link.
- How to verify: `npm run build && npm run preview`, then the Rogues section; block `/api/stats/github` in DevTools to test the fallback; CHECK.

### Step 8.6: Poster tilt and flip polish
- Status: [x] done
- Goal: Pointer-tracking tilt and a smoother 3D flip on desktop.
- Builds: `src/components/ui/WantedPoster.tsx` (CSS transforms driven by pointer position; no WebGL)
- Assets needed: posters (1.26–1.29)
- Depends on: 8.5
- Done when: the tilt is ≤ 10°, eases back on leave, and is off for coarse pointers and reduced motion.
- How to verify: Rogues section on desktop and mobile emulation; CHECK.

---

## Phase 9: Footer: Light the Signal and contact form

### Step 9.1: Light the Signal animation
- Status: [x] done
- Goal: The button fires a mini Bat-Signal beam into the footer sky, then reveals the contact form.
- Builds: `src/components/sections/Footer.tsx` (SVG beam + emblem, CSS/GSAP, no WebGL)
- Assets needed: emblem (1.14)
- Depends on: 2.10, 1.14
- Done when: the animation is ≤ 1.2 s; focus moves to the first form field; reduced motion reveals the form instantly; the form is still reachable with JS off.
- How to verify: Footer: click and keyboard; JS disabled; CHECK.

### Step 9.2: Contact form submission
- Status: [~] built and tested with simulated Formspree replies; waiting on your real test message to arrive
- Goal: Working submission through Formspree (D2) with good states.
- Builds: `src/components/ui/ContactForm.tsx` (native POST to Formspree as the no-JS path; `fetch` enhancement with sending/success/error states, honeypot field, `aria-live` status); the Formspree endpoint lives in data as `profile.contactForm` (it is public in the HTML anyway, so no env var)
- Assets needed: Formspree form ID from you (goes into `profile.contactForm`)
- Depends on: 9.1
- Done when: a test message arrives in your inbox; invalid input is blocked with clear messages; the error state offers the email address as a fallback.
- How to verify: send a test message from `npm run dev`; submit empty and invalid fields; CHECK.

### Step 9.3: Footer links and credits
- Status: [x] done (built in 2.10; 9.3 checked it against the list below and made credit links external. No asset needs a credit yet: everything is original, OFL fonts or MIT icons, so the credits line stays hidden)
- Goal: Email, profile icons, résumé buttons, and an asset credits line for CC-BY models and textures.
- Builds: `src/components/sections/Footer.tsx`, credits list generated from a `credits` array in data
- Assets needed: résumé links awaiting user (1.33)
- Depends on: 9.2
- Done when: all links come from data; TODOs render as placeholders; credits appear only when the data lists them.
- How to verify: Footer; CHECK.

---

## Phase 10: Global polish

### Step 10.1: Loader: Batcomputer boot sequence
- Status: [x] done (progress from real milestones, not drei `useProgress`: the hero loads no files, and drei would pull three.js into the main chunk)
- Goal: A short boot-sequence overlay while the hero 3D chunk loads.
- Builds: `src/components/ui/Loader.tsx` (boot lines from `ui` data, tied to the actual load progress via drei `useProgress`)
- Assets needed: emblem (1.14)
- Depends on: 3.12
- Done when: it never blocks content for more than 2.5 s; it is skipped on repeat visits in the same session and under reduced motion; DOM content is in the HTML underneath (LCP is not the loader).
- How to verify: hard reload with DevTools "Fast 4G" throttling; reload again (skipped); CHECK.

### Step 10.2: Lenis smooth scroll
- Status: [x] done (Lenis on its own `autoRaf`: nothing uses ScrollTrigger, and everything reads the real window scroll, so there is nothing to sync and GSAP stays out of the main chunk)
- Goal: Smooth scrolling that stays in sync with GSAP ScrollTrigger and anchor links.
- Builds: `src/components/ui/SmoothScroll.tsx` (Lenis driven by `gsap.ticker`, `ScrollTrigger.update` on scroll, anchor handling, off for reduced motion and touch)
- Assets needed: none
- Depends on: 5.2
- Done when: the road (5.2), pinned sections and the skip link all still work; keyboard scrolling (Space/PgDn) works; there is no double-scroll on touch.
- How to verify: scroll the whole page with mouse wheel, keyboard and trackpad; CHECK.

### Step 10.3: Section transitions
- Status: [x] done (IntersectionObserver + CSS in `src/lib/motion.ts`, applied once in SectionShell; no ScrollTrigger, which nothing else uses)
- Goal: Consistent enter transitions between sections (fog wipe / fade-up) using the motion tokens.
- Builds: `src/lib/motion.ts` (one shared ScrollTrigger reveal helper), applied in each section
- Assets needed: none
- Depends on: 10.2
- Done when: every section reveals once with the same easing family; nothing starts hidden if JS fails (progressive enhancement); reduced motion shows everything immediately.
- How to verify: scroll the page; JS disabled; reduced motion; CHECK.

### Step 10.4: Sound toggle
- Status: [x] done
- Goal: An off-by-default toggle for rain ambience and thunder synced to lightning.
- Builds: `src/components/ui/SoundToggle.tsx` (store `sound`, persisted in `localStorage`, `aria-pressed`), wiring of 1.22/1.23 to the `lightning` event (3.10)
- Assets needed: rain (1.22), thunder (1.23)
- Depends on: 3.10, 1.23
- Done when: there is no audio until clicked; thunder follows a flash by a short random delay; audio pauses when the tab is hidden.
- How to verify: toggle on, wait for lightning, switch tabs; CHECK.

### Step 10.5: Bat cursor
- Status: [x] done (in `src/index.css`; the plan said `globals.css`, which this Vite project doesn't have)
- Goal: The custom bat cursor on fine-pointer devices.
- Builds: CSS `cursor: url(/cursor/bat.svg) x y, auto` in `globals.css`, scoped to `(pointer: fine)`; interactive elements keep `pointer`
- Assets needed: cursor (1.16)
- Depends on: 1.16
- Done when: the bat cursor shows on desktop; links and buttons still show a pointer; touch devices are unaffected. CSS only, no JS cursor follower.
- How to verify: desktop hover; mobile emulation; CHECK.

### Step 10.6: Konami easter egg
- Status: [x] done
- Goal: Typing ↑↑↓↓←→←→BA triggers a hidden moment (a bat swarm across the screen and a signal flicker).
- Builds: `src/components/ui/KonamiEgg.tsx` (key-sequence listener, lazy-loaded effect, copy from `ui` data)
- Assets needed: emblem (1.14)
- Depends on: 3.12
- Done when: the sequence triggers it once per press-through; it doesn't interfere with typing in the form; reduced motion gets a static toast instead.
- How to verify: type the sequence on the page and inside the form (no trigger there); CHECK.

---

## Phase 11: Performance and accessibility

### Step 11.1: Bundle audit
- Status: [x] done
- Goal: Measure and trim JS: initial route JS and each 3D chunk.
- Builds: fixes only (import narrowing, e.g. per-icon `simple-icons` imports and per-component drei imports)
- Assets needed: none
- Depends on: Phase 10
- Done when: initial JS (without 3D) ≤ 150 KB gzip; each 3D section chunk ≤ 350 KB gzip including three; budgets recorded in PROGRESS.md. Measured with `npx vite-bundle-visualizer` (run through npx, not added to `package.json`).
- How to verify: `npm run build` chunk table plus `npx vite-bundle-visualizer`.

### Step 11.2: Model and texture compression pass
- Status: [x] done (no models or textures ship: all 3D, textures and audio are procedural; every file is within budget)
- Goal: Compress every shipped model and texture to budget.
- Builds: re-run gltf-transform on supplied GLBs (meshopt + WebP textures, or KTX2 where it measurably wins); screenshots/posters checked against budgets
- Assets needed: whatever user assets have arrived
- Depends on: 11.1
- Done when: every row in ASSETS.md is within its size budget, or the overrun is justified in PROGRESS.md.
- How to verify: `ls -l public/models public/screens public/posters`; ASSETS.md budgets.

### Step 11.3: Adaptive quality
- Status: [x] done (drei `PerformanceMonitor` in every canvas; `AdaptiveDpr` left out: it only reacts to `performance.regress()`, which nothing here calls)
- Goal: drei `PerformanceMonitor` + `AdaptiveDpr` on every canvas, driving the quality tiers.
- Builds: `src/components/canvas/shared/LazyCanvas.tsx` (monitor → `useUI.quality`), tier rules (rain/instance counts, bloom on/off, DPR cap)
- Assets needed: none
- Depends on: 11.1
- Done when: with 6× CPU throttling the tier drops within about 3 s and fps recovers; there is no tier ping-pong (flip-flop limit).
- How to verify: DevTools Performance with CPU 6× slowdown; `?debug` shows the tier; CHECK.

### Step 11.4: Lazy loading and context audit
- Status: [x] done (audit passed; no fixes needed)
- Goal: Confirm only on-screen scenes exist and nothing loads early.
- Builds: fixes only
- Assets needed: none
- Depends on: 11.3
- Done when: at most 2 WebGL contexts are alive at any scroll position; each 3D chunk downloads only near its section; there are no "too many WebGL contexts" warnings after scrolling top-to-bottom three times.
- How to verify: scroll the page with DevTools console and Network open; CHECK.

### Step 11.5: Mobile hero video fallback
- Status: [x] done (captured with a headless-Chrome recorder script instead of a dev page; recipe in ASSETS.md)
- Goal: Mobile and reduced-motion visitors see a short pre-rendered loop of the real hero scene (PLAN §5).
- Builds: an 8 s seamless loop captured from our own scene (dev-only capture page using `canvas.captureStream` + `MediaRecorder`), encoded to `public/video/hero-loop.webm` + `.mp4`, plus poster `hero-poster.webp`; `<video muted playsinline loop>` in `Hero.tsx` (paused under reduced motion, poster only)
- Assets needed: hero loop video and poster (made by us from the procedural scene)
- Depends on: 3.12
- Done when: video ≤ 2.5 MB; it doesn't load on desktop; the poster shows instantly; no autoplay under reduced motion.
- How to verify: mobile emulation plus Network panel; reduced motion; CHECK.

### Step 11.6: Reduced-motion audit
- Status: [x] done (audit passed; no fixes needed)
- Goal: Every animation respects `prefers-reduced-motion`.
- Builds: fixes only
- Assets needed: none
- Depends on: 11.5
- Done when: with reduced motion on there is no parallax, auto-animation, lightning, flip spin or smooth scroll, and all content is still reachable.
- How to verify: DevTools Rendering → emulate reduced motion, then scroll the full page.

### Step 11.7: Accessibility audit
- Status: [x] done (Lighthouse 100 / 100, axe 0 violations with every 3D section live, keyboard walk clean; no fixes needed. NVDA pass left for you, see PROGRESS)
- Goal: Keyboard, screen reader, contrast and focus checks across the finished site.
- Builds: fixes only
- Assets needed: none
- Depends on: 11.6
- Done when: Lighthouse accessibility ≥ 95; every interactive 3D element has a DOM equivalent; focus order is logical; there are no `aria` errors.
- How to verify: `npx lighthouse <url> --only-categories=accessibility`; full keyboard pass; NVDA (Windows) quick pass.

### Step 11.8: SEO and social tags
- Status: [x] done (card is `public/og.jpg`, not `og.png`: JPEG fits the 150 KB budget, PNG didn't; robots.txt and sitemap.xml are written at build time from `ui.meta.url`)
- Goal: Search and link previews that show the real site.
- Builds: `index.html` meta filled from data by the 0.5 plugin (description, canonical `https://rupam-mahato-portfolio.vercel.app/` per D11, Open Graph + Twitter tags, JSON-LD `Person`), `public/og.png` (1200×630, exported once from the styleguide canvas), `public/sitemap.xml`, `public/robots.txt`
- Assets needed: OG image (made by us from the emblem and name)
- Depends on: 11.7
- Done when: `/og.png`, `/sitemap.xml` and `/robots.txt` are served; all meta tags are present in the built `dist/index.html` (not injected by JS); JSON-LD validates; `styleguide.html` is not in `dist/`.
- How to verify: `npm run build && npm run preview`, open those URLs; view source for the meta tags; paste the JSON-LD into validator.schema.org.

### Step 11.9: Lighthouse pass
- Status: [x] done (desktop 99, mobile 93–94; a11y, best practices, SEO 100 everywhere)
- Goal: Hit the targets on a production build.
- Builds: fixes only
- Assets needed: none
- Depends on: 11.8
- Done when: desktop Performance ≥ 80 (PLAN §5), Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95; mobile Performance ≥ 70; scores recorded in PROGRESS.md.
- How to verify: `npm run build && npm run preview`, then `npx lighthouse http://localhost:4173 --preset=desktop --view` and the mobile default.

### Step 11.10: Real-device pass (phones and tablets)
- Status: [ ] todo
- Goal: Test the finished site on real hardware, not just emulation.
- Builds: fixes only
- Assets needed: your phone (and a tablet if you have one)
- Depends on: 11.9
- Done when: on a real phone, every section is readable and tappable in portrait and landscape, with no 3D chunk downloaded and smooth native scrolling; on a tablet, the 3D sections run smoothly at medium quality and every hover effect works by tap; rotating the device mid-page doesn't break layout or scroll position.
- How to verify: `npm run build && npm run preview -- --host`, open the network URL on each device; RESPONSIVE check list.

---

## Phase 12: Launch

### Step 12.1: TODO sweep
- Status: [ ] blocked on you: Membition screenshot (1.32) and Membition GitHub URL (Formspree done 2026-12-16)
- Goal: Every TODO in the data is filled or consciously left as a placeholder.
- Builds: `src/data/portfolio.ts` updates from your inputs; PLAN.md Decisions and Open items updated
- Assets needed: everything still marked "awaiting user" in ASSETS.md
- Depends on: 11.10
- Done when: `node scripts/list-todos.ts` prints nothing, or only items you approve shipping as placeholders.
- How to verify: run the script; read through the site.

### Step 12.2: Preview deployment
- Status: [x] done (in practice: `dark-knight-v2` has been pushed after each step since Phase 1; the Vite build, `/api/stats/*` and live stats verified on production 2026-12-16; the form waits on 9.2)
- Goal: Push `dark-knight-v2` so Vercel builds a preview.
- Builds: `git push -u origin dark-knight-v2`; `GITHUB_TOKEN` env var added by you to the `rupam-mahato-portfolio` Vercel project for Preview and Production
- Assets needed: none
- Depends on: 12.1
- Done when: the `rupam-mahato-portfolio` project builds the branch with the **Vite** preset (taken from `vercel.json`, so the project's Next.js setting for `main` is untouched); the preview URL loads; `/api/stats/*`, live stats and the form work there. (The second project, `rupam-portfolio`, will also build previews; that's harmless.)
- How to verify: the Vercel dashboard deployment for `dark-knight-v2`; open the preview URL on desktop, phone and tablet.

### Step 12.3: Your review
- Status: [ ] todo
- Goal: You review the preview; feedback becomes fix steps 12.3a, 12.3b, …
- Builds: fixes as listed
- Assets needed: none
- Depends on: 12.2
- Done when: you approve the preview for launch.
- How to verify: your sign-off in PROGRESS.md.

### Step 12.4: Merge to main
- Status: [x] done (in practice: at your request `main` has been fast-forwarded to `dark-knight-v2` after each step, so production already serves v2; the batch from 11.1 on is still to be pushed)
- Goal: Ship it: merge `dark-knight-v2` into `main` (method chosen with you then: a GitHub PR or a local merge and push).
- Builds: merge commit on `main`
- Assets needed: none
- Depends on: 12.3
- Done when: `main` equals the approved preview commit; the Vercel production build succeeds as Vite with no dashboard change (the preset comes from `vercel.json`).
- How to verify: the Vercel production deployment is green; `git log origin/main -1`.

### Step 12.5: Verify production
- Status: [~] mostly done 2026-12-16 (live v2, files, meta, stats, Lighthouse all verified; the form waits on 9.2, and a real link-unfurl check is yours)
- Goal: Confirm the live domain serves v2 correctly, with a rollback ready.
- Builds: none (checks only). Rollback is Vercel "Instant Rollback" to the previous production deployment, or redeploying tag `v1-old-portfolio`.
- Assets needed: none
- Depends on: 12.4
- Done when: https://rupam-mahato-portfolio.vercel.app/ loads v2 over HTTPS; OG preview renders in a link unfurl; the form delivers; stats load; Lighthouse on the live URL matches 11.9.
- How to verify: open https://rupam-mahato-portfolio.vercel.app/ in a private window; send a test message; check an OG debugger; run `npx lighthouse https://rupam-mahato-portfolio.vercel.app/ --preset=desktop`.
