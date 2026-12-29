// The street's listing logic (filter questions and street order), tested in the engine ported from the prototype.
import { describe, expect, it } from 'vitest'
import { cascade, mix, NOF, VIEW_KEY, type ShortPlace } from './engine.js'

const place = (n: string, over: Partial<ShortPlace> = {}): ShortPlace => ({
  id: n, n, nb: 'Soho', a: '', z: 'Central', z2: '', t: 'Restaurant', g: 'French', c: 'French', p: '££', o: ['date-night'], d: '', f: false, ai: false, b: '', w: '', m: '', md: false, gid: '',
  ...over,
})

const pool = [
  place('A', { nb: 'Soho', t: 'Wine bar', g: 'French', p: '££', f: true }),
  place('B', { nb: 'Soho', t: 'Restaurant', g: 'Italian', p: '£££' }),
  place('C', { nb: 'Chinatown', t: 'Restaurant', g: 'Chinese', p: '£' }),
  place('D', { nb: 'Covent Garden', t: 'Cocktail bar', g: 'French', p: '££' }),
]

describe('filter questions', () => {
  it('asks neighbourhood, type, cuisine and price, all open at once, with counts', () => {
    const r = cascade(pool, NOF)
    expect(r.qs.map((q) => q.key)).toEqual(['nbs', 'types', 'cuisines', 'prices'])
    expect(r.nOpen).toBe(4)
    expect(r.qs[0].n).toEqual({ Soho: 2, Chinatown: 1, 'Covent Garden': 1 })
    expect(r.qs.find((q) => q.key === 'prices')?.vals).toEqual(['£', '££', '£££'])
    expect(r.showPick).toBe(true)
    expect(r.nPicks).toBe(1)
  })

  it('can start with any question: a price narrows the questions above it too', () => {
    const r = cascade(pool, { ...NOF, prices: ['££'] })
    expect(r.f.prices).toEqual(['££'])
    const nbs = r.qs.find((q) => q.key === 'nbs')
    expect(nbs?.vals).toEqual(['Covent Garden', 'Soho']) // Chinatown has no ££ place
    expect(nbs?.n).toEqual({ Soho: 1, 'Covent Garden': 1 })
    // A question still lists its own other options, so a second price can be added.
    expect(r.qs.find((q) => q.key === 'prices')?.vals).toEqual(['£', '££', '£££'])
  })

  it('never offers an option that would leave nothing', () => {
    const r = cascade(pool, { ...NOF, cuisines: ['French'] })
    expect(r.qs.find((q) => q.key === 'nbs')?.vals).toEqual(['Covent Garden', 'Soho'])
    expect(r.qs.find((q) => q.key === 'types')?.vals).toEqual(['Wine bar', 'Cocktail bar']) // the site's fixed order
  })

  it('skips a question left with one option, but keeps one that holds an answer', () => {
    const one = cascade(pool, { ...NOF, nbs: ['Chinatown'] })
    expect(one.qs.map((q) => q.key)).toEqual(['nbs'])
  })

  it('drops an answer that no longer fits once another changes', () => {
    // Chinese food is only in Chinatown: unticking Chinatown (the last answer changed) drops it.
    const r = cascade(pool, { ...NOF, nbs: ['Soho'], cuisines: ['Chinese'], last: 'nbs' })
    expect(r.f.cuisines).toEqual([])
    expect(r.f.nbs).toEqual(['Soho'])
  })

  it('keeps every combination it returns non-empty', () => {
    const fits = (f: typeof NOF) => pool.filter((p) => (!f.nbs.length || f.nbs.includes(p.nb)) && (!f.types.length || f.types.includes(p.t)) && (!f.cuisines.length || f.cuisines.includes(p.g)) && (!f.prices.length || f.prices.includes(p.p)))
    const tries = [
      { ...NOF, prices: ['£'], types: ['Wine bar'] },
      { ...NOF, nbs: ['Covent Garden'], cuisines: ['Italian', 'French'] },
      { ...NOF, types: ['Restaurant'], prices: ['££'] },
    ]
    for (const t of tries) {
      const r = cascade(pool, t)
      expect(fits(r.f).length).toBeGreaterThan(0)
    }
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
