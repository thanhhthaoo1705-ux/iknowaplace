// The entry: one of the owner's films, picked at random per visit (see "Entry animation" in docs/PRODUCT.md).
// Each scroll plays the next act; reduced motion gets a still. "Skip to places" is visible throughout;
// "Find a place" appears on the last frame. Both call onLeave: the journey stage then dissolves the film
// into "What's the occasion?", whose night map is already on screen underneath.
import { useEffect, useState } from 'react'
import EntryStill from '../components/entry/EntryStill'
import Film from '../components/entry/Film'
import { animations, pickAnimation } from '../entry/animation'
import { useEntryMode } from '../entry/useEntryMode'

export default function Entry({
  onLeave,
  hold = false,
  onReady,
}: {
  onLeave: () => void
  hold?: boolean
  /** The film's first part can play through (or there's only the still): the street may start loading. */
  onReady?: () => void
}) {
  const mode = useEntryMode()
  // One film per visit, picked at random (the list is in entry/animation.ts).
  const [animation] = useState(() => pickAnimation(animations, Math.random()))

  // The still has nothing to protect: the street may start loading straight away.
  useEffect(() => {
    if (mode === 'still') onReady?.()
  }, [mode, onReady])

  if (mode === 'still') return <EntryStill still={animation.still} description={animation.description} onLeave={onLeave} />
  return <Film animation={animation} fit={mode === 'desktop' ? 'cover' : 'contain'} onLeave={onLeave} hold={hold} onReady={onReady} />
}
