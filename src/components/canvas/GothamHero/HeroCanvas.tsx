import { Stats } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useState } from 'react'
import { useUI } from '../../../store/useUI.ts'
import AdaptiveQuality from '../shared/AdaptiveQuality.tsx'
import BatSignal from './BatSignal.tsx'
import CameraRig from './CameraRig.tsx'
import City from './City.tsx'
import CloudDeck from './CloudDeck.tsx'
import Lightning from './Lightning.tsx'
import PostFX from './PostFX.tsx'
import Rain from './Rain.tsx'
import Rooftop from './Rooftop.tsx'
import Searchlights from './Searchlights.tsx'
import Sky, { FOG } from './Sky.tsx'

const debug = new URLSearchParams(location.search).has('debug')

// The Gotham rooftop scene behind the hero (Phase 3). Lazy chunk: three.js and everything below load only here.
export default function HeroCanvas() {
  const quality = useUI((s) => s.quality)
  const [ready, setReady] = useState(false)
  return (
    <Canvas
      shadows="percentage"
      dpr={quality === 'high' ? [1, 1.5] : 1}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      camera={{ position: [0, 42, 0], fov: 50, near: 0.1, far: 2500 }}
      onCreated={(state) => {
        setReady(true)
        requestAnimationFrame(() => useUI.getState().set({ heroReady: true })) // first frame is on screen
        if (import.meta.env.DEV) (window as unknown as { __r3f: unknown }).__r3f = state // for scripted checks
      }}
      className={`transition-opacity duration-(--duration-slow) ${ready ? 'opacity-100' : 'opacity-0'}`}
    >
      <color attach="background" args={[FOG]} />
      <fogExp2 attach="fog" args={[FOG, 0.0021]} />
      <CameraRig />
      <Sky />
      <Lightning />
      <CloudDeck />
      <Rain />
      <Searchlights />
      <Rooftop />
      <BatSignal />
      <hemisphereLight args={['#3a4a66', '#0a0c10', 0.9]} />
      <City />
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.1, -800]}>
        <planeGeometry args={[4000, 2000]} />
        <meshBasicMaterial color="#06080b" />
      </mesh>
      <PostFX />
      {debug && <Stats />}
      <AdaptiveQuality />
    </Canvas>
  )
}
