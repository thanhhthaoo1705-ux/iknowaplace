// The entry: one of the owner's films, picked at random per visit (see "Entry animation" in docs/PRODUCT.md).
// Each scroll plays the next act; reduced motion gets a still.
// "Skip to places" is visible throughout; "Find a place" appears at the end.
import { useState, useSyncExternalStore } from 'react'
import EntryStill from '../components/entry/EntryStill'
import Film from '../components/entry/Film'
import { animations, entryMode, pickAnimation, type EntryMode } from '../entry/animation'
import { usePrefersReducedMotion } from '../entry/motion'

const finePointerQuery = '(pointer: fine)'
const wideQuery = '(min-width: 768px)'

/** Follows a CSS media query live (e.g. when the window is resized). */
function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia?.(query)
      list?.addEventListener('change', onChange)
      return () => list?.removeEventListener('change', onChange)
    },
    () => window.matchMedia?.(query).matches ?? false,
    () => false,
  )
}

function useEntryMode(): EntryMode {
  const reducedMotion = usePrefersReducedMotion()
  const finePointer = useMediaQuery(finePointerQuery)
  const wide = useMediaQuery(wideQuery)
  return entryMode({ reducedMotion, finePointer, width: wide ? 768 : 0 })
}

export default function Entry() {
  const mode = useEntryMode()
  // One film per visit, picked at random (the list is in entry/animation.ts).
  const [animation] = useState(() => pickAnimation(animations, Math.random()))

  if (mode === 'still') return <EntryStill still={animation.still} description={animation.description} />
  return <Film animation={animation} fit={mode === 'desktop' ? 'cover' : 'contain'} />
}
