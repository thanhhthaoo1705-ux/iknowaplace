import { useEffect, useState, type RefObject } from 'react'

/**
 * True once the element has come near the screen (and stays true). Cards use it so a long
 * list only asks Google about the places someone actually scrolls to.
 */
export function useInView(ref: RefObject<Element | null>, margin = '300px'): boolean {
  // Very old browsers without IntersectionObserver just load straight away.
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    const el = ref.current
    if (seen || !el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true)
          observer.disconnect()
        }
      },
      { rootMargin: margin },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, margin, seen])
  return seen
}
