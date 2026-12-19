// "/saved": the visitor's saved places, drawn by the journey stage as a List view (the street's own cards,
// place panel and filter), so saving and booking look the same everywhere.
import { useEffect } from 'react'
import { useOutletContext } from 'react-router'
import type { JourneyContext } from '../journey/JourneyStage'

export default function Saved() {
  const { street } = useOutletContext<JourneyContext>()
  useEffect(() => {
    if (!street) return
    let cancelled = false
    void street.settled.then(() => {
      if (!cancelled) street.showSaved()
    })
    return () => {
      cancelled = true
    }
  }, [street])
  return null
}
