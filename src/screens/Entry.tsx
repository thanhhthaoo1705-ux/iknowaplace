// The entry: the owner's three-act illustrated film (see "Entry animation" in docs/PRODUCT.md).
// Desktop scrubs it with the scroll, phones play it act by act, and reduced motion gets a still.
// "Skip to places" is visible throughout; "Find a place" appears at the end.
import { useState, useSyncExternalStore } from 'react'
import DesktopFilm from '../components/entry/DesktopFilm'
import EntryStill from '../components/entry/EntryStill'
import PhoneFilm from '../components/entry/PhoneFilm'
import { animations, entryMode, pickAnimation, type EntryMode } from '../entry/animation'
import { usePrefersReducedMotion } from '../entry/scroll'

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
  // One animation per visit (only one exists for now; more can be added in entry/animation.ts).
  const [animation] = useState(() => pickAnimation(animations, Math.random()))

  if (mode === 'still') return <EntryStill src={animation.still} />
  if (mode === 'phone') return <PhoneFilm animation={animation} />
  return <DesktopFilm animation={animation} />
}
