import { useEffect, useRef } from 'react'

// "An insider's tip" for phone visitors: the site is at its best on a laptop, where each area has a 3D
// candlelit street to walk (phones get the List view only, see device.ts). A circle in the middle of the
// screen, first thing on every visit (owner, 23 Dec 2026); the entry film waits on its first frame until
// "Lead the way" is tapped (JourneyStage holds it). Nothing is remembered between visits.
export default function PhoneNotice({ onClose }: { onClose: () => void }) {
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
        aria-labelledby="phone-notice-title"
        aria-describedby="phone-notice-text"
        className="grid aspect-square w-[min(90vw,360px)] place-content-center justify-items-center rounded-full border border-cream/25 bg-navy/90 px-[13%] text-center shadow-[0_0_60px_rgba(255,170,90,0.18),0_12px_40px_rgba(0,0,0,0.6)] backdrop-blur-md outline-none"
      >
        <p id="phone-notice-title" className="text-[11px] leading-[1.9] font-bold tracking-[0.2em] text-mist uppercase">
          An insider’s tip
        </p>
        <p id="phone-notice-text" className="mt-2 text-[clamp(14px,4vw,15px)] leading-[1.5]">
          Come back on a laptop and I’ll walk you down each neighbourhood’s candlelit street. For now, here’s the list: same places, same glow.
        </p>
        {/* A coral box; its top edge sits as far below the message as the heading sits above it (13px = the
            heading's half line spacing, about 5px, plus its 8px margin). */}
        <button
          type="button"
          onClick={onClose}
          className="mt-[13px] border-2 border-coral px-[18px] py-[11px] text-[11px] leading-[1.5] font-bold tracking-[0.18em] text-coral uppercase hover:bg-coral/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
        >
          Lead the way
        </button>
      </div>
    </div>
  )
}
