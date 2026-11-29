// Scroll-driven animation without a library: how far the visitor has scrolled through a
// section (0 to 1), and helpers that turn that into each element's moment on stage.
import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react'

/** 0 before `start`, 1 after `end`, and a straight line in between. */
export function segment(progress: number, start: number, end: number): number {
  if (end <= start) return progress >= end ? 1 : 0
  return Math.min(1, Math.max(0, (progress - start) / (end - start)))
}

/** Smooth start and finish, so reveals ease in rather than snapping. */
export const ease = (t: number) => t * t * (3 - 2 * t)

/**
 * How far the page has scrolled through a tall section: 0 when its top reaches the top of
 * the screen, 1 when its bottom reaches the bottom. Updated at most once per frame.
 */
export function sectionProgress(top: number, height: number, viewport: number): number {
  const scrollable = height - viewport
  if (scrollable <= 0) return 1
  return Math.min(1, Math.max(0, -top / scrollable))
}

export function useScrollProgress(ref: RefObject<HTMLElement | null>): number {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const el = ref.current
      if (!el) return
      const box = el.getBoundingClientRect()
      setProgress(sectionProgress(box.top, box.height, window.innerHeight))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    frame = requestAnimationFrame(update)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [ref])
  return progress
}

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

/** True when the visitor's device asks for less motion; follows changes live. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia?.(reducedMotionQuery)
      query?.addEventListener('change', onChange)
      return () => query?.removeEventListener('change', onChange)
    },
    () => window.matchMedia?.(reducedMotionQuery).matches ?? false,
    () => false,
  )
}
