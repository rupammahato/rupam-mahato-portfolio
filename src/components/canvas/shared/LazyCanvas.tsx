import { Component, lazy, Suspense, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { wants3D, watchCapability, webglFailed } from '../../../lib/capability.ts'
import { useHydrated } from '../../../lib/useHydrated.ts'
import { useUI } from '../../../store/useUI.ts'

const debug = typeof location !== 'undefined' && new URLSearchParams(location.search).has('debug')

// `?debug` (11.3): the current quality tier, top right of each live scene.
function QualityBadge() {
  const quality = useUI((s) => s.quality)
  return <span data-quality={quality} className="absolute top-2 right-2 z-10 rounded-control bg-night/80 px-2 py-1 font-mono text-xs text-signal">{quality}</span>
}

// A scene that throws (no WebGL context, a failed chunk) must not take the page down: drop to the non-3D site.
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  componentDidCatch = (error: unknown) => {
    console.warn('3D scene failed, using the non-3D site:', error)
    webglFailed()
  }
  render = () => (this.state.failed ? null : this.props.children)
}

type Props = { scene: () => Promise<{ default: ComponentType }>; className?: string }

// A 3D scene behind a section (3.1). Renders nothing in the prerender and the hydration pass; afterwards it downloads
// and mounts the scene chunk only on capable devices (D15) while the wrapper is near the viewport (D12), and unmounts
// it again when it scrolls away.
export default function LazyCanvas({ scene, className = '' }: Props) {
  const hydrated = useHydrated()
  const capable = useUI(wants3D)
  const [Scene] = useState(() => lazy(scene))
  const box = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)

  useEffect(watchCapability, [])

  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '25% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [hydrated]) // the wrapper only exists once hydrated

  if (!hydrated) return null
  return (
    <div ref={box} aria-hidden="true" className={className}>
      {debug && capable && inView && <QualityBadge />}
      {capable && inView && (
        <SceneBoundary>
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </SceneBoundary>
      )}
    </div>
  )
}
