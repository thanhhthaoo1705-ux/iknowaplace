// "/street": an area's candlelit street. The street itself (3D scene and controls) belongs to the journey
// stage, which stays mounted; this screen only makes sure the street on show matches the address, so a
// shared or refreshed link opens the right street (dropping down into it, as after the map's zoom).
import { useEffect } from 'react'
import { Navigate, useOutletContext, useSearchParams } from 'react-router'
import type { JourneyContext } from '../journey/JourneyStage'
import { toStreetArea } from '../journey/street/paths'
import { paramsToQuery } from '../listing/url'

export default function Street() {
  const { street } = useOutletContext<JourneyContext>()
  const [params] = useSearchParams()
  const { occasion, area } = paramsToQuery(params)
  const wanted = area.kind === 'neighbourhood' ? null : toStreetArea(area)

  useEffect(() => {
    if (!street || !occasion || !wanted) return
    const s = street.state
    const same = s.occ === occasion && s.area?.kind === wanted.kind && s.area.name === wanted.name
    if (same && (s.stage === 'street' || s.stage === 'dive')) return
    street.startDive(wanted, occasion)
    void street.enterStreet()
  }, [street, occasion, wanted?.kind, wanted?.name]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!occasion) return <Navigate to="/occasion" replace />
  if (!wanted) return <Navigate to={`/where?occasion=${occasion}`} replace />
  return null
}
