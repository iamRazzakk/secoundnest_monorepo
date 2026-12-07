import { expect, test } from '@playwright/test'
import { expectNoSeriousViolations, login, OWNER } from './helpers'

test('login page', async ({ page }) => {
  await page.goto('/login')
  await expect(page.getByRole('heading', { name: 'Sign in to your garage' })).toBeVisible()
  await expectNoSeriousViolations(page, 'login')
})

test.describe('as owner', () => {
  test.beforeEach(async ({ page }) => login(page, OWNER))

  test('job board', async ({ page }) => {
    await expect(page.getByRole('link', { name: /open job$/ }).first()).toBeVisible()
    await expectNoSeriousViolations(page, 'job board')
  })

  test('job detail', async ({ page }) => {
    await page
      .getByRole('link', { name: /open job$/ })
      .first()
      .click()
    await expect(page.getByRole('link', { name: 'Create estimate' })).toBeVisible()
    await expectNoSeriousViolations(page, 'job detail')
  })

  test('estimates list', async ({ page }) => {
    await page.goto('/estimates')
    await expect(page.getByRole('heading', { name: 'Estimates', level: 1 })).toBeVisible()
    await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
    await expectNoSeriousViolations(page, 'estimates')
  })

  test('settings', async ({ page }) => {
    await page.goto('/settings')
    await expect(page.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible()
    await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
    await expectNoSeriousViolations(page, 'settings')
  })
})
