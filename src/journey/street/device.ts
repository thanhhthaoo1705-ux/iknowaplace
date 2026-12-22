// Which devices get the 3D street. Phones don't (owner, 22 Dec 2026): the street prepares every building
// picture of all five streets, far more memory than a phone browser allows (an iPhone closed the tab), so
// phones browse the same places in the List view.

/** A phone's screen is narrower than this on its shorter side (CSS pixels); tablets and laptops are wider. */
export const PHONE_MAX_SIDE = 640

/**
 * Whether a screen is a phone's: touch first, and small. It goes by the whole screen, not the window, so
 * turning the phone sideways never switches the street on mid-visit.
 */
export function isPhoneScreen(touchFirst: boolean, screenWidth: number, screenHeight: number): boolean {
  return touchFirst && Math.min(screenWidth, screenHeight) < PHONE_MAX_SIDE
}

/** Whether this device is a phone (see `isPhoneScreen`). */
export function isPhone(): boolean {
  if (typeof window === 'undefined' || !window.screen) return false
  const touchFirst = window.matchMedia?.('(pointer: coarse)').matches ?? false
  return isPhoneScreen(touchFirst, window.screen.width, window.screen.height)
}
