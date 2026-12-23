// The words and buttons laid over the entry film: "Skip to the candlelight", the "Scroll ↓" hint and the ending
// (the Find a place button). Shared by the film and the reduced-motion still. The logo is drawn by the
// journey stage (src/journey/JourneyStage.tsx), so it stays put when the film dissolves into the question.
import type { CSSProperties } from 'react'
import { BUTTON_HEIGHT, type EndingPlacement } from '../../entry/animation'

/** The handwritten logo font (La Belle Aurore). */
export const hand = 'font-[family-name:var(--font-hand)]'

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-coral'
const shadow = '[text-shadow:0_1px_10px_rgba(0,0,0,0.7)]'

/** "Skip to the candlelight →" (wording: owner, 23 Dec 2026; was "Skip to places →"), top right throughout the film. It starts the same dissolve as Find a place. */
export function SkipLink({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`absolute top-[30px] right-[3.5vw] z-20 py-2 font-[family-name:var(--font-hanken)] text-sm font-semibold text-cream ${shadow} hover:text-coral ${focus}`}
    >
      Skip to the candlelight →
    </button>
  )
}

/**
 * "SCROLL ↓": on one line at the bottom centre, close to the edge. It shows from 2 seconds before an act ends
 * until the visitor scrolls on, never on the last act (owner, 23 Dec 2026; see hintVisible), and is 20% larger
 * than at first (owner, 23 Dec 2026: 13.2 px capitals, 16.8 px arrow). Clicking it does the same as scrolling.
 */
export function ScrollHint({ visible, onClick }: { visible: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      aria-label="Scroll to play the next part"
      className={`absolute bottom-[clamp(24px,4.5vh,64px)] left-1/2 z-20 flex -translate-x-1/2 items-center px-[14px] py-[10px] font-[family-name:var(--font-hanken)] text-[13.2px] font-bold tracking-[0.2em] whitespace-nowrap text-cream uppercase ${shadow} transition-opacity duration-500 ${focus} ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      {/* The word and the arrow bob together (owner, 23 Dec 2026). The bob sits on this inner span: on the button it
          would replace the transform that centres it. */}
      <span className="flex items-center gap-[10px] motion-safe:animate-[bob_1.8s_ease-in-out_infinite]">
        Scroll
        <span aria-hidden="true" className="inline-block text-[16.8px] tracking-normal">
          ↓
        </span>
      </span>
    </button>
  )
}

/**
 * The Find a candlelit place button (wording: owner, 23 Dec 2026; was "Find a place"), in the journey's look
 * (owner, 18 Dec 2026): cream with navy capitals, like the
 * Street view / List view switch. On hover the capitals turn coral (owner, 23 Dec 2026; was navy on hover from 19 Dec).
 */
function FindPlaceButton({ onClick, hidden = false }: { onClick: () => void; hidden?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      tabIndex={hidden ? -1 : 0}
      style={{ minHeight: BUTTON_HEIGHT }}
      className={`inline-flex items-center rounded-full bg-cream px-10 font-[family-name:var(--font-hanken)] text-sm font-bold tracking-[0.14em] whitespace-nowrap text-navy uppercase transition-colors duration-200 hover:text-coral shadow-[0_10px_28px_rgba(10,14,25,0.45)] ${focus}`}
    >
      Find a candlelit place
    </button>
  )
}

/**
 * The film's ending: Find a place fades in on the last frame, in the same place in both films (just below
 * the letter's napkin; see endingPlacement). While hidden it can't be clicked or reached by keyboard.
 */
export function FilmEnding({
  visible,
  placement,
  onClick,
}: {
  visible: boolean
  placement: EndingPlacement
  onClick: () => void
}) {
  const style: CSSProperties = {
    left: placement.x,
    top: placement.y,
    transform: `translate(-50%, calc(-50% + ${visible ? 0 : 12}px))`,
    opacity: visible ? 1 : 0,
  }
  return (
    <div
      inert={!visible}
      style={style}
      className="absolute z-20 transition-[opacity,transform] duration-1000 ease-out"
    >
      <FindPlaceButton onClick={onClick} hidden={!visible} />
    </div>
  )
}

/** The still's ending (reduced motion): Find a place near the bottom, on a soft dark fade. */
export function StillEnding({ onClick }: { onClick: () => void }) {
  return (
    <div className="absolute inset-x-0 bottom-0 z-10 flex justify-center bg-gradient-to-t from-black/70 to-transparent px-4 pt-24 pb-[clamp(40px,9vh,96px)]">
      <FindPlaceButton onClick={onClick} />
    </div>
  )
}

/** What the (decorative) film shows, for screen readers. */
export function FilmDescription({ text }: { text: string }) {
  return (
    <>
      <h1 className="sr-only">iknowaplace: candlelit tables in London</h1>
      <p className="sr-only">{text}</p>
    </>
  )
}
