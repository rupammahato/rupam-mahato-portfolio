# Components

One row per component. Type: **3D canvas** (R3F, lazy chunk, mounts after hydration) · **DOM** (section or section part, prerendered into `index.html`) · **UI** (shared building block). Status mirrors BUILD_PLAN.md.

## App shell and shared

| Name | Type | Props | Data it reads | Built in step | Status |
|---|---|---|---|---|---|
| `index.html` + meta plugin (`vite.config.ts`) | DOM | n/a | `ui.meta.title`, `profile.oneLiner` (OG, JSON-LD in 11.8) | 0.5, 11.8 | done (0.5 part) |
| `App` (`src/App.tsx`) | DOM | none | `ui` (section titles, skip link), `profile.name` | 0.5 | done |
| `entry-server` + prerender script | DOM (build time) | n/a | renders `App` | 2.11 | done |
| `Styleguide` (`styleguide.html` → `src/styleguide/Styleguide.tsx`, dev only, never built) | DOM | none | tokens now; assets and primitives as they land | 0.4 | done (grows each step) |
| `SectionShell` | DOM | `id`, `kicker`, `title`, `children?` | `ui.sections` (via App) | 0.5, 10.3 | done (4.1's `backdrop` slot removed in 4.4; 10.3: reveals once on scroll-in via `useReveal`) |
| `SiteNav` (sticky header + phone/tablet menu) | UI | none | `ui.sections` | 2.10a | done |
| `TechIcon` | UI | `slug`, `name?` (defaults to the logo title), `size?` (24) | icon registry (`src/lib/icons.ts`, `glyphs.ts`) | 1.1 | done |
| `ScreenPlaceholder` | UI | `id`, `title` | `projects[].id`, `projects[].title`, `ui.placeholder` | 1.19 | done |
| `TechList` | UI | `slugs`, `label`, `size?` | `skills` (slug → name) | 2.1 | done |
| `StatBlock` | UI | `value`, `label` | `*.stats`, `headlineStat` | 2.1 | done |
| `Placeholder` | UI | `value`, `kind?` | any TODO value | 2.1 | done |
| `Typewriter` | UI | `phrases` | `profile.roles` (via Hero) | 3.12 | done |
| `ExternalLink` | UI | `href`, `children`, `className?` | URLs in data | 2.1 | done |
| `StatCounter` | UI | `value`, `suffix`, `label` | `counters` | 2.3 | done |
| `WantedPoster` | UI | `profile`, `stats?` | `profiles` | 2.9 | done (printed poster when `profile.poster` is set, 1.26; placeholder otherwise) |
| `ContactForm` | UI | none | `ui`, `profile.email`, `profile.contactForm` | 2.10, 9.2 | done (background send with states, honeypot, email fallback) |
| `ContributionGraph` | UI | `weeks` | GitHub stats | 8.5 | todo |
| `Sparkline` | UI | `points` | Codeforces rating history | 8.5 | todo |
| `Loader` | UI | none | `ui.boot` | 10.1 | done |
| `SmoothScroll` | UI | none | none (reads `pointer: fine` and `prefers-reduced-motion` itself) | 10.2 | done |
| `SoundToggle` | UI | none | `useUI.sound`, `ui.nav.sound` | 10.4 | done (in SiteNav, after hydration) |
| `KonamiEgg` | UI | none | `ui.easterEgg` | 10.6 | done (swarm in lazy `BatSwarm.tsx`) |
| `useUI` store (`src/store/useUI.ts`) | UI (state) | n/a | n/a | 3.1, 4.4 (`selectedProject`, `focusedProject`) | done |
| `LazyCanvas` | 3D canvas (wrapper) | `scene: () => import(...)`, `className` | `useUI` (quality, webgl) | 3.1, 11.3, 11.9 (error boundary → non-3D site) | done (3.1) |

## DOM sections (content-first, also the fallback)

| Name | Type | Props | Data it reads | Built in step | Status |
|---|---|---|---|---|---|
| `Hero` | DOM | none | `profile`, `useUI.reducedMotion`, `wants3D` (video fallback) | 2.2, 3.12, 11.5 | done |
| `WayneFile` | DOM | none | `profile`, `education`, `coursework`, `about`, `counters`, `profiles` | 2.3, 8.1 | done (8.1: stamp, typed toggle; CSS, no GSAP) |
| `CaseFileCard` | DOM | `caseFile`, `variant?` | `experience[]` | 2.4 | done |
| `CaseFiles` (evidence board) | DOM | none | `experience` | 2.5, 5.5 | done (road on capable devices, evidence board otherwise) |
| `ProjectCard` (+ exported `ProjectDetails`: `project`, `id`, `headingRef?`) | DOM | `project` | `projects[]` | 2.6, 4.5 | done |
| `Projects` | DOM | none | `projects`, `ui.projects.open/back`, `useUI` | 2.6, 4.4, 4.6 | done (3D Batcomputer on capable devices, cards otherwise) |
| `ProjectPanel` | DOM | `project`, `onClose`, `headingRef` | `projects[]`, `ui.projects.back` | 4.5 | done |
| `Skills` | DOM | none | `skills` | 2.7, 6.2, 6.4 | done (6.4: belt only on capable devices over the always-present grid; `aria-live` pouch announcement) |
| `TrophyCard` | DOM | `trophy` | `trophies[]` | 2.8 | done |
| `TrophyRoom` | DOM | none | `trophies` | 2.8, 7.1, 7.3 | done (3D gallery + story panel + mirror buttons on capable devices, else the 2.8 grid) |
| `RoguesGallery` | DOM (stats fetched from `/api/stats/*` after hydration) | none | `profiles`, live stats | 2.9, 8.5 | done (8.5: live backs, skeletons, Signal lost) |
| `ContributionGraph` | UI (inline SVG) | `days`, `weeks` | `/api/stats/github` contributions | 8.5 | done |
| `Sparkline` | UI (inline SVG) | `values`, `label` | `/api/stats/codeforces` history | 8.5 | done |
| `Footer` | DOM | none | `profile`, `profiles`, `ui`, `credits` | 2.10, 9.1, 9.3 | done (9.1: Light the Signal reveals the form; 9.3: links and credits checked) |

## 3D: Gotham Hero

| Name | Type | Props | Data it reads | Built in step | Status |
|---|---|---|---|---|---|
| `HeroCanvas` | 3D canvas | none | `useUI` | 3.1, 11.9 (shader warm-up) | done (3.1) |
| `City` | 3D canvas | `lots?` (the hero skyline by default) | `useUI.quality` | 3.2, 3.3, 5.1 | done |
| `CloudDeck` | 3D canvas | none | cloud sprite | 3.4 | done |
| `Rain` | 3D canvas | `count?` | `useUI.quality` | 3.5 | done |
| `BatSignal` | 3D canvas | none | gobo texture | 3.6 | done |
| `Searchlights` | 3D canvas | none | none | 3.7 | done |
| `PostFX` | 3D canvas | none | `useUI.quality` | 3.8 | done |
| `Rooftop` | 3D canvas | none | none | 3.9 | done (with cape wind shader) |
| `Figure` | 3D canvas | group props (`position`, `ref`, …) | none (built in code) | 1.20, 3.9, 1.24 | done (replaced `FigurePlaceholder`) |
| `Lightning` | 3D canvas | none (dispatches a `lightning` window event) | `useUI.reducedMotion` | 3.10 | done |
| `CameraRig` | 3D canvas | none | `useUI.reducedMotion` | 3.11 | done |

## 3D: Batcomputer (Projects)

| Name | Type | Props | Data it reads | Built in step | Status |
|---|---|---|---|---|---|
| `BatcomputerCanvas` | 3D canvas | none (selection via `useUI`) | `useUI.quality`, `projects` | 4.1–4.6 | done |
| `CaveBackdrop` | 3D canvas | none | `useUI.quality` | 4.1 | done |
| `MonitorWall` | 3D canvas | none for now (`selectedId` in 4.4) | `projects` (one main screen each) | 4.2 | done (4.2) |
| `Monitor` | 3D canvas | `width`, `height`, `map`, `active?` (focused screen, set by 4.4) + group props | texture from the wall | 4.2, 4.3 | done |
| `BatcomputerControls` | 3D canvas | none | `useUI.selectedProject`, `projects` (camera poses from `layout.ts`) | 4.4, 4.6 (entry) | done |

## 3D: Batmobile road (Experience)

| Name | Type | Props | Data it reads | Built in step | Status |
|---|---|---|---|---|---|
| `RoadCanvas` | 3D canvas | none (progress read from the pinned track) | `experience` (checkpoint count/type) | 5.1–5.4 | done |
| `Drive` | 3D canvas | none | scroll position of `[data-road-track]` | 5.2 | done (car, chase camera, headlights, lamp lights) |
| `Checkpoints` | 3D canvas | none | `experience` (one gate each; `type` picks the R&D gate) | 5.3, 5.4 | done |
| `Road` | 3D canvas | none (path from `track.ts`) | none | 5.1 | done |
| `StreetLamps` | 3D canvas | none (positions from `track.ts`) | none | 5.1 | done |
| `Car` (replaced `BatmobilePlaceholder`) | 3D canvas | group props (`position`, `ref`, …) | none (shell lofted in `carBody.ts`) | 1.21, 5.2, 1.25 | done |

## 3D: Utility Belt (Skills)

| Name | Type | Props | Data it reads | Built in step | Status |
|---|---|---|---|---|---|
| `BeltCanvas` | 3D canvas | none | `skills`, `useUI.activeCategory` | 6.1 | done (6.1) |
| `Belt` | 3D canvas | none (layout from `layout.ts`) | `skills` keys | 6.1 | done |
| `Pouch` | 3D canvas | group props, `open`, `onSelect` | `skills[category]` | 6.1, 6.2 | done (lid opens, peeks on hover) |
| `LogoChip` | 3D canvas | `slug`, `name`, `out`, `delay`, `from`, `to` | icon registry via `logoShapes.ts` (cached per slug) | 6.3 | done |

## 3D: Trophy Room

| Name | Type | Props | Data it reads | Built in step | Status |
|---|---|---|---|---|---|
| `TrophyCanvas` | 3D canvas | none (`useUI.activeTrophy`) | `trophies` | 7.1, 7.3 | done |
| `DisplayCase` | 3D canvas | group props, `lit`, `onSelect`, trophy as children | `trophies[]` | 7.1, 7.3 | done (lamp fades up when lit) |
| `Trophy` | 3D canvas | `kind` | `trophies[].kind` | 7.2 | done (cup, shield, medal, star) |
