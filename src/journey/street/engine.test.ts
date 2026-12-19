// The street's listing logic (filter cascade and street order), tested in the engine ported from the prototype.
import { describe, expect, it } from 'vitest'
import { cascade, mix, NOF, VIEW_KEY, type ShortPlace } from './engine.js'

const place = (n: string, over: Partial<ShortPlace> = {}): ShortPlace => ({
  id: n, n, nb: 'Soho', z: 'Central', z2: '', t: 'Restaurant', g: 'French', c: 'French', p: '££', o: ['date-night'], d: '', f: false, ai: false, b: '', gid: '',
  ...over,
})

const pool = [
  place('A', { nb: 'Soho', t: 'Wine bar', g: 'French', p: '££', f: true }),
  place('B', { nb: 'Soho', t: 'Restaurant', g: 'Italian', p: '£££' }),
  place('C', { nb: 'Chinatown', t: 'Restaurant', g: 'Chinese', p: '£' }),
  place('D', { nb: 'Covent Garden', t: 'Cocktail bar', g: 'French', p: '££' }),
]

describe('filter cascade', () => {
  it('asks neighbourhood → type → cuisine → price, with counts, opening one question at a time', () => {
    const r = cascade(pool, NOF)
    expect(r.qs.map((q) => q.key)).toEqual(['nbs', 'types', 'cuisines', 'prices'])
    expect(r.qs[0].n).toEqual({ Soho: 2, Chinatown: 1, 'Covent Garden': 1 })
    expect(r.nOpen).toBe(1)
    expect(r.showPick).toBe(true)
    expect(r.nPicks).toBe(1)
  })

  it('offers only what the answers above leave, and skips a question with one option', () => {
    const r = cascade(pool, { ...NOF, nbs: ['Soho'], done: ['nbs'] })
    expect(r.qs.find((q) => q.key === 'types')?.vals).toEqual(['Restaurant', 'Wine bar'])
    const one = cascade(pool, { ...NOF, nbs: ['Chinatown'], done: ['nbs'] })
    expect(one.qs.map((q) => q.key)).toEqual(['nbs'])
  })

  it('drops later answers that no longer fit', () => {
    const r = cascade(pool, { ...NOF, nbs: ['Chinatown'], prices: ['££'], done: ['nbs', 'prices'] })
    expect(r.f.prices).toEqual([])
  })

  it('price range picks exact bands', () => {
    const r = cascade(pool, { ...NOF, prices: ['££', '£'] })
    expect(r.f.prices).toEqual(['££', '£'])
  })

  it("Insider's picks only keeps just the picks", () => {
    const r = cascade(pool, { ...NOF, pick: true })
    expect(r.f.pick).toBe(true)
    expect(r.qs).toEqual([]) // one place left: nothing more to ask
  })
})

describe('street order', () => {
  const list = [
    ...['P1', 'P2', 'P3'].map((n) => place(n, { f: true })),
    ...['O1', 'O2', 'O3', 'O4'].map((n) => place(n)),
  ]

  it('puts two picks first, then two others and one pick', () => {
    const out = mix(list, 42).map((p) => (p.f ? 'P' : 'O')).join('')
    expect(out).toBe('PPOOPOO')
  })

  it('is the same for one visit (same seed) and keeps every place', () => {
    expect(mix(list, 7).map((p) => p.n)).toEqual(mix(list, 7).map((p) => p.n))
    expect(mix(list, 7).map((p) => p.n).sort()).toEqual(list.map((p) => p.n).sort())
  })
})

describe('view preference', () => {
  it('is kept under the agreed key', () => {
    expect(VIEW_KEY).toBe('iknowaplace.view')
  })
})
