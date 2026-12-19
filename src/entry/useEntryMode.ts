// Which version of the entry this device gets (the film filling the screen, letterboxed, or the still),
// followed live as the window or the device's motion setting changes.
import { useSyncExternalStore } from 'react'
import { entryMode, type EntryMode } from './animation'
import { usePrefersReducedMotion } from './motion'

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

/** Which version of the entry this device gets: the film filling the screen, letterboxed, or the still. */
export function useEntryMode(): EntryMode {
  const reducedMotion = usePrefersReducedMotion()
  const finePointer = useMediaQuery(finePointerQuery)
  const wide = useMediaQuery(wideQuery)
  return entryMode({ reducedMotion, finePointer, width: wide ? 768 : 0 })
}
