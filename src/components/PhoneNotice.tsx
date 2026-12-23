import { useState } from 'react'
import { isPhone } from '../journey/street/device'
import { KEYS, readItem, writeItem } from '../state/storage'

// A one-time note for phone visitors: the site is at its best on a laptop, where each area has a 3D
// candlelit street to walk (phones get the List view only, see device.ts). It shows on the first visit,
// over whatever screen they land on, and never again once closed.
export default function PhoneNotice() {
  const [open, setOpen] = useState(() => isPhone() && readItem(KEYS.phoneNotice) === null)
  if (!open) return null

  const close = () => {
    writeItem(KEYS.phoneNotice, 'seen')
    setOpen(false)
  }

  return (
    <aside
      aria-label="An insider's tip"
      className="fixed inset-x-4 bottom-[max(16px,env(safe-area-inset-bottom))] z-50 animate-[fade-in_.6s_.8s_both] rounded-sm border border-cream/20 bg-navy/90 p-5 font-[family-name:var(--font-hanken)] text-cream shadow-[0_8px_32px_rgba(0,0,0,0.5)] backdrop-blur-md"
    >
      <p className="text-[11px] leading-[1.9] font-bold tracking-[0.2em] text-mist uppercase">An insider’s tip</p>
      <p className="mt-2 text-[15px] leading-[1.5]">
        Come back on a laptop and I’ll walk you down each neighbourhood’s candlelit street. For now, here’s the list: same places, same glow.
      </p>
      <button
        type="button"
        onClick={close}
        className="mt-4 py-2 text-[11px] font-bold tracking-[0.18em] text-coral uppercase focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-coral"
      >
        Lead the way
      </button>
    </aside>
  )
}
