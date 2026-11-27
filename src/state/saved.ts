// Saved (♡) places, shared by every screen. Uses React's useSyncExternalStore so that
// saving on one card updates the header count and the Saved page at once.

import { useSyncExternalStore } from 'react'
import { KEYS, parseSavedIds, readItem, restoreId, toggleId, writeItem } from './storage.ts'

let savedIds = parseSavedIds(readItem(KEYS.saved))
const listeners = new Set<() => void>()

function setSaved(next: string[]) {
  savedIds = next
  writeItem(KEYS.saved, JSON.stringify(next))
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  // Keep tabs in sync: saving in one tab updates the others.
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEYS.saved) {
      savedIds = parseSavedIds(event.newValue)
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useSavedIds(): string[] {
  return useSyncExternalStore(subscribe, () => savedIds)
}

export function toggleSaved(id: string): void {
  setSaved(toggleId(savedIds, id))
}

export function undoRemove(id: string, index: number): void {
  setSaved(restoreId(savedIds, id, index))
}
