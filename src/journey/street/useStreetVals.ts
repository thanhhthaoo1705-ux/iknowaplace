// The street engine's template values (its renderVals()), for the React controls.
import { useEffect, useSyncExternalStore } from 'react'
import { places } from '../../data/places'
import { useSavedIds } from '../../state/saved'
import type { StreetVals } from './engine.js'
import type { SiteStreet } from './siteStreet'

/** The engine's template values, refreshed whenever its state changes. */
export function useStreetVals(engine: SiteStreet | null): StreetVals | null {
  // Re-renders whenever the engine's state changes (its version goes up).
  useSyncExternalStore(
    (l) => (engine ? engine.subscribe(l) : () => {}),
    () => (engine ? engine.version : -1),
  )
  const saved = useSavedIds()
  // The engine counts saved places by name.
  useEffect(() => {
    engine?.setSaved(saved.map((id) => places.find((p) => p.id === id)?.name).filter((n): n is string => !!n))
  }, [engine, saved])
  return engine ? engine.renderVals() : null
}

