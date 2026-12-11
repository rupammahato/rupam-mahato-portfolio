import { Stats } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useState } from 'react'
import { useUI } from '../../../store/useUI.ts'

const NIGHT = '#0a0c10'
const debug = new URLSearchParams(location.search).has('debug')

// The Gotham rooftop scene behind the hero (Phase 3). Lazy chunk: three.js and everything below load only here.
export default function HeroCanvas() {
  const quality = useUI((s) => s.quality)
  const [ready, setReady] = useState(false)
  return (
    <Canvas
      dpr={quality === 'high' ? [1, 1.5] : 1}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      camera={{ position: [0, 42, 0], fov: 50, near: 0.1, far: 2000 }}
      onCreated={() => setReady(true)}
      className={`transition-opacity duration-(--duration-slow) ${ready ? 'opacity-100' : 'opacity-0'}`}
    >
      <color attach="background" args={[NIGHT]} />
      {debug && <Stats />}
    </Canvas>
  )
}
