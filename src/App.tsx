import { useEffect } from 'react'
import { Link, Outlet, Route, Routes } from 'react-router'
import ScrollToTop from './components/ScrollToTop'
import { textLink } from './components/styles'
import JourneyStage from './journey/JourneyStage'
import Detail from './screens/Detail'
import NotFound from './screens/NotFound'
import Occasion from './screens/Occasion'
import Results from './screens/Results'
import Saved from './screens/Saved'
import Street from './screens/Street'
import WhereTo from './screens/WhereTo'
import { rememberVisit } from './state/history'
import { useSavedIds } from './state/saved'

/**
 * The pages not yet ported to the journey's look (being moved across stage by stage; see docs/HANDOFF.md):
 * the earlier layout with its header and footer.
 */
function ClassicLayout() {
  const savedCount = useSavedIds().length
  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4">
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

      <main id="main" className="flex-1 py-8">
        <Outlet />
      </main>

      <footer className="space-y-1 py-6 text-sm opacity-70">
        <p>
          Every place is chosen by hand, apart from those marked AI-recommended, which are found and tagged with AI
          help and spot-checked. Insider’s picks are my favourites.
        </p>
      </footer>
    </div>
  )
}

// One route (web address) per screen in the journey.
export default function App() {
  useEffect(() => rememberVisit(), [])

  return (
    <>
      <ScrollToTop />
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-2">
        Skip to content
      </a>
      <Routes>
        {/* The entry film and the questions share one stage, so the film dissolves into the map and the map
            glides between the questions. */}
        <Route element={<JourneyStage />}>
          <Route path="/" element={null} />
          <Route path="/occasion" element={<Occasion />} />
          <Route path="/where" element={<WhereTo />} />
          <Route path="/street" element={<Street />} />
        </Route>
        <Route element={<ClassicLayout />}>
          <Route path="/results" element={<Results />} />
          <Route path="/place/:id" element={<Detail />} />
          <Route path="/saved" element={<Saved />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  )
}
