import { expect, test } from '@playwright/test'

// Uses /j/demo-ready: invoice issued and unpaid.
test('pay the invoice with a simulated success and see the receipt', async ({ page }) => {
  await page.goto('/j/demo-ready/invoice')
  await expect(page.getByRole('heading', { name: 'Amount due' })).toBeVisible()

  await page.getByRole('button', { name: /^Pay ₹/ }).click()
  const checkout = page.getByRole('dialog', { name: 'Razorpay checkout (simulated)' })
  await expect(checkout).toBeVisible()
  await checkout.getByRole('button', { name: 'Simulate success' }).click()
  await expect(checkout).toBeHidden()

  await expect(page.getByRole('heading', { name: 'Payment successful' })).toBeVisible()
  const paymentId = (await page.locator('dd.font-mono').first().textContent())?.trim() ?? ''
  expect(paymentId).toMatch(/^pay_TEST\w+$/)

  await page.getByRole('link', { name: 'Download PDF receipt' }).click()
  await expect(page).toHaveURL(/\/j\/demo-ready\/receipt$/)
  const receipt = page.getByRole('article', { name: 'Payment receipt' })
  await expect(receipt.getByRole('heading', { name: 'Payment receipt' })).toBeVisible()
  await expect(receipt).toContainText(paymentId)
  await expect(receipt).toContainText('Coastal Car Care')
})
