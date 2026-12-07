import { expect, test } from '@playwright/test'

// Uses /j/demo-paid: paid and not rated yet.
test('a 5-star rating leads to the Google review link', async ({ page }) => {
  await page.goto('/j/demo-paid/rate')
  await page.getByRole('radio', { name: '5 stars, Excellent' }).click()
  await page.getByLabel('Comment (optional)').fill('Quick, honest and on time.')
  await page.getByRole('button', { name: 'Submit rating' }).click()

  await expect(page.getByRole('heading', { name: 'Thank you! Share it on Google?' })).toBeVisible()
  const review = page.getByRole('link', { name: 'Review us on Google' })
  await expect(review).toHaveAttribute('href', /search\.google\.com\/local\/writereview/)
  await expect(review).toHaveAttribute('target', '_blank')
  await expect(page.getByLabel('5 out of 5 stars')).toBeVisible()
})
