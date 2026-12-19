import { useEffect, useState, type ReactNode } from 'react'
import { photoImage, type GooglePhoto as Photo } from '../google/places'
import CandleGlow from './CandleGlow'

type Props = {
  /** undefined while still loading (candle glow); null when there is no photo (the fallback). */
  photo?: Photo | null
  alt: string
  className?: string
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
 * A live Google photo inside our own design, with the photographer's credit and
 * "Google Maps" attribution that Google requires wherever its photos appear.
 * Mounted only where the photo is wanted (cards near the screen, an opened gallery),
 * because mounting it is what uses one photo from the allowance.
 */
export default function GooglePhoto({ photo, alt, className = '', fallback, hideWhenNone, onResult, plainCredit }: Props) {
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
  if (noPhoto && fallback) return <div className={`relative overflow-hidden ${className}`}>{fallback}</div>

  return (
    <div className={`relative overflow-hidden bg-night ${className}`}>
      <CandleGlow className="absolute inset-0" />
      {photo && showing && (
        <>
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
          {loaded === src && (
            <p className="absolute right-0 bottom-0 left-0 z-10 truncate bg-gradient-to-t from-night/80 to-transparent px-3 pt-6 pb-1.5 text-[11px] text-parchment/85">
              {photo.author && (
                <>
                  Photo:{' '}
                  {photo.author.url && !plainCredit ? (
                    <a href={photo.author.url} target="_blank" rel="noopener noreferrer" className="relative z-10 underline underline-offset-2">
                      {photo.author.name}
                    </a>
                  ) : (
                    photo.author.name
                  )}{' '}
                  ·{' '}
                </>
              )}
              Google Maps
            </p>
          )}
        </>
      )}
    </div>
  )
}
