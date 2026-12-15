import { Stats } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import { WebGLRenderTarget } from 'three'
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

// Shader warm-up (11.9): compile every material before the first frame with compileAsync, which uses the
// KHR_parallel_shader_compile extension to wait without blocking. Otherwise the first render stalls the main thread
// while the GPU driver compiles (about 700 ms on Lighthouse's software GPU). Without the extension it resolves at
// once and the first frame compiles as before. With post-processing on, the scene is drawn into the composer's
// render target, and three.js builds different shader variants for a render target (no tone mapping, linear
// output), so the warm-up binds one too or it would compile variants the first frame never uses.
function Warmup({ onDone }: { onDone: () => void }) {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  useEffect(() => {
    let live = true
    const target = useUI.getState().quality === 'low' ? null : new WebGLRenderTarget(1, 1) // PostFX is off at low
    const previous = gl.getRenderTarget()
    gl.setRenderTarget(target)
    const compiled = gl.compileAsync(scene, camera) // compiles synchronously here, then polls until linked
    gl.setRenderTarget(previous)
    compiled
      .catch(() => {}) // a failed warm-up only means the first frame compiles instead
      .then(() => {
        target?.dispose()
        if (live) onDone()
      })
    return () => {
      live = false
    }
  }, [gl, scene, camera, onDone])
  return null
}

const firstFrame = () => requestAnimationFrame(() => useUI.getState().set({ heroReady: true })) // frame is on screen

// The Gotham rooftop scene behind the hero (Phase 3). Lazy chunk: three.js and everything below load only here.
export default function HeroCanvas() {
  const quality = useUI((s) => s.quality)
  const [ready, setReady] = useState(false)
  const [warm, setWarm] = useState(false)
  return (
    <Canvas
      frameloop={warm ? 'always' : 'never'}
      shadows="percentage"
      dpr={quality === 'high' ? [1, 1.5] : 1}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      camera={{ position: [0, 42, 0], fov: 50, near: 0.1, far: 2500 }}
      onCreated={(state) => {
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
      {!warm && (
        <Warmup
          onDone={() => {
            setWarm(true)
            setReady(true)
            firstFrame()
          }}
        />
      )}
      <AdaptiveQuality />
    </Canvas>
  )
}
