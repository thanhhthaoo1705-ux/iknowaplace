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

/** Billing is switched off once the month's actual cost reaches the budget (whatever the budget is set to: £70 from launch, £5 later). */
export function shouldStopBilling(notification) {
  return Boolean(notification) && notification.budgetAmount > 0 && notification.costAmount >= notification.budgetAmount
}
