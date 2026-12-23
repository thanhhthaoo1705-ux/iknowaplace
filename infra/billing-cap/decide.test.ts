import { describe, expect, it } from 'vitest'
// @ts-expect-error: plain JavaScript file (deployed to Google as-is), no type declarations
import { readNotification, shouldStopBilling, stopAt } from './decide.js'

const encode = (data: unknown) => Buffer.from(JSON.stringify(data)).toString('base64')

describe('billing cap', () => {
  it('reads a budget notification', () => {
    const n = readNotification(encode({ costAmount: 1.2, budgetAmount: 100, currencyCode: 'GBP' }))
    expect(n).toMatchObject({ costAmount: 1.2, budgetAmount: 100 })
  })

  it('ignores anything that is not a budget notification', () => {
    expect(readNotification(encode({ hello: 'world' }))).toBeUndefined()
    expect(readNotification('not base64 json')).toBeUndefined()
    expect(readNotification(undefined)).toBeUndefined()
  })

  it('stops a little before the budget, at the same share of any budget', () => {
    expect(stopAt(100)).toBe(97.14)
    expect(stopAt(1000)).toBe(971.4)
  })

  it('switches billing off only once the cost reaches the stop point', () => {
    expect(shouldStopBilling({ costAmount: 97.13, budgetAmount: 100 })).toBe(false)
    expect(shouldStopBilling({ costAmount: 97.14, budgetAmount: 100 })).toBe(true)
    expect(shouldStopBilling({ costAmount: 240, budgetAmount: 100 })).toBe(true)
    expect(shouldStopBilling(undefined)).toBe(false)
    expect(shouldStopBilling({ costAmount: 0, budgetAmount: 0 })).toBe(false)
  })
})
