import { Stats } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useState } from 'react'
import { useUI } from '../../../store/useUI.ts'
import City from './City.tsx'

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
      camera={{ position: [0, 42, 0], rotation: [0.06, 0, 0], fov: 50, near: 0.1, far: 2500 }}
      onCreated={(state) => {
        setReady(true)
        if (import.meta.env.DEV) (window as unknown as { __r3f: unknown }).__r3f = state // for scripted checks
      }}
      className={`transition-opacity duration-(--duration-slow) ${ready ? 'opacity-100' : 'opacity-0'}`}
    >
      <color attach="background" args={[NIGHT]} />
      <hemisphereLight args={['#3a4a66', '#0a0c10', 0.9]} />
      <City />
      {debug && <Stats />}
    </Canvas>
  )
}
