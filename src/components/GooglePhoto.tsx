import { useEffect, useState } from 'react'
import { photoImage, type GooglePhoto as Photo } from '../google/places'
import CandleGlow from './CandleGlow'

type Props = {
  /** No photo (none on Google, limit reached, still loading) shows the candle glow. */
  photo?: Photo
  alt: string
  className?: string
}

/** The photo's reusable image address, asked for once per visit (see google/places.ts). */
function useImage(photo: Photo | undefined): string | undefined {
  const [image, setImage] = useState<{ name: string; src?: string }>()
  useEffect(() => {
    if (!photo) return
    let current = true
    photoImage(photo).then((src) => current && setImage({ name: photo.name, src }))
    return () => {
      current = false
    }
  }, [photo])
  return photo && image?.name === photo.name ? image.src : undefined
}

/**
 * A live Google photo inside our own design, with the photographer's credit and
 * "Google Maps" attribution that Google requires wherever its photos appear.
 * Mounted only where the photo is wanted (cards near the screen, an opened gallery),
 * because mounting it is what uses one photo from the allowance.
 */
export default function GooglePhoto({ photo, alt, className = '' }: Props) {
  const src = useImage(photo)
  const [failed, setFailed] = useState<string>()
  const [loaded, setLoaded] = useState<string>()
  const showing = src && failed !== src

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
