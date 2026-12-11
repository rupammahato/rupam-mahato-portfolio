import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

// false in the prerendered HTML and during hydration, true once React runs in the browser. Interactive widgets
// (tabs, toggles, flip cards) use it to show everything without JavaScript and only collapse once JS can expand it.
export const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
