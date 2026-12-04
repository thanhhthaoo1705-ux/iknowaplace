// Reduced-motion entry: the film's still picture, with the handwritten logo written on a blank
// sign in it (the shop sign for the letter, the blackboard for the miniature), and the ending
// below. No video, no movement.
import type { Still } from '../../entry/animation'
import { Ending, FilmDescription, hand, TopBar } from './Overlays'

export default function EntryStill({ still, description }: { still: Still; description: string }) {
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
      <TopBar showLogo={false} />
      <Ending reveal={1} />
    </section>
  )
}
