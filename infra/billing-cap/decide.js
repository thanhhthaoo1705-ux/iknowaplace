// The switch-off's only decision, kept separate from Google's libraries so it can be tested.
//
// Google Cloud Billing sends a budget notification to the "billing-cap" Pub/Sub topic
// several times a day. The message's data is base64-encoded JSON such as:
//   { "budgetDisplayName": "iknowaplace cap", "costAmount": 5.12, "budgetAmount": 5, "currencyCode": "GBP", ... }
// See https://cloud.google.com/billing/docs/how-to/budgets-programmatic-notifications

/** Reads a Pub/Sub budget notification. Returns undefined if it isn't one. */
export function readNotification(base64Data) {
  try {
    const data = JSON.parse(Buffer.from(base64Data ?? '', 'base64').toString('utf8'))
    if (typeof data.costAmount !== 'number' || typeof data.budgetAmount !== 'number') return undefined
    return data
  } catch {
    return undefined
  }
}

/**
 * Billing is switched off a little before the budget, at 68/70 of it: £68 on the £70 launch
 * budget (owner, 23 Dec 2026), about £4.86 on the later £5 one. Google reports costs a few hours
 * late, so the gap leaves room for spend that is already on its way.
 */
export const STOP_SHARE = 68 / 70

export function stopAt(budgetAmount) {
  return Math.round(budgetAmount * STOP_SHARE * 100) / 100
}

export function shouldStopBilling(notification) {
  return Boolean(notification) && notification.budgetAmount > 0 && notification.costAmount >= stopAt(notification.budgetAmount)
}
