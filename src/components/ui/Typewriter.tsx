import { useEffect, useState } from 'react'

const TYPE = 55 // ms per character typed
const ERASE = 28 // ms per character erased
const HOLD = 1800 // ms a finished role stays up

// Types each phrase, holds it, erases it, moves on, forever. Purely visual (aria-hidden): screen readers get the
// plain list next to it. Only mounted after hydration and when motion is allowed (3.12).
export default function Typewriter({ phrases }: { phrases: string[] }) {
  const [i, setI] = useState(0)
  const [n, setN] = useState(0)
  const [erasing, setErasing] = useState(false)
  const phrase = phrases[i]

  useEffect(() => {
    const done = n === phrase.length
    const delay = erasing ? ERASE : done ? HOLD : TYPE
    const id = setTimeout(() => {
      if (!erasing && done) setErasing(true)
      else if (erasing && n === 0) {
        setErasing(false)
        setI((i + 1) % phrases.length)
      } else setN(n + (erasing ? -1 : 1))
    }, delay)
    return () => clearTimeout(id)
  }, [n, erasing, phrase, i, phrases.length])

  return (
    <span aria-hidden="true">
      {phrase.slice(0, n)}
      <span className="ml-0.5 inline-block w-[0.08em] animate-pulse bg-current align-[-0.1em]">&nbsp;</span>
    </span>
  )
}
