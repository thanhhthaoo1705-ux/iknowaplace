import { useEffect } from 'react'
import { useLocation } from 'react-router'

// Opens each new screen at the top. Changing filters (same page, new search) keeps the
// scroll position, so the list doesn't jump while you're refining it.
export default function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}
