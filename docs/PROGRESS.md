# Progress log

Newest first. One entry per step: date · step · what changed · what I need from you.

## 2026-12-11 · Part 2: build plan written
- Added `docs/BUILD_PLAN.md` (108 steps across Phases 0–12), `docs/ASSETS.md`, `docs/COMPONENTS.md` and this log.
- **Need from you:** answers to decisions D1–D12 at the top of BUILD_PLAN.md (or "go" to accept the recommendations), then "go".

## 2026-12-11 · Part 1: repo reset
- Tagged old site `v1-old-portfolio` (= `main` @ `7ee2c1a`) and pushed the tag. Created `dark-knight-v2` from `main`.
- Deployment: Vercel Git integration, no config files in the repo. Two Vercel projects deploy `main`: `rupam-mahato-portfolio` and `rupam-portfolio`.
- Deleted all old files (old résumé/project PDFs included, as you asked). `redesign/interactive` stays local-only.
- Scaffolded Next.js 16.5.1 (App Router, TS, Tailwind v4, ESLint, `src/`, npm; previously pnpm). Build and lint pass.
- Commit: `chore: reset repo for dark-knight v2`.

## Open TODOs from the data file
- `profile.email`: contact email
- `profiles[LinkedIn].handle` / `.url`
- `projects[*].github` (all 3), `projects[*].live` (Megalith, Membition)
- `projects[*].screenshot`: 3 screenshots
- `profile.resumes`: you'll provide links
