import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import { rainGeometry, rainMaterial } from '../../../shaders/rain.ts'
import { useUI } from '../../../store/useUI.ts'

const material = rainMaterial()
const COUNT = { high: 12000, medium: 6000, low: 3000 }

// Rain streaks (3.5): count per quality tier, animated entirely in the vertex shader.
export default function Rain() {
  const quality = useUI((s) => s.quality)
  const geometry = useMemo(() => rainGeometry(COUNT[quality]), [quality])
  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime
  })
  return <lineSegments args={[geometry, material]} frustumCulled={false} />
}
