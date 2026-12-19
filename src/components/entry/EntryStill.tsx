// Reduced-motion entry: the film's still picture, with the handwritten logo written on a blank
// sign in it (the shop sign for the letter, the blackboard for the miniature), and Find a place
// below. No video, no movement.
import type { Still } from '../../entry/animation'
import { FilmDescription, hand, SkipLink, StillEnding } from './Overlays'

export default function EntryStill({
  still,
  description,
  onLeave,
}: {
  still: Still
  description: string
  onLeave: () => void
}) {
  return (
    <section
      aria-label="Welcome"
      className="absolute inset-0 overflow-hidden bg-black"
    >
      {/* A frame the same shape as the picture, just big enough to cover the screen, centred.
          Positions inside it (the sign) are percentages of the picture, so they never drift. */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 [container-type:inline-size]"
        style={{
          width: `max(100vw, ${still.ratio * 100}dvh)`,
          aspectRatio: `${still.ratio}`,
        }}
      >
        <img src={still.src} alt="" className="absolute inset-0 size-full" />
        <p
          aria-hidden="true"
          className={`${hand} absolute flex items-center justify-center`}
          style={{ ...still.sign, fontSize: still.logoSize, color: still.logoColour }}
        >
          iknowaplace
        </p>
      </div>

      <FilmDescription text={description} />
      <SkipLink onClick={onLeave} />
      <StillEnding onClick={onLeave} />
    </section>
  )
}
