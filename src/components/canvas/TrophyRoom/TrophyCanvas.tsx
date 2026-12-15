import { Stats } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useState } from 'react'
import { Object3D, PMREMGenerator } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { trophies } from '../../../data/portfolio.ts'
import { useUI } from '../../../store/useUI.ts'
import AdaptiveQuality from '../shared/AdaptiveQuality.tsx'
import DisplayCase from './DisplayCase.tsx'
import Trophy from './Trophy.tsx'

const debug = new URLSearchParams(location.search).has('debug')
const BG = '#0a0d12'
const SPACING = 1.8
const washTarget = new Object3D() // a light's target only counts once it is in the scene
washTarget.position.set(0, 1.2, -0.4) // aimed at the cases, not the floor in front of them

// The Trophy Room behind Leadership & Achievements (Phase 7). Lazy chunk, mounted by LazyCanvas only while the
// section is near the viewport. A dim gallery: one display case per trophy in a row on a dark polished floor
// before a back wall, a wide cool wash from above so the room reads, each case's own lamp (dormant until 7.3), and
// three's procedural room environment, dimmed, for the metal to reflect. The active trophy's case is lit (7.3).
export default function TrophyCanvas() {
  const quality = useUI((s) => s.quality)
  const [ready, setReady] = useState(false)
  const active = useUI((s) => s.activeTrophy) // the lit case, shared with the story panel and mirror buttons (7.3)
  const set = useUI((s) => s.set)
  return (
    <Canvas
      dpr={quality === 'high' ? [1, 1.5] : 1}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 2.1, 5.4], fov: 35, near: 0.1, far: 50 }}
      onCreated={({ camera, gl, scene }) => {
        camera.lookAt(0, 1.05, 0)
        const pmrem = new PMREMGenerator(gl)
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
        scene.environmentIntensity = 0.35
        pmrem.dispose()
        setReady(true)
      }}
      className={`transition-opacity duration-(--duration-slow) ${ready ? 'opacity-100' : 'opacity-0'}`}
    >
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 7, 16]} />
      <hemisphereLight args={['#3a4a66', '#06080b', 0.3]} />
      <primitive object={washTarget} />
      <spotLight position={[0, 6, 2.5]} target={washTarget} angle={0.75} penumbra={1} color="#9fb6d6" intensity={30} decay={2} />
      {/* floor and back wall */}
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[30, 14]} />
        <meshStandardMaterial color="#0f1216" roughness={0.5} metalness={0} envMapIntensity={0.25} />
      </mesh>
      <mesh position={[0, 4, -1.6]}>
        <planeGeometry args={[30, 8]} />
        <meshStandardMaterial color="#181c23" roughness={0.9} />
      </mesh>
      {trophies.map((t, i) => (
        <DisplayCase
          key={t.id}
          position-x={(i - (trophies.length - 1) / 2) * SPACING}
          lit={i === active}
          onSelect={() => set({ activeTrophy: i })}
        >
          <Trophy kind={t.kind} />
        </DisplayCase>
      ))}
      {debug && <Stats />}
      <AdaptiveQuality />
    </Canvas>
  )
}
