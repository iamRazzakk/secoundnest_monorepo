import { expect, test } from '@playwright/test'
import { login, OWNER, TINY_PNG } from './helpers'

test('owner checks in a new vehicle and it appears on the job board', async ({ page }) => {
  await login(page, OWNER)
  await page.getByRole('link', { name: 'New check-in' }).first().click()
  await expect(page).toHaveURL(/\/check-in$/)

  // 1. Customer
  await page.getByLabel('Mobile number').fill('9000012345')
  await page.getByLabel('Customer name').fill('Anita Desai')
  await page.getByRole('button', { name: 'Continue' }).click()

  // 2. Vehicle
  await expect(page.getByRole('heading', { name: 'Which vehicle?' })).toBeVisible()
  await page.getByLabel('Registration number').fill('ka05mz4321')
  await expect(page.getByLabel('Registration number')).toHaveValue('KA 05 MZ 4321')
  await page.getByRole('radio', { name: 'SUV' }).click()
  await page.getByRole('button', { name: 'Continue' }).click()

  // 3. Five walk-around photos. The flow moves to the next missing angle after each one.
  await expect(page.getByRole('heading', { name: 'Walk-around photos' })).toBeVisible()
  const fileInput = page.locator('input[type="file"]')
  for (let i = 1; i <= 5; i++) {
    await fileInput.setInputFiles({
      name: `angle-${i}.png`,
      mimeType: 'image/png',
      buffer: TINY_PNG,
    })
    await expect(page.getByText(`${i} of 5 taken`)).toBeVisible()
  }
  await page.getByRole('button', { name: 'Review check-in' }).click()

  // 4. Review and submit
  await expect(page.getByRole('heading', { name: 'Review and check in' })).toBeVisible()
  await expect(page.getByText('Anita Desai')).toBeVisible()
  await expect(page.getByText('+91 9000012345')).toBeVisible()
  await page.getByRole('button', { name: 'Complete check-in' }).click()

  await expect(page.getByRole('heading', { name: 'Checked in' })).toBeVisible()
  await page.getByRole('link', { name: 'Go to job board' }).click()

  await expect(page).toHaveURL(/\/jobs$/)
  await expect(page.getByRole('link', { name: /Anita Desai\s*, KA 05 MZ 4321/ })).toBeVisible()
})
