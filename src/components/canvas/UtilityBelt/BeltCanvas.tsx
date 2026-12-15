import { Stats } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useState } from 'react'
import { Object3D, PMREMGenerator } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { useUI } from '../../../store/useUI.ts'
import AdaptiveQuality from '../shared/AdaptiveQuality.tsx'
import Belt from './Belt.tsx'

const debug = new URLSearchParams(location.search).has('debug')
const BG = '#0b0e13'
const keyTarget = new Object3D() // a light's target only counts once it is in the scene
keyTarget.position.set(0, 0, 0.8)

// The utility belt behind Skills (Phase 6). Lazy chunk, mounted by LazyCanvas only while Skills is near the viewport.
// Noir lighting: a narrow warm key from high left rakes across the pouches, a cold rim from behind picks out the
// strap's top edge, and three's procedural room environment, dimmed, gives the brass and gunmetal something to
// reflect (no HDR download; drei's <Environment> would bundle its HDR/EXR loaders for nothing).
export default function BeltCanvas() {
  const quality = useUI((s) => s.quality)
  const [ready, setReady] = useState(false)
  return (
    <Canvas
      dpr={quality === 'high' ? [1, 1.5] : 1}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ position: [1.3, 2.0, 5.0], fov: 34, near: 0.1, far: 50 }}
      onCreated={({ camera, gl, scene }) => {
        camera.lookAt(0, -0.2, 0.3)
        const pmrem = new PMREMGenerator(gl)
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
        scene.environmentIntensity = 0.6
        pmrem.dispose()
        setReady(true)
      }}
      className={`transition-opacity duration-(--duration-slow) ${ready ? 'opacity-100' : 'opacity-0'}`}
    >
      <color attach="background" args={[BG]} />
      <hemisphereLight args={['#3a4a66', '#06080b', 0.35]} />
      <primitive object={keyTarget} />
      <spotLight position={[-4, 6, 5]} target={keyTarget} angle={0.5} penumbra={0.8} color="#ffd9a8" intensity={140} decay={2} />
      <directionalLight position={[0, 3, -6]} color="#8fb2dc" intensity={2.5} />
      <Belt />
      {debug && <Stats />}
      <AdaptiveQuality />
    </Canvas>
  )
}
