import { expect, it } from 'vitest'
import { places } from './places.ts'

it('hides the website of places whose site looks hacked, but keeps them bookable', () => {
  const branches = places.filter((p) => p.id.startsWith('passione-vino-'))
  expect(branches).toHaveLength(2)
  for (const p of branches) {
    expect(p.websiteUrl).toBeUndefined()
    expect(p.bookingUrl).toContain('opentable.co.uk')
  }
})
