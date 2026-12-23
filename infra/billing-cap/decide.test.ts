import { describe, expect, it } from 'vitest'
// @ts-expect-error: plain JavaScript file (deployed to Google as-is), no type declarations
import { readNotification, shouldStopBilling, stopAt } from './decide.js'

const encode = (data: unknown) => Buffer.from(JSON.stringify(data)).toString('base64')

describe('billing cap', () => {
  it('reads a budget notification', () => {
    const n = readNotification(encode({ costAmount: 1.2, budgetAmount: 5, currencyCode: 'GBP' }))
    expect(n).toMatchObject({ costAmount: 1.2, budgetAmount: 5 })
  })

  it('ignores anything that is not a budget notification', () => {
    expect(readNotification(encode({ hello: 'world' }))).toBeUndefined()
    expect(readNotification('not base64 json')).toBeUndefined()
    expect(readNotification(undefined)).toBeUndefined()
  })

  it('stops at £68 on the £70 budget, and at the same share of any other budget', () => {
    expect(stopAt(70)).toBe(68)
    expect(stopAt(5)).toBe(4.86)
    expect(shouldStopBilling({ costAmount: 67.99, budgetAmount: 70 })).toBe(false)
    expect(shouldStopBilling({ costAmount: 68, budgetAmount: 70 })).toBe(true)
  })

  it('switches billing off only once the cost reaches the stop point', () => {
    expect(shouldStopBilling({ costAmount: 4.85, budgetAmount: 5 })).toBe(false)
    expect(shouldStopBilling({ costAmount: 4.86, budgetAmount: 5 })).toBe(true)
    expect(shouldStopBilling({ costAmount: 12, budgetAmount: 5 })).toBe(true)
    expect(shouldStopBilling(undefined)).toBe(false)
    expect(shouldStopBilling({ costAmount: 0, budgetAmount: 0 })).toBe(false)
  })
})
