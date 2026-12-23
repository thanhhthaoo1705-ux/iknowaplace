import { useEffect, useId, useRef } from 'react'

// The site's one way of speaking up: a circle in the middle of a dimmed screen, with a short heading,
// a message and one coral button (owner, 23 Dec 2026). Used for the phone tip and the "out of photos" note.
export default function CircleNote({
  title,
  text,
  button,
  onClose,
}: {
  title: string
  /** The message; a line break (\n) starts a new paragraph. */
  text: string
  button: string
  onClose: () => void
}) {
  const id = useId()
  // Focus the circle itself, so a screen reader reads the note first. (Focusing the button drew its
  // keyboard outline on iPhones, over the message.)
  const dialog = useRef<HTMLDivElement>(null)
  useEffect(() => dialog.current?.focus({ preventScroll: true }), [])

  return (
    <div className="fixed inset-0 z-50 grid animate-[fade-in_.4s_both] place-items-center bg-black/55 p-4 font-[family-name:var(--font-hanken)] text-cream">
      <div
        ref={dialog}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-text`}
        // Escape closes it; no key reaches the page underneath (the street walks with the arrow keys).
        onKeyDown={(e) => {
          e.stopPropagation()
          if (e.key === 'Escape') onClose()
        }}
        // Side padding: 13% of the circle (47px at its full 360px). A plain 13% is taken from the screen's width, which
        // squeezed the text into a narrow column inside a tall oval on laptops.
        className="grid aspect-square w-[min(90vw,360px)] place-content-center justify-items-center rounded-full border border-cream/25 bg-navy/90 px-[min(calc((100vw-2rem)*0.13),47px)] text-center shadow-[0_0_60px_rgba(255,170,90,0.18),0_12px_40px_rgba(0,0,0,0.6)] outline-none backdrop-blur-md"
      >
        <p id={`${id}-title`} className="text-[11px] leading-[1.9] font-bold tracking-[0.2em] text-mist uppercase">
          {title}
        </p>
        {/* Each line of the message is its own paragraph; the gap between them (6px plus the half line
            spacing either side, about 13px) matches the gaps above and below the message. */}
        <div id={`${id}-text`} className="mt-2 text-[clamp(14px,4vw,15px)] leading-[1.5] text-balance">
          {text.split('\n').map((line, i) => (
            <p key={i} className={i > 0 ? 'mt-1.5' : undefined}>
              {line}
            </p>
          ))}
        </div>
        {/* A coral box; its top edge sits as far below the message as the heading sits above it (13px = the
            heading's half line spacing, about 5px, plus its 8px margin). */}
        <button
          type="button"
          onClick={onClose}
          className="mt-[13px] border-2 border-coral px-[18px] py-[11px] text-[11px] leading-[1.5] font-bold tracking-[0.18em] text-coral uppercase hover:bg-coral/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
        >
          {button}
        </button>
      </div>
    </div>
  )
}
