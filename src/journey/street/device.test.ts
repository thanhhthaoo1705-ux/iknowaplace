// Which devices get the 3D street (device.ts).
import { describe, expect, it } from 'vitest'
import { isPhoneScreen } from './device'

describe('isPhoneScreen', () => {
  it('is a phone: a small touch screen, held either way', () => {
    expect(isPhoneScreen(true, 390, 844)).toBe(true) // iPhone, upright
    expect(isPhoneScreen(true, 844, 390)).toBe(true) // turned sideways
    expect(isPhoneScreen(true, 360, 780)).toBe(true) // small Android
  })

  it('is not a phone: a tablet, or a laptop however narrow its window', () => {
    expect(isPhoneScreen(true, 768, 1024)).toBe(false) // iPad
    expect(isPhoneScreen(false, 390, 844)).toBe(false) // mouse-first screen
    expect(isPhoneScreen(false, 1440, 900)).toBe(false) // laptop
  })
})
