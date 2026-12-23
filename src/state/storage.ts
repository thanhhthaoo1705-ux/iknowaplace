// What the site remembers in the browser (localStorage): saved places, the last search,
// the date of the last visit and today's Google photo count
// and whether a phone visitor has seen the "Best on a laptop" note. Nothing leaves the device.
//
// localStorage can be unavailable (private browsing, blocked storage), so every read and
// write is wrapped: the site still works, it just won't remember.

export const KEYS = {
  saved: 'iknowaplace:saved',
  lastSearch: 'iknowaplace:last-search',
  lastVisit: 'iknowaplace:last-visit',
  /** How many Google photos this browser has used today (a count only, no Google content). */
  photoAllowance: 'iknowaplace:photo-allowance',
  /** Set once a phone visitor has closed the "Best on a laptop" note. */
  phoneNotice: 'iknowaplace:phone-notice',
} as const

function storage(): Storage | undefined {
  try {
    return globalThis.localStorage
  } catch {
    return undefined
  }
}

export function readItem(key: string): string | null {
  try {
    return storage()?.getItem(key) ?? null
  } catch {
    return null
  }
}

export function writeItem(key: string, value: string): void {
  try {
    storage()?.setItem(key, value)
  } catch {
    // Storage full or blocked: nothing to do.
  }
}

/** Reads the saved list, ignoring anything that isn't a list of ids. */
export function parseSavedIds(raw: string | null): string[] {
  if (!raw) return []
  try {
    const value: unknown = JSON.parse(raw)
    return Array.isArray(value) ? [...new Set(value.filter((v): v is string => typeof v === 'string'))] : []
  } catch {
    return []
  }
}

/** Adds the id if it isn't saved, removes it if it is. Newest saves go first. */
export function toggleId(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids]
}

/** Puts an id back at its old position (used by "Undo"). */
export function restoreId(ids: string[], id: string, index: number): string[] {
  if (ids.includes(id)) return ids
  const next = [...ids]
  next.splice(Math.min(Math.max(index, 0), next.length), 0, id)
  return next
}
