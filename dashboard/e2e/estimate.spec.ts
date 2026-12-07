import { expect, test } from '@playwright/test'
import { login, OWNER } from './helpers'

test('owner creates an estimate for a job and sends it', async ({ page }) => {
  await login(page, OWNER)

  // Open the first job on the board.
  await page
    .getByRole('link', { name: /open job$/ })
    .first()
    .click()
  await expect(page).toHaveURL(/\/jobs\/[^/]+$/)

  await page.getByRole('link', { name: 'Create estimate' }).click()
  await expect(page).toHaveURL(/\/estimates\/new\?jobId=/)
  await expect(page.getByRole('heading', { name: 'New estimate' })).toBeVisible()

  // One part: 2 × ₹1,250.50 at the default 28% GST.
  await page.getByLabel('Description').first().fill('Brake pads, front set')
  await page.getByLabel('Qty').first().fill('2')
  await page.getByLabel('Unit price (₹)').first().fill('1250.50')

  await page.getByRole('button', { name: 'Send to customer' }).click()

  await expect(page).toHaveURL(/\/estimates\/(?!new)[^/?]+$/)
  await expect(page.getByText(/^Sent to .+ on WhatsApp$/)).toBeVisible()
  await expect(page.getByText('Brake pads, front set').first()).toBeVisible()
  await expect(page.getByText('Sent', { exact: true }).first()).toBeVisible()
})
