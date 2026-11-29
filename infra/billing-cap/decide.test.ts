import { describe, expect, it } from 'vitest'
// @ts-expect-error: plain JavaScript file (deployed to Google as-is), no type declarations
import { readNotification, shouldStopBilling } from './decide.js'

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

  it('switches billing off only once the cost reaches the budget', () => {
    expect(shouldStopBilling({ costAmount: 4.99, budgetAmount: 5 })).toBe(false)
    expect(shouldStopBilling({ costAmount: 5, budgetAmount: 5 })).toBe(true)
    expect(shouldStopBilling({ costAmount: 12, budgetAmount: 5 })).toBe(true)
    expect(shouldStopBilling(undefined)).toBe(false)
    expect(shouldStopBilling({ costAmount: 0, budgetAmount: 0 })).toBe(false)
  })
})
