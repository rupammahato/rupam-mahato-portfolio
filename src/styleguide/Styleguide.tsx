// Dev-only token and asset gallery (see main.tsx). Later steps add panels here.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import type { Object3D } from 'three'
import Car from '../components/canvas/Batmobile/Car.tsx'
import Figure from '../components/canvas/GothamHero/Figure.tsx'
import ExternalLink from '../components/ui/ExternalLink.tsx'
import Placeholder from '../components/ui/Placeholder.tsx'
import ScreenPlaceholder from '../components/ui/ScreenPlaceholder.tsx'
import ContributionGraph from '../components/ui/ContributionGraph.tsx'
import Sparkline from '../components/ui/Sparkline.tsx'
import StatBlock from '../components/ui/StatBlock.tsx'
import TechList from '../components/ui/TechList.tsx'
import TechIcon from '../components/ui/TechIcon.tsx'
import { experience, profile, profiles, projects, ui } from '../data/portfolio.ts'
import { contrast } from '../lib/color.ts'
import { token } from '../lib/token.ts'
import * as rain from '../lib/audio/rain.ts'
import * as thunder from '../lib/audio/thunder.ts'
import { emblem } from '../lib/emblem.ts'
import { cloudTextureUrl } from '../lib/textures/cloud.ts'
import { goboTexture } from '../lib/textures/gobo.ts'
import { drawPoster, posterSymbols, posterWebp, type PosterSymbol } from '../lib/textures/poster.ts'
import { screenPlaceholderTexture } from '../lib/textures/screenPlaceholder.ts'
import { glyphs } from '../lib/glyphs.ts'
import { resolveIcon, usedIcons } from '../lib/icons.ts'

// Class names are written out in full so Tailwind generates them.
const backgrounds = [
  { name: 'night', cls: 'bg-night' },
  { name: 'surface', cls: 'bg-surface' },
  { name: 'raised', cls: 'bg-raised' },
]
const foregrounds = [
  { name: 'text', cls: 'text-text', min: 4.5 },
  { name: 'muted', cls: 'text-muted', min: 4.5 },
  { name: 'signal', cls: 'text-signal', min: 4.5 },
  { name: 'sodium', cls: 'text-sodium', min: 4.5 },
  { name: 'fog', cls: 'text-fog', min: 4.5 },
  { name: 'evidence', cls: 'text-evidence', min: 4.5 },
  { name: 'control', cls: 'text-control', min: 3 },
  { name: 'line', cls: 'text-line', min: 0 },
]

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4 border-t border-line py-10">
      <h2 className="text-kicker font-mono uppercase text-muted">{title}</h2>
      {children}
    </section>
  )
}

function Palette() {
  return (
    <Panel title="Palette: Gotham Noir">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {[...backgrounds, ...foregrounds].map(({ name }) => (
          <div key={name} className="rounded-card border border-line bg-surface p-2">
            <div className="h-14 rounded-control border border-line" style={{ background: token(name) }} />
            <p className="mt-2 text-sm">{name}</p>
            <p className="font-mono text-xs text-muted">{token(name)}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {backgrounds.map((bg) => (
          <div key={bg.name} className={`${bg.cls} rounded-card border border-line p-4`}>
            <p className="mb-3 font-mono text-xs text-muted">on {bg.name}</p>
            <ul className="space-y-1">
              {foregrounds.map((fg) => {
                const ratio = contrast(token(fg.name), token(bg.name))
                const pass = fg.min === 0 || ratio >= fg.min
                return (
                  <li key={fg.name} className="flex items-baseline justify-between gap-4">
                    <span className={fg.cls}>{fg.name} sample text</span>
                    <span className={`font-mono text-xs ${pass ? 'text-muted' : 'text-evidence'}`}>
                      {ratio.toFixed(2)}
                      {fg.min ? ` / ${fg.min}` : ' deco'}
                      {pass ? '' : ' FAIL'}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <span className="rounded-control bg-signal px-4 py-2 font-semibold text-night">night on signal</span>
        <span className="rounded-control border border-control px-4 py-2 text-muted">control border</span>
        <a href="#palette">fog link</a>
      </div>
    </Panel>
  )
}

function Typography() {
  return (
    <Panel title="Type">
      <p className="text-kicker font-mono uppercase text-signal">Kicker / Projects</p>
      <p className="font-display text-display">Rupam Mahato</p>
      <p className="font-display text-title">The Batcomputer</p>
      {(['text-xl', 'text-lg', 'text-base', 'text-sm'] as const).map((size) => (
        <p key={size} className={`${size} max-w-prose`}>
          <span className="font-mono text-xs text-muted">{size} · Inter </span>
          Built a UK payroll bureau SLA engine from scratch: task state machine, working-day-aware nightly scan.
        </p>
      ))}
      <p className="font-mono text-sm text-sodium">JetBrains Mono · 1.6ms latency · 19.66% keys remapped · 0123456789</p>
      <div className="grid gap-2 sm:grid-cols-3">
        {[
          { label: 'Montserrat', cls: 'font-display' },
          { label: 'Inter', cls: 'font-sans' },
          { label: 'JetBrains Mono', cls: 'font-mono' },
        ].map(({ label, cls }) => (
          <div key={label} className={`${cls} rounded-card bg-surface p-4`}>
            <p className="font-normal">{label} 400</p>
            <p className="font-semibold">{label} 600</p>
            <p className="font-extrabold">{label} 800</p>
          </div>
        ))}
      </div>
    </Panel>
  )
}

function SpaceAndShape() {
  return (
    <Panel title="Spacing, radius, shadow, motion">
      <div className="flex flex-wrap items-end gap-4">
        {[1, 2, 4, 6, 8, 12, 16].map((n) => (
          <div key={n} className="text-center">
            <div className="bg-fog" style={{ width: `calc(var(--spacing) * ${n})`, height: `calc(var(--spacing) * ${n})` }} />
            <p className="mt-1 font-mono text-xs text-muted">{n * 4}px</p>
          </div>
        ))}
        <div className="text-center">
          <div className="h-4 bg-sodium" style={{ width: 'var(--spacing-section)' }} />
          <p className="mt-1 font-mono text-xs text-muted">section</p>
        </div>
        <div className="text-center">
          <div className="h-4 bg-sodium" style={{ width: 'var(--spacing-gutter)' }} />
          <p className="mt-1 font-mono text-xs text-muted">gutter</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-6">
        <div className="rounded-card bg-surface p-6 shadow-card">card · radius-card · shadow-card</div>
        <div className="rounded-control bg-raised p-6 shadow-signal">control · shadow-signal</div>
        <button
          type="button"
          className="rounded-control bg-raised px-6 py-3 transition-transform duration-(--duration-base) ease-noir hover:-translate-y-1 hover:bg-signal hover:text-night"
        >
          Hover: ease-noir, duration-base
        </button>
      </div>
    </Panel>
  )
}

// The emblem in the three ways it is used: on the signal ellipse, as a projector gobo, and small.
function Emblem() {
  const bat = (fill: string) => <path fill={fill} d={emblem.path} />
  return (
    <Panel title="Emblem (original)">
      <div className="flex flex-wrap items-center gap-8">
        <svg width={360} viewBox="-20 -18 160 100" role="img" aria-label="Emblem on the signal">
          <ellipse cx={60} cy={32} rx={78} ry={48} className="fill-signal" />
          {bat('var(--color-night)')}
        </svg>
        <svg width={360} viewBox="-20 -18 160 100" role="img" aria-label="Emblem as a gobo">
          <defs>
            <radialGradient id="gobo-edge">
              <stop offset="0.8" stopColor="white" />
              <stop offset="1" stopColor="white" stopOpacity={0} />
            </radialGradient>
          </defs>
          <ellipse cx={60} cy={32} rx={78} ry={48} fill="url(#gobo-edge)" />
          {bat('black')}
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-6">
        {[16, 24, 32, 64].map((size) => (
          <div key={size} className="flex items-center gap-2">
            <span className="font-mono text-xs text-muted">{size}px</span>
            <svg width={size} viewBox={emblem.viewBox} role="img" aria-label={`Emblem at ${size} px`}>
              {bat('var(--color-text)')}
            </svg>
            <svg width={size} viewBox="-20 -18 160 100" aria-hidden>
              <ellipse cx={60} cy={32} rx={78} ry={48} className="fill-signal" />
              {bat('var(--color-night)')}
            </svg>
          </div>
        ))}
      </div>
    </Panel>
  )
}

// 180×180 home-screen icon drawn on a canvas from the emblem. "Export PNG" saves it; commit it as public/apple-touch-icon.png.
function drawAppIcon() {
  const size = 180
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = token('night')
  ctx.fillRect(0, 0, size, size)
  const scale = 1.1 // bat 120 units wide → 132 px, centred on its vertical middle (y ≈ 30.5)
  ctx.translate((size - 120 * scale) / 2, size / 2 - 30.5 * scale)
  ctx.scale(scale, scale)
  ctx.fillStyle = token('signal')
  ctx.fill(new Path2D(emblem.path))
  return canvas.toDataURL('image/png')
}

function AppIcons() {
  const [png] = useState(drawAppIcon)
  return (
    <Panel title="App icons">
      <div className="flex flex-wrap items-end gap-6">
        <img id="apple-touch-icon" src={png} width={180} height={180} alt="Home-screen icon, 180 px" />
        <img src="/favicon.svg" width={32} height={32} alt="Favicon, 32 px" />
        <img src="/favicon.svg" width={16} height={16} alt="Favicon, 16 px" />
        <a href={png} download="apple-touch-icon.png" className="font-mono text-sm text-signal underline">
          Export PNG
        </a>
      </div>
    </Panel>
  )
}

// Bat cursor (public/cursor/bat.svg, 32×32, hotspot at its centre 16 16). Hover both areas; 10.5 applies it site-wide.
function Cursor() {
  const areas = [
    { name: 'night', cls: 'bg-night border border-line' },
    { name: 'signal', cls: 'bg-signal' },
  ]
  return (
    <Panel title="Cursor">
      <div className="flex flex-wrap items-center gap-6">
        {areas.map((a) => (
          <div
            key={a.name}
            className={`grid h-32 w-56 place-items-center rounded-card ${a.cls}`}
            style={{ cursor: 'url(/cursor/bat.svg) 16 16, auto' }}
          >
            <img src="/cursor/bat.svg" width={32} height={32} alt={`Bat cursor on ${a.name}`} />
          </div>
        ))}
        <img src="/cursor/bat.svg" width={128} height={128} alt="Bat cursor, 4× preview" />
      </div>
    </Panel>
  )
}

// The Bat-Signal projection mask (src/lib/textures/gobo.ts), shown from the cached texture's own canvas.
function Gobo() {
  const [preview] = useState(() => ({
    src: (goboTexture().image as HTMLCanvasElement).toDataURL(),
    cached: goboTexture() === goboTexture(),
  }))
  return (
    <Panel title="Signal gobo (procedural)">
      <div className="flex flex-wrap items-end gap-6">
        <img src={preview.src} width={512} height={512} alt="Gobo texture, 512 px" className="max-w-full" />
        <p className="font-mono text-xs text-muted">512² canvas · cached: {preview.cached ? 'yes' : 'no'}</p>
      </div>
    </Panel>
  )
}

// The cloud puff (src/lib/textures/cloud.ts) alone, and 20 overlapping sprites to check it layers without edges.
function CloudPuff() {
  const layered = useRef<HTMLCanvasElement>(null)
  const url = cloudTextureUrl()
  useEffect(() => {
    const ctx = layered.current?.getContext('2d')
    const img = new Image()
    img.src = url
    img.decode().then(() => {
      if (!ctx) return
      let seed = 3
      const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
      for (let i = 0; i < 20; i++) {
        const size = 140 + rand() * 160
        ctx.globalAlpha = 0.35 + rand() * 0.3
        ctx.drawImage(img, rand() * 560 - size / 2 + 40, rand() * 220 - size / 2 + 60, size, size)
      }
    })
  }, [url])
  return (
    <Panel title="Cloud puff (procedural)">
      <div className="flex flex-wrap items-end gap-6">
        <img src={url} width={256} height={256} alt="Cloud puff, 256 px" className="bg-night" />
        <canvas ref={layered} width={640} height={340} className="max-w-full bg-surface" aria-label="20 layered puffs" />
      </div>
    </Panel>
  )
}

// Each project's placeholder screen: the canvas texture (left) next to its DOM twin (right), to check they match.
function ScreenPlaceholders() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    document.fonts.ready.then(() => setReady(true))
  }, [])
  return (
    <Panel title="Screen placeholders">
      {projects.map((p) => (
        <div key={p.id} className="grid gap-4 sm:grid-cols-2">
          <img
            src={ready ? (screenPlaceholderTexture(p).image as HTMLCanvasElement).toDataURL() : undefined}
            alt={`${p.title} placeholder texture`}
            className="w-full rounded-card"
            style={{ aspectRatio: 16 / 10 }}
          />
          <ScreenPlaceholder id={p.id} title={p.title} />
        </div>
      ))}
    </Panel>
  )
}

// Small 3D slot for the primitive placeholders (1.20+): each on a ledge, against a lit "sky", at hero distance.
const triangles = (root: Object3D) => {
  let n = 0
  root.traverse((o) => {
    const g = (o as { geometry?: { index: { count: number } | null; attributes: { position: { count: number } } } }).geometry
    if (g) n += (g.index ? g.index.count : g.attributes.position.count) / 3
  })
  return n
}

function Placeholders3D() {
  const [tris, setTris] = useState({ figure: 0, car: 0 })
  const count = (key: keyof typeof tris) => (g: Object3D | null) => {
    if (!g) return
    const n = triangles(g)
    setTris((t) => (t[key] === n ? t : { ...t, [key]: n })) // same state bails out, so a fresh ref fn can't loop
  }
  const slots = [
    { key: 'figure' as const, budget: 15000, camera: [2.2, 1.4, 4.5], look: 0.6, ground: [4, 0.5, 1.2] },
    { key: 'car' as const, budget: 12000, camera: [-4.5, 2.4, 7], look: 0.5, ground: [9, 0.5, 4] },
  ]
  return (
    <Panel title="3D figure and car">
      <div className="grid gap-4 md:grid-cols-2">
        {slots.map((s) => (
          <div key={s.key} className="space-y-2">
            <div className="h-72 overflow-hidden rounded-card border border-line">
              <Canvas
                camera={{ position: s.camera as [number, number, number], fov: 35 }}
                onCreated={({ camera }) => camera.lookAt(0, s.look, 0)}
              >
                <color attach="background" args={[token('line')]} />
                <hemisphereLight args={[token('fog'), token('night'), 1.2]} />
                <directionalLight position={[3, 4, 2]} intensity={1} />
                <mesh position={[0, -0.25, 0]}>
                  <boxGeometry args={s.ground as [number, number, number]} />
                  <meshStandardMaterial color={token('control')} roughness={1} />
                </mesh>
                {s.key === 'figure' ? <Figure ref={count('figure')} /> : <Car ref={count('car')} />}
              </Canvas>
            </div>
            <p className="font-mono text-xs text-muted">
              {s.key === 'figure' ? 'Figure' : 'Car'}: {tris[s.key]} triangles (budget {s.budget})
            </p>
          </div>
        ))}
      </div>
    </Panel>
  )
}

// Procedural sound (src/lib/audio). Nothing plays and no AudioContext exists until the button is clicked.
function Sound() {
  const [on, setOn] = useState(false)
  const [peak, setPeak] = useState<number>()
  const [strikes, setStrikes] = useState<{ peak: number; seconds: number }[]>()
  useEffect(() => {
    rain.measurePeak().then(setPeak)
    thunder.measure().then(setStrikes)
  }, [])
  const limit = peak === undefined ? undefined : peak * 2 // rain peak + 6 dB
  const toggle = () => {
    if (rain.playing()) rain.stop()
    else rain.start()
    setOn(rain.playing())
  }
  return (
    <Panel title="Sound (procedural)">
      <div className="flex flex-wrap items-center gap-6">
        <button
          type="button"
          onClick={toggle}
          aria-pressed={on}
          className="rounded-control border border-line px-4 py-2 font-mono text-sm text-text hover:border-signal"
        >
          {on ? 'Stop rain' : 'Play rain'}
        </button>
        <p className="font-mono text-xs text-muted">
          offline peak (4 s):{' '}
          <span id="rain-peak">{peak === undefined ? '…' : `${peak.toFixed(3)} (${(20 * Math.log10(peak)).toFixed(1)} dBFS)`}</span>
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {[
          { label: 'Thunder: overhead', distance: 0 },
          { label: 'Thunder: mid', distance: 0.5 },
          { label: 'Thunder: far', distance: 1 },
        ].map((t) => (
          <button
            key={t.label}
            type="button"
            onClick={() => thunder.play(t.distance)}
            className="rounded-control border border-line px-4 py-2 font-mono text-sm text-text hover:border-signal"
          >
            {t.label}
          </button>
        ))}
      </div>
      <p id="thunder-check" className="font-mono text-xs text-muted">
        5 offline overhead strikes (peak / length):{' '}
        {strikes?.map((s) => `${s.peak.toFixed(3)} / ${s.seconds.toFixed(1)} s`).join(' · ') ?? '…'}
        {strikes && limit !== undefined && (
          <> · max {Math.max(...strikes.map((s) => s.peak)).toFixed(3)} vs limit {limit.toFixed(3)} (rain + 6 dB)</>
        )}
      </p>
    </Panel>
  )
}

// Sample year of contributions for the graph (8.5): the live one needs GITHUB_TOKEN, so it isn't otherwise visible.
const sampleDays = Array.from({ length: 365 }, (_, i) => ({
  date: new Date(Date.UTC(2025, 11, 12) + i * 86_400_000).toISOString().slice(0, 10),
  count: (i * 7919) % 11 < 4 ? 0 : (i * 31) % 9,
}))

// Shared DOM primitives (2.1) with real data, plus TODO values to show the placeholders.
function Primitives() {
  const project = projects[0]
  return (
    <Panel title="Primitives">
      <div className="space-y-6">
        <TechList slugs={experience[1].stack} label="Stack" />
        <dl className="grid grid-cols-3 gap-6">
          {project.stats.map((s) => (
            <StatBlock key={s.label} {...s} />
          ))}
        </dl>
        <p>
          Email: <Placeholder value={profile.email} /> · Real value: <Placeholder value={profile.name} />
        </p>
        <Placeholder value="TODO" kind="block" />
        <div className="grid max-w-md grid-cols-2 gap-6">
          <ContributionGraph days={sampleDays} />
          <Sparkline values={[498, 806, 1079, 1252, 1342, 1391, 1451]} label="Rating history sample" />
        </div>
        <p className="flex flex-wrap gap-6">
          <ExternalLink href={profiles[0].url}>{profiles[0].platform}</ExternalLink>
          <ExternalLink href={project.github ?? 'TODO'}>GitHub</ExternalLink>
        </p>
      </div>
    </Panel>
  )
}

// Each glyph at 20/32/48 px between brand logos, to check it reads and matches their weight.
function Glyphs() {
  const neighbours = ['python', 'postgresql', 'docker']
  return (
    <Panel title="Glyphs (original)">
      {Object.keys(glyphs).map((slug) => (
        <div key={slug} className="space-y-3">
          <p className="font-mono text-xs text-muted">{slug}</p>
          {[20, 32, 48].map((size) => (
            <div key={size} className="flex flex-wrap items-center gap-4">
              <span className="w-10 font-mono text-xs text-muted">{size}px</span>
              {[neighbours[0], slug, neighbours[1], slug, neighbours[2]].map((s, i) => (
                <TechIcon key={i} slug={s} size={size} />
              ))}
            </div>
          ))}
        </div>
      ))}
    </Panel>
  )
}

function Icons() {
  const rows = [...usedIcons()]
    .map(([slug, { name }]) => ({ slug, name, source: resolveIcon(slug).source }))
    .sort((a, b) => a.source.localeCompare(b.source) || a.name.localeCompare(b.name))
  return (
    <Panel title={`Icons (${rows.length} slugs from data)`}>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {rows.map(({ slug, name, source }) => (
          <li key={slug} className="flex items-center gap-3 rounded-card border border-line bg-surface p-3">
            <TechIcon slug={slug} name={name} size={32} />
            <div className="min-w-0">
              <p className="truncate text-sm">{name}</p>
              <p className={`font-mono text-xs ${source === 'monogram' ? 'text-evidence' : 'text-muted'}`}>{source}</p>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

export default function Styleguide() {
  return (
    <main className="mx-auto max-w-content px-gutter py-12" id="palette">
      <h1 className="text-title">Styleguide</h1>
      <p className="text-muted">Dev only. Tokens live in src/index.css.</p>
      <Palette />
      <Typography />
      <SpaceAndShape />
      <Primitives />
      <Posters />
      <Emblem />
      <AppIcons />
      <Cursor />
      <Gobo />
      <CloudPuff />
      <ScreenPlaceholders />
      <Placeholders3D />
      <Sound />
      <Glyphs />
      <Icons />
    </main>
  )
}

// Wanted posters (1.26–1.29): drawn from the content file's words once the fonts load. "Export" saves the WebP (highest
// quality under 150 KB); commit it as public/posters/<villain>.webp. Re-export if a villain, platform or label changes.
function Posters() {
  const [posters, setPosters] = useState<{ key: string; url: string; kb: number }[]>([])
  useEffect(() => {
    let live = true
    Promise.all(['900 100px Montserrat', '800 19px Montserrat', '600 30px "JetBrains Mono"'].map((f) => document.fonts.load(f))).then(() => {
      if (!live) return
      setPosters(
        profiles.flatMap((p, i) => {
          const key = p.villain.toLowerCase()
          if (!(key in posterSymbols)) return []
          const text = { headline: ui.rogues.wanted, name: p.villain, alias: `${ui.rogues.alias} ${p.platform}` }
          const url = posterWebp(drawPoster(key as PosterSymbol, text, 1260 + i))
          return [{ key, url, kb: Math.round((url.length * 0.75) / 1024) }]
        }),
      )
    })
    return () => {
      live = false
    }
  }, [])
  return (
    <Panel title="Wanted posters (canvas)">
      <div className="flex flex-wrap gap-6">
        {posters.map((p) => (
          <figure key={p.key} className="space-y-2">
            <img id={`poster-${p.key}`} src={p.url} width={400} height={550} alt={`${p.key} poster`} />
            <figcaption className="font-mono text-sm text-muted">
              {p.key}.webp · {p.kb} KB ·{' '}
              <a href={p.url} download={`${p.key}.webp`} className="text-signal underline">
                Export
              </a>
            </figcaption>
          </figure>
        ))}
      </div>
    </Panel>
  )
}
