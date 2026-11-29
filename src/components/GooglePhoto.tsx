import { useState } from 'react'
import { photoUrl, type GooglePhoto as Photo } from '../google/places'
import CandleGlow from './CandleGlow'

type Props = {
  /** No photo (none on Google, limit reached, still loading) shows the candle glow. */
  photo?: Photo
  /** The width to request; pick roughly the largest size it's shown at. */
  width: number
  alt: string
  className?: string
  /** Load straight away (the first photo on a page) rather than when scrolled to. */
  eager?: boolean
}

/**
 * A live Google photo inside our own design, with the photographer's credit and
 * "Google Maps" attribution that Google requires wherever its photos appear.
 */
export default function GooglePhoto({ photo, width, alt, className = '', eager = false }: Props) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)

  return (
    <div className={`relative overflow-hidden bg-night ${className}`}>
      <CandleGlow className="absolute inset-0" />
      {photo && !failed && (
        <>
          <img
            src={photoUrl(photo, width)}
            alt={alt}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)} // e.g. the daily photo limit: keep the candle glow
            className={`absolute inset-0 h-full w-full object-cover motion-safe:transition-opacity motion-safe:duration-500 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
          {loaded && (
            <p className="absolute right-0 bottom-0 left-0 z-10 truncate bg-gradient-to-t from-night/80 to-transparent px-3 pt-6 pb-1.5 text-[11px] text-parchment/85">
              {photo.author && (
                <>
                  Photo:{' '}
                  {photo.author.url ? (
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
