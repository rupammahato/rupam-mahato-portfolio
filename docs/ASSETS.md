# Assets

One row per asset. Status: `todo` · `in progress` · `done` · `placeholder` (stand-in shipped) · `awaiting user` (you supply the file) · `skipped`.
"Procedural" means it is generated in code at runtime and no file ships. Size budgets are for what the browser downloads (gzip for code, file size for binaries).

## Fonts

| Name | Used in | Source | License | File path | Size budget | Status |
|---|---|---|---|---|---|---|
| Montserrat (headings) | headings, hero name | Google Fonts, variable woff2 self-hosted | OFL 1.1 | `public/fonts/` + `@font-face` in `src/index.css` | ≤ 45 KB (latin, variable) · actual 37.9 KB | done (0.4) |
| Inter (body/UI) | all body and UI text | Google Fonts, variable woff2 self-hosted | OFL 1.1 | `public/fonts/` | ≤ 50 KB (latin, variable) · actual 48.4 KB | done (0.4) |
| JetBrains Mono (mono) | stats, Batcomputer, dossier labels, loader | Google Fonts, variable woff2 self-hosted | OFL 1.1 | `public/fonts/` | ≤ 45 KB (latin, variable; raised from 40, not preloaded) · actual 40.4 KB | done (0.4) |

## Brand and emblem

| Name | Used in | Source | License | File path | Size budget | Status |
|---|---|---|---|---|---|---|
| Original bat emblem | Bat-Signal gobo, favicon, loader, cursor, buckle, footer | original (designed in 1.14), not the DC logo | own | `src/lib/emblem.ts`, `public/emblem.svg` | ≤ 2 KB · actual 0.3 KB path, 0.4 KB svg | done (1.14, approved) |
| Favicon / app icon | browser tab, home screen | generated from emblem (PNG exported from the styleguide) | own | `public/favicon.svg`, `public/apple-touch-icon.png` | ≤ 3 KB svg, ≤ 10 KB png · actual 0.4 KB svg, 4.0 KB png | done (1.15) |
| Bat cursor | desktop cursor | original, from emblem | own | `public/cursor/bat.svg` | ≤ 1.5 KB · actual 0.5 KB, hotspot 16 16 | done (1.16); live site-wide (10.5) |
| OG / social image | link previews | made by us: emblem, name, title and location (from `ui.meta` / `profile`) over a landscape frame of our hero scene, rendered in headless Chrome with the site's fonts | own | `public/og.jpg` (1200×630; JPEG, not the planned PNG: the rainy frame is 96 KB as JPEG vs 197 KB as the best PNG under budget) | ≤ 150 KB · actual 95.9 KB | done (11.8) |

## Tech logos and glyphs

| Name | Used in | Source | License | File path | Size budget | Status |
|---|---|---|---|---|---|---|
| Brand logos (Python, TS, React, Next.js, Node, Docker, …) | Skills, case files, projects, Rogues | `simple-icons` npm (per-icon imports) | CC0 1.0 (brand marks remain their owners') | `node_modules/simple-icons` (41 named imports in `src/lib/icons.ts`) | ≤ 1 KB per icon used | done (1.1) |
| Devicon fallbacks: AWS, LinkedIn, OAuth 2.0 (from the 1.1 audit) | Skills, Rogues (LinkedIn) | Devicon, individual SVGs (AWS `original`, LinkedIn `original`, OAuth `plain`); SVGO-minified; dark fills recoloured to `text` #E8EAED | MIT, (c) 2015 konpa (credit comment kept in each file) | `public/icons/devicon/*.svg` | ≤ 4 KB each · actual AWS 1.7 KB, LinkedIn 0.5 KB, OAuth 3.2 KB | done (1.2) |
| Glyph: SQL | Skills | original (3-band cylinder + query chevron, `fog`) | own | `src/lib/glyphs.ts` | ≤ 1 KB · actual 0.2 KB | done (1.3) |
| Glyph: Recharts | Skills | original (4 bars + dotted line series, `sodium`) | own | `src/lib/glyphs.ts` | ≤ 1 KB · actual 0.4 KB | done (1.4) |
| Glyph: RAG | Skills | original (document stack + arrow into a spark, `fog`) | own | `src/lib/glyphs.ts` | ≤ 1 KB · actual 0.3 KB | done (1.5) |
| Glyph: Wireframing | Skills | original (browser window + layout blocks, `sodium`) | own | `src/lib/glyphs.ts` | ≤ 1 KB · actual 0.5 KB | done (1.6) |
| Glyph: User Flows | Skills | original (start node branching to two screens, `sodium`) | own | `src/lib/glyphs.ts` | ≤ 1 KB · actual 0.4 KB | done (1.7) |
| Glyph: BRD Authoring | Skills | original (document with sections + pen nib, `sodium`) | own | `src/lib/glyphs.ts` | ≤ 1 KB · actual 0.5 KB | done (1.8) |
| Glyph: Requirements Traceability | Skills | original (two linked columns of rows, `sodium`) | own | `src/lib/glyphs.ts` | ≤ 1 KB · actual 0.9 KB | done (1.9) |
| Glyph: Unit-Economics Modeling | Skills | original (ringed coin with a rising arrow cut out of its face, `sodium`) | own | `src/lib/glyphs.ts` | ≤ 1 KB · actual 0.3 KB | done (1.10) |
| Glyph: OAuth 2.0 | Skills | not needed: Devicon has it (1.2) | n/a | n/a | n/a | skipped (1.11) |
| Glyph: bcrypt | Skills | original (padlock with a slanted `#` cut out of the body, `fog`) | own | `src/lib/glyphs.ts` | ≤ 1 KB · actual 0.5 KB | done (1.12) |
| Glyphs for unresolved brands: microsoftexcel, openai, pinecone, llamaindex, microsoftclarity | Skills, case files, projects | original motifs (not the brand logos), from the 1.1 audit | own | `src/lib/glyphs.ts` | ≤ 1 KB each | 1.13a done (Excel, `fog`, 0.5 KB); 1.13b done (OpenAI API: chat bubble with a spark, `text`, 0.2 KB); 1.13c done (Pinecone: shingle-scale cone, `fog`, 0.3 KB); 1.13d done (LlamaIndex: tabbed document stack, `fog`, 0.4 KB); 1.13e done (Microsoft Clarity: cursor with a heat ring, `sodium`, 0.2 KB) · all done |

## Procedural textures and shaders (code, no files)

| Name | Used in | Source | License | File path | Size budget | Status |
|---|---|---|---|---|---|---|
| Signal gobo texture | Bat-Signal projection | procedural (canvas from emblem) | own | `src/lib/textures/gobo.ts` | 0 KB shipped · 512² GPU | done (1.17) |
| Cloud sprite | hero cloud deck | procedural (canvas noise), replaces drei's CDN texture | own | `src/lib/textures/cloud.ts` | 0 KB shipped · 256² GPU | done (1.18) |
| Project screen placeholder | Batcomputer screens, project cards | procedural (canvas + DOM twin) | own | `src/lib/textures/screenPlaceholder.ts`, `src/components/ui/ScreenPlaceholder.tsx` | 0 KB shipped | done (1.19) |
| City skyline (instanced) | hero, road backdrop | procedural | own | `src/components/canvas/GothamHero/City.tsx` | ≤ 3 KB code | todo (3.2) |
| Window shader | city | procedural GLSL | own | `src/shaders/windows.ts` | ≤ 3 KB | todo (3.3) |
| Fog + cloud deck | hero | procedural (`FogExp2` + drei `<Clouds>`) | own / MIT (drei) | `src/components/canvas/GothamHero/CloudDeck.tsx` | ≤ 2 KB code | todo (3.4) |
| Rain streaks | hero | procedural GLSL, instanced | own | `src/shaders/rain.ts` | ≤ 2 KB | todo (3.5) |
| Signal beam | hero | drei volumetric `SpotLight` | MIT (drei) | `src/components/canvas/GothamHero/BatSignal.tsx` | ≤ 2 KB code | todo (3.6) |
| Searchlight cones | hero | procedural, additive meshes | own | `src/components/canvas/GothamHero/Searchlights.tsx` | ≤ 1 KB | todo (3.7) |
| Rooftop & ledge | hero | procedural primitives | own | `src/components/canvas/GothamHero/Rooftop.tsx` | ≤ 2 KB | todo (3.9) |
| Cape wind shader | figure cape | procedural GLSL | own | `src/shaders/cape.ts` | ≤ 1 KB | todo (3.9) |
| CRT/scanline shader | Batcomputer screens | procedural GLSL | own | `src/shaders/crt.ts` | ≤ 2 KB | done (4.3) |
| Decorative screen textures | Batcomputer side and top screens | procedural (canvas, seeded) | own | `src/lib/textures/screenDecor.ts` | 0 KB shipped | done (4.2) |
| Batcave rock & stalactites | Batcomputer | procedural, instanced | own | `src/components/canvas/Batcomputer/CaveBackdrop.tsx` | ≤ 2 KB · scene chunk 2.3 KB gzip | done (4.1) |
| Road + lane-line shader | Experience road | procedural (curve + GLSL) | own | `src/shaders/road.ts` | ≤ 2 KB | done (5.1) |
| Utility belt + pouches | Skills | procedural primitives, emblem extruded from `lib/emblem.ts` | own | `src/components/canvas/UtilityBelt/*` | ≤ 3 KB of code · chunk 12.1 kB gzip incl. SVGLoader | done (6.1) |
| Strap webbing texture | belt strap (colour + bump) | procedural canvas | own | `src/lib/textures/strap.ts` | 0 KB shipped · 256×128 GPU | done (6.1) |
| Display cases + trophies | Trophy Room | procedural primitives, fake glass (`shaders/glass.ts`) | own | `src/components/canvas/TrophyRoom/*` | ≤ 3 KB · chunk 2.6 kB gzip | done (7.1 cases, 7.2 trophies) |
| Wanted-poster placeholder | Rogues Gallery | original CSS/SVG design | own | `src/components/ui/WantedPoster.tsx` | ≤ 2 KB | todo (2.9) |

## Audio (procedural, D6)

| Name | Used in | Source | License | File path | Size budget | Status |
|---|---|---|---|---|---|---|
| Rain ambience | sound toggle | procedural Web Audio | own | `src/lib/audio/rain.ts` | 0 KB shipped | done (1.22) |
| Thunder | lightning sync | procedural Web Audio | own | `src/lib/audio/thunder.ts` | 0 KB shipped | done (1.23) |

## Video

| Name | Used in | Source | License | File path | Size budget | Status |
|---|---|---|---|---|---|---|
| Hero loop (phones without 3D) | hero fallback | captured from our own procedural scene | own | `public/video/hero-loop.webm`, `.mp4` | ≤ 2.5 MB each · actual 1.92 MB WebM (VP9), 1.88 MB MP4 (H.264); 720×1280, 8 s, 30 fps | done (11.5) |
| Hero poster frame (portrait) | video poster; poster-only under reduced motion / Save-Data | the loop's first frame | own | `public/video/hero-poster.webp` | ≤ 120 KB · actual 29.9 KB | done (11.5) |
| Hero poster frame (landscape) | same, on wide screens (e.g. a desktop with reduced motion) | a 1600×900 frame of the same scene | own | `public/video/hero-poster-wide.webp` | ≤ 120 KB · actual 68.0 KB | done (11.5) |

**Remaking the loop** (if the hero scene changes): with `npm run preview` running, record the hero canvas in headless Chrome at a 720×1280 viewport, DPR 1.5, `?quality=high`, for about 24 s. Use `canvas.captureStream(30)` + `MediaRecorder`, VP9 at 20 Mbps, with Chrome flags `--use-angle=d3d11 --enable-gpu --ignore-gpu-blocklist`. Then cut it into a seamless loop with ffmpeg: take 14–22 s; cross-fade its last second (22–23 s) into the first (14–15 s); scale to 720×1280 at 30 fps. Encode it:
- WebM: two-pass `libvpx-vp9 -b:v 2000k -maxrate 2400k -cpu-used 1`.
- MP4: two-pass `libx264 -preset veryslow -b:v 2050k -maxrate 2500k -movflags +faststart`.
- Posters: `libwebp -quality 72`.

Check: the seam (last → first frame) should score the same PSNR as an ordinary frame step; ours is 32.7 vs 32.6 dB.

## Realistic assets made or sourced by me (free, original)

Your decision (2026-12-11): no paid or licensed assets. I build these or use free CC0 / CC-BY sources (CC-BY credited in the footer); designs are original and inspired by the theme, never copies of DC characters, the Batmobile or logos.

| Name | Used in | Source | License | File path | Size budget | Status |
|---|---|---|---|---|---|---|
| Caped figure model | hero ledge | built by me in code: posed capsule and ellipsoid body, procedural cloth cape | own | `src/components/canvas/GothamHero/Figure.tsx` (no file to download) | about 11k triangles, 0 bytes of assets | done (1.24) |
| Armoured car model | Experience road | built by me in code: lofted gunmetal hull with wheel arches, smoked-glass canopy, lathe tyres, spoked rims, light bars | own | `src/components/canvas/Batmobile/Car.tsx`, `carBody.ts` (no file to download) | about 10k triangles, 0 bytes of assets | done (1.25) |
| Joker poster | Rogues: GitHub | made by me: aged wanted poster, worn joker card with a cracked grin | own | `public/posters/joker.webp` | ≤ 150 KB (800×1100) · actual 136.9 KB | done (1.26) |
| Riddler poster | Rogues: LeetCode | made by me: crime-scene photo of a green question mark spray-painted on a brick wall | own | `public/posters/riddler.webp` | ≤ 150 KB · actual 145.8 KB | done (1.27) |
| Two-Face poster | Rogues: Codeforces | made by me: close-up of an original coin with embossed scales, one half scorched and gouged, beside a spent match | own | `public/posters/two-face.webp` | ≤ 150 KB · actual 144.9 KB | done (1.28) |
| Penguin poster | Rogues: LinkedIn | made by me: open umbrella in the rain under a street lamp, a cracked monocle hanging from its crook | own | `public/posters/penguin.webp` | ≤ 150 KB · actual 141.4 KB | done (1.29) |

## Awaiting user (placeholders ship until supplied)

| Name | Used in | Source | License | File path | Size budget | Status |
|---|---|---|---|---|---|---|
| Screenshot: Consistent Hashing LB | Batcomputer, project card | **you** (1600×1000) | own | `public/screens/consistent-hashing-lb.webp` | ≤ 250 KB · actual 19.5 KB (+ 8.5 KB phone) | done (1.30) |
| Screenshot: Megalith Website | Batcomputer, project card | **you** | own | `public/screens/megalith-website.webp` | ≤ 250 KB · actual 84.5 KB (+ 35.8 KB phone) | done (1.31) |
| Screenshot: Membition Chatbot | Batcomputer, project card | **you** | own | `public/screens/membition-chatbot.webp` | ≤ 250 KB | placeholder (1.19) → awaiting user (1.32) |
| Résumé links (Tech, Product) | footer | **you**: URLs | own | `profile.resumes` in data | n/a (external) | awaiting user (1.33) |
| `GITHUB_TOKEN` (optional) | `/api/stats/github` contribution graph | **you**: read-only fine-grained token, no scopes beyond public read | n/a | `.env.local` (git-ignored) + Vercel env var; never `VITE_`-prefixed | n/a | optional (8.2): without it the endpoint serves repos, stars, followers and no graph |
