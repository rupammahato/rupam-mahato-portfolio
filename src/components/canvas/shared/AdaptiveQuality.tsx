import { PerformanceMonitor } from '@react-three/drei'
import { adaptQuality } from '../../../lib/capability.ts'

// Adaptive quality (11.3), inside every Canvas: drei's monitor averages the frame rate over 250 ms windows and judges
// every 10 (about 2.5 s). Mostly under 40 fps (on a 60 Hz screen) sheds a tier, steadily at 60 wins one back, never
// above the device's own tier. The ping-pong limit lives in adaptQuality: drei's own `flipflops` also counts the
// repeated "slow" verdicts at the lowest tier, which used it up and froze the tier at low for good.
// The tiers drive DPR, post-processing, rain and building counts (see each scene). drei's AdaptiveDpr isn't used: it
// only reacts to performance.regress(), which nothing here calls.
export default function AdaptiveQuality() {
  return <PerformanceMonitor onDecline={() => adaptQuality(-1)} onIncline={() => adaptQuality(1)} />
}
