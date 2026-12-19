import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { photoImage, type GooglePhoto as Photo } from '../google/places'
import CandleGlow from './CandleGlow'

type Props = {
  /** undefined while still loading (candle glow); null when there is no photo (the fallback). */
  photo?: Photo | null
  alt: string
  /** The photo's box (its size and look); the credit line sits under it. */
  className?: string
  style?: CSSProperties
  /** Shown when there's no photo after all (none on Google, allowance or limit reached). */
  fallback?: ReactNode
  /** Leave the photo out altogether when there's none (the street's rule: nothing stands in for it). */
  hideWhenNone?: boolean
  /** Told once it's known whether a photo will show. */
  onResult?: (shown: boolean) => void
  /** Credit the photographer in plain text (inside a button, where a link can't go). */
  plainCredit?: boolean
}

/**
 * The photo's reusable image address, asked for once per visit (see google/places.ts).
 * undefined while loading, null if Google wouldn't give one.
 */
function useImage(photo: Photo | null | undefined): string | null | undefined {
  const [image, setImage] = useState<{ name: string; src: string | null }>()
  useEffect(() => {
    if (!photo) return
    let current = true
    photoImage(photo).then((src) => current && setImage({ name: photo.name, src: src ?? null }))
    return () => {
      current = false
    }
  }, [photo])
  if (photo === null) return null
  return photo && image?.name === photo.name ? image.src : undefined
}

/**
 * A live Google photo inside our own design. Google requires the photographer's credit next to each
 * photo; it sits quietly under the photo as "© name" (owner, 19 Dec 2026). The "Google Maps"
 * attribution is given once per panel or list, at its foot (Google allows one per container).
 * Mounted only where the photo is wanted (cards near the screen, an opened panel),
 * because mounting it is what uses one photo from the allowance.
 */
export default function GooglePhoto({ photo, alt, className = '', style, fallback, hideWhenNone, onResult, plainCredit }: Props) {
  const src = useImage(photo)
  const [failed, setFailed] = useState<string>()
  const [loaded, setLoaded] = useState<string>()
  const showing = src && failed !== src
  const noPhoto = src === null || (src !== undefined && failed === src)
  const known = noPhoto ? false : loaded && loaded === src ? true : undefined
  useEffect(() => {
    if (known !== undefined) onResult?.(known)
  }, [known, onResult])

  if (noPhoto && hideWhenNone) return null
  if (noPhoto && fallback) return <div className={`relative overflow-hidden ${className}`} style={style}>{fallback}</div>

  const author = photo && showing && loaded === src ? photo.author : undefined
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className={`relative overflow-hidden bg-night ${className}`} style={style}>
        <CandleGlow className="absolute inset-0" />
        {photo && showing && (
          <img
            src={src}
            alt={alt}
            decoding="async"
            onLoad={() => setLoaded(src)}
            onError={() => setFailed(src)}
            className={`absolute inset-0 h-full w-full object-cover motion-safe:transition-opacity motion-safe:duration-500 ${
              loaded === src ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
      </div>
      {/* Always takes its line, so nothing below jumps when the photo arrives. */}
      <p className="m-0 min-h-[1.5em] truncate text-[11px] leading-[1.5] font-normal tracking-normal text-[#8C96AB] normal-case">
        {author && (
          <>
            ©{' '}
            {author.url && !plainCredit ? (
              <a href={author.url} target="_blank" rel="noopener noreferrer" className="no-underline hover:underline" style={{ color: 'inherit' }}>
                {author.name}
              </a>
            ) : (
              author.name
            )}
          </>
        )}
      </p>
    </div>
  )
}
