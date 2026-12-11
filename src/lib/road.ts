// Where the Experience drive is (5.2, 5.3), shared by the 3D scene (car, gates) and the DOM (case-file pop-ups).
// No three.js here: the section imports it without pulling in the road chunk.

// Progress through the pinned road track: the stage's offset inside its track over the distance it can travel.
export function trackProgress(track: Element | null) {
  const stage = track?.firstElementChild
  if (!track || !stage) return 0
  const t = track.getBoundingClientRect()
  const s = stage.getBoundingClientRect()
  const range = t.height - s.height
  return range > 0 ? Math.min(1, Math.max(0, (s.top - t.top) / range)) : 0
}

// Checkpoint i of n sits at progress (i + 1) / (n + 1): evenly spaced, with a run-up before the first and after the last.
export const checkpoint = (i: number, n: number) => (i + 1) / (n + 1)

// The case file showing at progress p: from just before the car reaches its gate until a little past halfway to the
// next, so each card shows at its checkpoint and the run-up to the next gate is clear (the card would hide the gate
// on a left-hand bend). null between them.
const LEAD = 0.05
const SHOW = 0.55
export function activeCheckpoint(p: number, n: number) {
  const x = p * (n + 1) - 1 // 0 at the first checkpoint, 1 at the second…
  const i = Math.floor(x + LEAD)
  return i >= 0 && i < n && x - i < SHOW ? i : null
}

// The page scroll that puts the drive just past checkpoint i (for keyboard focus moving into a hidden card).
export function scrollForCheckpoint(track: HTMLElement, i: number, n: number) {
  const stage = track.firstElementChild as HTMLElement
  const pin = parseFloat(getComputedStyle(stage).top) || 0
  const range = track.offsetHeight - stage.offsetHeight
  const top = track.getBoundingClientRect().top + scrollY
  return top - pin + range * (checkpoint(i, n) + 0.1 / (n + 1))
}
