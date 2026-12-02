import { useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router'
import ScrollToTop from './components/ScrollToTop'
import { textLink } from './components/styles'
import Detail from './screens/Detail'
import Entry from './screens/Entry'
import NotFound from './screens/NotFound'
import Occasion from './screens/Occasion'
import Results from './screens/Results'
import Saved from './screens/Saved'
import Where from './screens/Where'
import { rememberVisit } from './state/history'
import { useSavedIds } from './state/saved'

// One route (web address) per screen in the journey.
export default function App() {
  const savedCount = useSavedIds().length
  // The entry film fills the whole screen, so it has no header, footer or page padding.
  const isEntry = useLocation().pathname === '/'
  useEffect(() => rememberVisit(), [])

  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4">
      <ScrollToTop />
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:p-2">
        Skip to content
      </a>
      {!isEntry && (
        <header className="flex items-center justify-between py-4">
          <Link
            to="/"
            className="rounded text-lg font-semibold text-ember focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            iknowaplace
          </Link>
          <Link to="/saved" className={textLink}>
            ♡ Saved{savedCount > 0 && <span> ({savedCount})</span>}
          </Link>
        </header>
      )}

      <main id="main" className={isEntry ? 'flex-1' : 'flex-1 py-8'}>
        <Routes>
          <Route path="/" element={<Entry />} />
          <Route path="/occasion" element={<Occasion />} />
          <Route path="/where" element={<Where />} />
          <Route path="/results" element={<Results />} />
          <Route path="/place/:id" element={<Detail />} />
          <Route path="/saved" element={<Saved />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {!isEntry && (
        <footer className="space-y-1 py-6 text-sm opacity-70">
          <p>
            Every place is chosen by hand, apart from those marked AI-recommended, which are found and tagged with AI
            help and spot-checked. Insider’s picks are my favourites.
          </p>
        </footer>
      )}
    </div>
  )
}
