import { describe, expect, it } from 'vitest'
import { siteTarget } from './qualify.ts'

describe('siteTarget', () => {
  it('finds a human pick under its answer-key evidence, with its booking link', () => {
    expect(siteTarget({ id: 'dorian', name: 'Dorian', neighbourhood: 'Notting Hill', source: 'insider', bookingUrl: 'https://b.example' })).toEqual({
      key: 'key-dorian',
      name: 'Dorian',
      neighbourhood: 'Notting Hill',
      booking: 'https://b.example',
    })
  })

  it('finds an AI-found place under its OpenStreetMap key; no link means ""', () => {
    expect(siteTarget({ id: 'x', name: 'X', neighbourhood: 'Soho', source: 'ai', osmId: 'node/123' })).toMatchObject({ key: 'node-123', booking: '' })
  })
})
