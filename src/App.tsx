import { useEffect } from 'react'
import { Route, Routes } from 'react-router'
import PhoneNotice from './components/PhoneNotice'
import ScrollToTop from './components/ScrollToTop'
import JourneyStage from './journey/JourneyStage'
import NotFound from './screens/NotFound'
import Occasion from './screens/Occasion'
import Saved from './screens/Saved'
import Street from './screens/Street'
import WhereTo from './screens/WhereTo'
import { rememberVisit } from './state/history'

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
          <Route path="/saved" element={<Saved />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      <PhoneNotice />
    </>
  )
}
