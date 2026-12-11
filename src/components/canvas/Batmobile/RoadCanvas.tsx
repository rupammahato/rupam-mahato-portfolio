import { Stats } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useMemo, useState } from 'react'
import { useUI } from '../../../store/useUI.ts'
import City from '../GothamHero/City.tsx'
import Road from './Road.tsx'
import StreetLamps from './StreetLamps.tsx'
import { frame, streetLots } from './track.ts'

const debug = new URLSearchParams(location.search).has('debug')
const FOG = '#0e131b'

// Near the start of the road: the camera stands over it at 5 m, looking down the first stretch. 5.2 replaces this
// with the chase camera.
const start = frame(4)
const ahead = frame(74)
const CAMERA = [start.point.x, 5, start.point.z] as [number, number, number]

// The Experience road (5.1): a dim street at night, all procedural. Draw calls: road, lamp posts, lamp heads, lamp
// cones, buildings, ground (six). Lazy chunk, mounted by LazyCanvas only while Experience is near the viewport.
export default function RoadCanvas() {
  const quality = useUI((s) => s.quality)
  const [ready, setReady] = useState(false)
  const lots = useMemo(() => streetLots(), [])
  return (
    <Canvas
      dpr={quality === 'high' ? [1, 1.5] : 1}
      gl={{ antialias: quality === 'high', powerPreference: 'high-performance' }}
      camera={{ position: CAMERA, fov: 50, near: 0.1, far: 400 }}
      onCreated={({ camera }) => {
        camera.lookAt(ahead.point.x, 1.5, ahead.point.z)
        setReady(true)
      }}
      className={`transition-opacity duration-(--duration-slow) ${ready ? 'opacity-100' : 'opacity-0'}`}
    >
      <color attach="background" args={[FOG]} />
      <fogExp2 attach="fog" args={[FOG, 0.011]} />
      <hemisphereLight args={['#3a4a66', '#0a0c10', 0.8]} />
      <Road />
      <StreetLamps />
      <City lots={lots} />
      <mesh rotation-x={-Math.PI / 2} position-y={-0.02}>
        <planeGeometry args={[2000, 2000]} />
        <meshBasicMaterial color="#07090c" />
      </mesh>
      {debug && <Stats />}
    </Canvas>
  )
}
