import { Link, Route, Routes } from 'react-router'
import Detail from './screens/Detail'
import Entry from './screens/Entry'
import Occasion from './screens/Occasion'
import Results from './screens/Results'
import Saved from './screens/Saved'
import Where from './screens/Where'

// One route (web address) per screen in the journey.
export default function App() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4">
      <header className="flex items-center justify-between py-4">
        <Link to="/" className="text-lg font-semibold text-ember">
          iknowaplace
        </Link>
        <Link to="/saved" className="underline-offset-4 hover:underline">
          ♡ Saved
        </Link>
      </header>

      <main className="flex-1 py-8">
        <Routes>
          <Route path="/" element={<Entry />} />
          <Route path="/occasion" element={<Occasion />} />
          <Route path="/where" element={<Where />} />
          <Route path="/results" element={<Results />} />
          <Route path="/place/:id" element={<Detail />} />
          <Route path="/saved" element={<Saved />} />
        </Routes>
      </main>

      <footer className="py-6 text-sm opacity-70">
        Insider picks are chosen by hand. AI-recommended places are found and tagged with AI help
        and spot-checked.
      </footer>
    </div>
  )
}
