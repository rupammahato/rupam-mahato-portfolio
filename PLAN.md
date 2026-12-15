# Rupam Mahato — "The Dark Knight" Portfolio: Plan & Flow

Living context file for the build. Update the **Decisions** and **Open items** sections as we go.

---

## 1. Concept

A night in Gotham told through scroll: start on a rooftop under the Bat-Signal → move through the city → descend into the Batcave → end by "lighting the signal" to make contact.
Everything should *show* rather than read like a resume: interactive 3D, animated cards, real logos instead of text labels.

Nice coincidence to lean into: Rupam's competitive-programming handles are **DarkKnight_05** (LeetCode) and **DarkKnight05** (Codeforces).

---

## 2. Tech stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | Vite + React + TypeScript | Next.js only if SEO/blog is wanted later |
| 3D | three.js + @react-three/fiber + @react-three/drei | |
| Post-FX | @react-three/postprocessing (+ postprocessing) | Selective bloom, vignette, noise/film grain |
| Scroll & motion | GSAP + ScrollTrigger + SplitText, Lenis | GSAP fully free incl. plugins since Apr 30 2025 |
| State | Zustand | current section, sound on/off, quality tier |
| Styling | Tailwind CSS | |
| Icons | Devicon (colored originals) + Simple Icons + react-icons | LinkedIn was removed from Simple Icons (v14) → use react-icons/Devicon for it |
| Contact | EmailJS or Formspree | no backend needed |
| Hosting | Vercel / Netlify + custom domain | |

---

## 3. Site flow (section order)

1. **Hero — Gotham Rooftop**
2. **About — The Wayne File**
3. **Experience — Case Files / Batmobile Road**
4. **Projects — The Batcomputer**
5. **Skills — Utility Belt / Gadget Lab**
6. **Trophy Room — Leadership & Achievements** (added after resumes: Megalith, DataQuest, IIT Bombay, Hero CoLabs)
7. **Profiles — Rogues Gallery**
8. **Footer — Light the Signal**

Rationale: recruiters look for experience & projects first; villains/profiles are the fun payoff near the end.

---

## 4. Section specs

### 4.1 Hero — Gotham Rooftop (full 3D)
- **City**: procedural skyline with one `InstancedMesh` (thousands of boxes) + shader for randomly lit, flickering windows. Light, original, tunable. No heavy downloaded Gotham model.
- **Atmosphere**: exponential fog, drei `<Clouds>`, instanced rain streaks, random lightning flash (ambient intensity spike), distant searchlights.
- **Bat-Signal**: drei volumetric `<SpotLight>` with `useDepthBuffer()` for soft beam in fog; emblem projected onto clouds via `SpotLight.map` (gobo texture). Emblem = original bat silhouette (designed by us) or user-supplied asset.
- **Glow**: selective bloom (`Selection` / `Select`) on windows, signal, beam only.
- **Figure on ledge**: realistic, original caped vigilante (not Batman's likeness) via `useGLTF`, made by Claude from a free CC0/CC-BY base or built from scratch; never paid assets or game rips (user decision 2026-12-11). Cape: subtle vertex-shader wind wobble.
- **Camera**: slow idle drift + mouse parallax.
- **DOM overlay**: name (SplitText reveal), cycling roles (typewriter), one-liner, scroll cue.

### 4.2 About — The Wayne File
- Classified-dossier card with a **Bruce Wayne ⇄ Batman toggle**:
  - *Wayne mode* (formal): IIT Kharagpur dual degree (B.Tech Civil + M.Tech Env. Engg & Mgmt, 2027), Jamshedpur, what I build.
  - *Batman mode* (fun): engineer + product brain, founding-engineer story, fest leadership, competitive programming alias.
- Small stat counters (internships, projects, colleges reached, etc.).

### 4.3 Experience — Case Files
- **Option A (desktop)**: Batmobile drives along a road curve driven by drei `ScrollControls` / `useScroll` offset; each internship is a checkpoint that pops a "Case File".
- **Option B (mobile / fallback)**: evidence board — pinned case-file cards connected with red string.
- Card: company, role, dates, one-line "objective", 3 impact bullets, tech chips (logos).
- Zyke (Founding Engineer) shown as a special "Wayne Enterprises R&D" style card.

### 4.4 Projects — The Batcomputer
- Batcave wall of monitors; each screen = project screenshot as texture (`useTexture`) + CRT/scanline shader.
- Click → camera flies in (drei `CameraControls`), side panel with: what it does, key numbers, tech logos, **Live ↗** and **GitHub ↗**.
- Optional cave entry fly-through (Theatre.js + R3F pattern).

### 4.5 Skills — Utility Belt / Gadget Lab
- 3D utility belt; each pouch = a category; hover pops out colored tech logos with a "charge" meter.
- Alt: logos as floating holograms (drei `<Float>` + `<Decal>`) orbiting a workbench, draggable.
- Category tabs: Languages · Frontend · Backend · Databases · Cloud & DevOps · AI/ML · Product & Analytics · Tools.
- **Original logos only, no text labels** (tooltip shows name on hover for accessibility).

### 4.6 Trophy Room — Leadership & Achievements
- Glass display cases in the cave: Megalith (Core Team Head / Steering Committee), DataQuest (founded), IIT Bombay Action Plan finalist, Hero CoLabs 2nd runner-up. Hover lights the case and shows the story + numbers.

### 4.7 Profiles — Rogues Gallery
- Villain "wanted poster" cards, 3D flip on hover → platform logo + live stats.
  - GitHub → **Joker** (green contribution graph) — GitHub REST API
  - LeetCode → **Riddler** (puzzles) — community LeetCode GraphQL proxy
  - Codeforces → **Two-Face** (rating swings) — official `codeforces.com/api/user.info`
  - LinkedIn → **Penguin** (businessman / networking)
- Villain art = realistic original "wanted" posters made by Claude, each built around a symbol (card, question mark, coin, umbrella), not character likenesses.

### 4.8 Footer — Light the Signal
- Button fires a mini bat-signal → opens contact form (EmailJS/Formspree).
- Email, profile icons, résumé download (Tech + Product versions).

### 4.9 Extras
- Loader styled as Batcomputer boot sequence.
- Rain/thunder ambient sound toggle (royalty-free, not the film score).
- Konami-code easter egg, bat-shaped cursor.

---

## 5. Performance & accessibility
- Models: `gltf-transform` (Draco/meshopt), textures KTX2, `gltfjsx` for components.
- drei `PerformanceMonitor` + `AdaptiveDpr`; quality tiers in Zustand.
- Lazy-load each 3D section with `Suspense`; don't render off-screen scenes.
- Mobile + `prefers-reduced-motion`: hero → pre-rendered video loop; flat cards elsewhere.
- All content in **one data file** (`src/data/portfolio.ts`) — content edits never touch 3D code.
- Lighthouse target: Perf ≥ 80 desktop, all text readable without WebGL.

## 6. Proposed folder structure
```
src/
  data/portfolio.ts          # all content (see portfolio-data.ts)
  store/useUI.ts             # zustand
  components/
    canvas/                  # R3F scenes
      GothamHero/ (City, Rain, Clouds, BatSignal, Figure)
      Batmobile/
      Batcomputer/
      UtilityBelt/
      TrophyRoom/
    sections/                # DOM sections (About, CaseFiles, Rogues, Footer)
    ui/                      # Loader, Cursor, SoundToggle, TechIcon
  shaders/                   # windows, rain, crt
public/screens  public/posters  public/fonts  public/icons  public/cursor   (no models, textures or audio files: all procedural)
```

## 7. Build order
1. Scaffold + data file + DOM-only version of every section (works without WebGL)
2. Hero scene (city, fog, signal, bloom, overlay text)
3. Projects Batcomputer
4. Experience (case files → then Batmobile road)
5. Skills belt, Trophy room, Rogues gallery
6. Footer + contact, loader, sound, easter eggs
7. Performance pass, mobile fallback, deploy

## 8. IP / assets note
Batman, the bat emblem and villains are DC/Warner Bros. IP. Personal non-commercial fan portfolio is common but: no paid or user-supplied licensed assets (user decision 2026-12-11): Claude makes every asset or uses free CC0 / CC-BY sources (CC-BY credited in the footer), never game rips. Designs are original and inspired by the theme (figure, car, villain posters, bat emblem), never copies of DC characters, the Batmobile or logos.

---

## 9. Decisions log
- 2026-12-11: Headline includes product management alongside technical roles.
- 2026-12-11: Skills = union of Tech + Product resumes.
- 2026-12-11: Added Trophy Room section for leadership & competitions.
- 2026-12-11: Framework = Vite (React + TS, Tailwind v4, oxlint), content prerendered into index.html at build; hosted on Vercel (`vercel.json` framework: vite). Production URL https://rupam-mahato-portfolio.vercel.app/.
- 2026-12-11: Contact via Formspree. Live stats via our own Vercel functions (`api/stats/*`, CDN-cached hourly), not a community proxy; optional `GITHUB_TOKEN` for the contribution graph.
- 2026-12-11: Experience road driven by GSAP ScrollTrigger (not drei ScrollControls). Theatre.js dropped. Sound is procedural Web Audio. Skill tabs use the data file's 9 keys. Fonts: Montserrat (headings) / Inter (body) / JetBrains Mono (data). Palette "Gotham Noir": night #0A0C10, surface #12161D, raised #1A1F28, text #E8EAED, muted #9AA3AF, signal #F5C518, sodium #FFB347, fog #7FA7C9, evidence #EF5B5F (table in docs/BUILD_PLAN.md). One lazily mounted canvas per 3D section. Full list: docs/BUILD_PLAN.md "Decisions".

## 10. Open items (need from Rupam)
- [ ] Email to show in footer / contact form
- [ ] LinkedIn URL
- [ ] Live links + GitHub repo links for: Consistent Hashing LB, Megalith Website, Membition Chatbot (and Zyke if public)
- [ ] Screenshots of each project (1600×1000 ideal)
- [ ] Choice of 3D figure / Batmobile / villain art (or go with stylized originals)
- [ ] Approve headline + one-liner (see portfolio-data.ts)
- [x] Domain name preference: https://rupam-mahato-portfolio.vercel.app/
- [ ] Formspree form ID (contact form)
- [ ] Optional: read-only GitHub token for the contribution graph (set in Vercel, never in the repo)
