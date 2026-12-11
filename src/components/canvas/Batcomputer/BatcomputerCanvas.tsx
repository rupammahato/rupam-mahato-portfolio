import { Stats } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useState } from 'react'
import { Object3D } from 'three'
import { useUI } from '../../../store/useUI.ts'
import CaveBackdrop from './CaveBackdrop.tsx'

const debug = new URLSearchParams(location.search).has('debug')
const keyTarget = new Object3D() // a light's target only counts once it is in the scene (see <primitive> below)
keyTarget.position.set(-6, 8, -20)
const FOG = '#131b26' // a faint cold haze, so depth reads as distance rather than void

// The Batcave behind Projects (Phase 4). Lazy chunk, mounted by LazyCanvas only while Projects is near the viewport.
// Nothing moves yet, so it renders on demand (once, and on resize); 4.3's screen flicker switches it to 'always'.
export default function BatcomputerCanvas() {
  const quality = useUI((s) => s.quality)
  const [ready, setReady] = useState(false)
  return (
    <Canvas
      frameloop="demand"
      dpr={quality === 'high' ? [1, 1.5] : 1}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      camera={{ position: [0, 2.4, 11], rotation: [0.12, 0, 0], fov: 55, near: 0.1, far: 120 }}
      onCreated={() => setReady(true)}
      className={`transition-opacity duration-(--duration-slow) ${ready ? 'opacity-100' : 'opacity-0'}`}
    >
      <color attach="background" args={[FOG]} />
      <fogExp2 attach="fog" args={[FOG, 0.035]} />
      <hemisphereLight args={['#2a3646', '#040507', 0.3]} />
      {/* cold rim light from deep in the cave, behind the stalactites: edges catch it, faces toward us stay dark */}
      <directionalLight position={[-8, 10, -30]} color="#7fa7c9" intensity={4} />
      {/* a cold key from high on the right, raking across the back wall and the stalactites so the rock shows relief */}
      <primitive object={keyTarget} />
      <spotLight position={[14, 11, 4]} target={keyTarget} angle={0.6} penumbra={1} color="#9db8d8" intensity={400} decay={2} />
      {/* stand-in for the monitor wall's glow until 4.2 lights the bay with the screens themselves */}
      <pointLight position={[0, 3, -6]} color="#4f9ed6" intensity={15} distance={30} decay={2} />
      <CaveBackdrop />
      {debug && <Stats />}
    </Canvas>
  )
}
