// Reduced-motion entry: the owner's still of the candlelit shopfront, with the handwritten
// logo painted on the blank shop sign, and the ending below. No video, no movement.
import { Ending, FilmDescription, hand, TopBar } from './Overlays'

/** The still's shape (2048 × 1143). The frame keeps this shape so the sign stays in place. */
const RATIO = 2048 / 1143

export default function EntryStill({ src }: { src: string }) {
  return (
    <section
      aria-label="Welcome"
      className="relative left-1/2 h-dvh w-screen -translate-x-1/2 overflow-hidden bg-black"
    >
      {/* A frame the same shape as the picture, just big enough to cover the screen, centred.
          Positions inside it (the sign) are percentages of the picture, so they never drift. */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 [container-type:inline-size]"
        style={{
          width: `max(100vw, ${RATIO * 100}dvh)`,
          aspectRatio: `${RATIO}`,
        }}
      >
        <img src={src} alt="" className="absolute inset-0 size-full" />
        {/* The blank shop sign spans about 16–79% across and 9–23% down the picture. */}
        <p
          aria-hidden="true"
          className={`${hand} absolute flex items-center justify-center text-[#2b2b38]/90`}
          style={{
            left: '16%',
            width: '63%',
            top: '9.5%',
            height: '13%',
            fontSize: '5.6cqw',
          }}
        >
          iknowaplace
        </p>
      </div>

      <FilmDescription />
      <TopBar showLogo={false} />
      <Ending reveal={1} />
    </section>
  )
}
