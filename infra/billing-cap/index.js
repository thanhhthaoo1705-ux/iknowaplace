// The the budget hard cap for the iknowaplace-places Google Cloud project (see docs/PRODUCT.md).
//
// A Cloud Run function that listens to the "billing-cap" Pub/Sub topic. When the budget
// notification says this month's cost has reached the budget, it unlinks the project from
// its billing account. Every paid Google request (photos, hours) then stops, and the site
// shows its candle-glow fallback. Re-enable by linking billing again in the console.
//
// Based on Google's documented pattern: https://cloud.google.com/billing/docs/how-to/disable-billing-with-notifications
// Deployed by infra/billing-cap/setup.sh.

import { CloudBillingClient } from '@google-cloud/billing'
import functions from '@google-cloud/functions-framework'
import { readNotification, shouldStopBilling } from './decide.js'

const PROJECT_NAME = `projects/${process.env.PROJECT_ID}`
const billing = new CloudBillingClient()

functions.cloudEvent('stopBilling', async (event) => {
  const notification = readNotification(event.data?.message?.data)
  if (!notification) {
    console.log('Not a budget notification; ignored.')
    return
  }
  const { costAmount, budgetAmount, currencyCode } = notification
  if (!shouldStopBilling(notification)) {
    console.log(`Cost ${costAmount} of ${budgetAmount} ${currencyCode}: under the cap, nothing to do.`)
    return
  }

  // No "is it already off?" check first: reading billing info needs extra permissions, and
  // unlinking an already-unlinked project is harmless. This keeps the function's role minimal.
  await billing.updateProjectBillingInfo({ name: PROJECT_NAME, projectBillingInfo: { billingAccountName: '' } })
  console.log(`Cost ${costAmount} reached the cap of ${budgetAmount} ${currencyCode}: billing switched off for ${PROJECT_NAME}.`)
})
