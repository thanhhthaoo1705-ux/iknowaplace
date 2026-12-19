// Live Google photos and opening hours for the street's place panel and List view cards.
// Rule (owner, 18 Dec 2026, docs/PRODUCT.md "Photos and live details"): nothing stands in for missing
// Google content. While a photo loads its slot shows the candle glow; if there is no photo after all
// (none on Google, the visitor's daily allowance, the daily limit or the budget cap), the slot is
// left out, and so is the "Opening hours" row when there are no hours.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import GooglePhoto from '../../components/GooglePhoto'
import { cardPhotos, googleEnabled, type GooglePhoto as Photo } from '../../google/places'
import { useInView } from '../../google/useInView'

/** One photo slot in the place panel: candle glow while loading, gone if there's no photo. */
export function PanelPhoto({ photo, alt, style, onResult }: { photo: Photo | null | undefined; alt: string; style: CSSProperties; onResult?: (shown: boolean) => void }) {
  if (photo === null) return null
  return (
    <div className="ph-slot" style={{ ...style, padding: 0, position: 'relative' }}>
      {photo && <GooglePhoto photo={photo} alt={alt} className="h-full w-full" hideWhenNone onResult={onResult} />}
    </div>
  )
}

/**
 * The two smaller photos under "Why it's on the list": asked for only once scrolled to. A slot whose
 * photo can't be had is dropped; if neither can, the row goes.
 */
export function PanelSquares({ photos, name }: { photos: (Photo | null)[]; name: string }) {
  const row = useRef<HTMLDivElement>(null)
  const near = useInView(row, '120px')
  const [gone, setGone] = useState<Record<string, true>>({})
  const left = photos.filter((p): p is Photo => !!p && !gone[p.name])
  if (!left.length) return null
  return (
    <div ref={row} style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10 }}>
      {left.map((p, i) => (
        <div key={p.name} className="ph-slot" style={{ aspectRatio: '1', padding: 0, position: 'relative' }}>
          {near && (
            <GooglePhoto
              photo={p}
              alt={`More of ${name}, photo ${i + 1}`}
              className="h-full w-full"
              hideWhenNone
              onResult={(shown) => !shown && setGone((g) => ({ ...g, [p.name]: true }))}
            />
          )}
        </div>
      ))}
    </div>
  )
}

/**
 * A List view card's photo (one per card, asked for when the card nears the screen). Tells the card
 * whether it has one, so a card without a photo keeps its text clear of the ♡.
 */
export function CardPhoto({ placeId, onNone }: { placeId: string; onNone: () => void }) {
  const slot = useRef<HTMLSpanElement>(null)
  const near = useInView(slot)
  const [photo, setPhoto] = useState<{ id: string; photo: Photo | null }>()
  useEffect(() => {
    if (!near || !placeId || !googleEnabled) return
    let current = true
    cardPhotos(placeId).then((list) => current && setPhoto({ id: placeId, photo: list[0] ?? null }))
    return () => {
      current = false
    }
  }, [near, placeId])
  const none = !placeId || !googleEnabled || photo?.photo === null
  useEffect(() => {
    if (none) onNone()
  }, [none, onNone])
  if (none) return null
  return (
    <span ref={slot} className="ph-slot" aria-hidden="true" style={{ width: '100%', aspectRatio: '4/3', padding: 0, position: 'relative' }}>
      {photo?.photo && <GooglePhoto photo={photo.photo} alt="" className="h-full w-full" hideWhenNone plainCredit onResult={(shown) => !shown && onNone()} />}
    </span>
  )
}
