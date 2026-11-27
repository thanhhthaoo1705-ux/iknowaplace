// Shared Tailwind class names, so buttons and chips look the same everywhere.
// The candle-glow design pass will refine these in one place.

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember'

export const primaryButton = `inline-flex items-center gap-2 rounded-full bg-ember px-5 py-3 font-medium text-night hover:opacity-90 ${focus}`

export const secondaryButton = `inline-flex items-center gap-2 rounded-full border border-ember px-4 py-2 text-ember hover:bg-ember hover:text-night ${focus}`

export const textLink = `underline underline-offset-4 hover:text-ember ${focus}`

/** A pill used for neighbourhoods and filter options. */
export function chip(selected = false): string {
  const state = selected
    ? 'border-ember bg-ember text-night'
    : 'border-parchment/30 text-parchment hover:border-ember'
  return `inline-flex min-h-11 items-center gap-1 rounded-full border px-4 py-2 text-sm ${state} ${focus}`
}

/** A large tappable card-like option (the occasion choices). */
export const bigOption = `block rounded-2xl border border-parchment/20 p-5 hover:border-ember ${focus}`
