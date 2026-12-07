import { expect, test } from '@playwright/test'

// Uses /j/demo: the only seed with an undecided estimate.
test('approve 3 items, decline 1 and send: the status page reflects it', async ({ page }) => {
  await page.goto('/j/demo/estimate')
  await expect(page.getByText('4 of 4 items left to decide')).toBeVisible()

  const groups = page.getByRole('radiogroup', { name: /^Decision for / })
  await expect(groups).toHaveCount(4)
  await groups.nth(0).getByRole('radio', { name: 'Decline' }).click()
  for (const i of [1, 2, 3]) await groups.nth(i).getByRole('radio', { name: 'Approve' }).click()

  await expect(page.getByText('All items decided')).toBeVisible()
  await expect(page.getByText('1 declined item is not included.')).toBeVisible()

  await page.getByRole('button', { name: /Submit decisions/ }).click()
  const dialog = page.getByRole('dialog', { name: 'Send your decisions?' })
  await expect(dialog).toContainText('3 approved items and skip the 1 declined')
  await dialog.getByRole('button', { name: 'Yes, send to garage' }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByText(/decisions sent/)).toBeVisible()

  await page.goto('/j/demo')
  await expect(page.getByText('Thanks for approving 3 of 4 items.', { exact: false })).toBeVisible()
})
