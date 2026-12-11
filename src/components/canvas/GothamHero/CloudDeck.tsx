import { Cloud, Clouds } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { type Group, MeshLambertMaterial } from 'three'
import { cloudTextureUrl } from '../../../lib/textures/cloud.ts'

// Low cloud deck (3.4) for the Bat-Signal to hit: drei <Clouds> with our own procedural puff (1.18, a data: URL, so
// no CDN request). Lambert material, so the signal's spot light and the lightning light the clouds. Drifts slowly.
const DRIFT = 1.2 // metres per second, left to right; wraps every 400 m

export default function CloudDeck() {
  const deck = useRef<Group>(null)
  useFrame((_, dt) => {
    const g = deck.current!
    g.position.x = ((g.position.x + DRIFT * dt + 200) % 400) - 200
  })
  return (
    <Clouds ref={deck} texture={cloudTextureUrl()} material={MeshLambertMaterial} limit={260} frustumCulled={false}>
      <Cloud seed={3} position={[60, 225, -460]} bounds={[520, 14, 220]} segments={90} volume={70} smallestVolume={0.4} growth={4} speed={0.04} opacity={0.85} color="#4a5466" fade={300} />
      <Cloud seed={8} position={[-320, 235, -600]} bounds={[420, 18, 220]} segments={70} volume={80} smallestVolume={0.4} growth={4} speed={0.03} opacity={0.75} color="#3c4555" fade={300} />
      <Cloud seed={13} position={[380, 240, -640]} bounds={[380, 18, 200]} segments={60} volume={80} smallestVolume={0.4} growth={4} speed={0.03} opacity={0.75} color="#3c4555" fade={300} />
    </Clouds>
  )
}
