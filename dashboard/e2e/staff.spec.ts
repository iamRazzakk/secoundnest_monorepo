import { expect, test } from '@playwright/test'
import { expectNoSeriousViolations, login, STAFF } from './helpers'

test('staff do not see Settings and get a no-access screen on /settings', async ({ page }) => {
  await login(page, STAFF)

  const sidebar = page.getByRole('complementary')
  await expect(sidebar.getByRole('link', { name: 'Jobs' })).toBeVisible()
  await expect(sidebar.getByRole('link', { name: 'Services' })).toBeVisible()
  await expect(sidebar.getByRole('link', { name: 'Settings' })).toHaveCount(0)
  await expect(sidebar.getByText('Staff', { exact: true })).toBeVisible()

  // Command menu hides it too.
  await page.keyboard.press('Control+k')
  await expect(page.getByRole('option', { name: 'Jobs' })).toBeVisible()
  await expect(page.getByRole('option', { name: 'Settings' })).toHaveCount(0)
  await page.keyboard.press('Escape')

  await page.goto('/settings')
  await expect(
    page.getByRole('heading', { name: "You don't have access to Settings" }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Back to jobs' }).click()
  await expect(page).toHaveURL(/\/jobs$/)
})

test('staff see services read-only', async ({ page }) => {
  await login(page, STAFF)
  await page.goto('/services')
  await expect(page.getByRole('heading', { name: 'Services', level: 1 })).toBeVisible()
  await expect(page.getByText('Visible').first()).toBeVisible()
  await expect(
    page.getByRole('button', { name: /Add service|New service|New add-on/ }),
  ).toHaveCount(0)
  await expect(page.getByRole('switch')).toHaveCount(0)
})

test('the API refuses owner-only writes from a staff token', async ({ page }) => {
  await login(page, STAFF)
  // Call the app's own API client (served by Vite in dev) so the request carries the staff token.
  const statuses = await page.evaluate(async () => {
    type Call = (url: string, options?: { json?: unknown }) => Promise<Response>
    const url = '/src/lib/api-client.ts'
    const { api } = (await import(/* @vite-ignore */ url)) as {
      api: Record<'get' | 'put' | 'post' | 'delete', Call>
    }
    const status = (request: Promise<Response>) =>
      request.then(
        (r) => r.status,
        (e: { response?: Response }) => e.response?.status ?? 0,
      )
    return {
      settings: await status(api.put('settings/garage', { json: { name: 'Hacked' } })),
      createService: await status(api.post('services', { json: { name: 'X', price: 100 } })),
      deleteService: await status(api.delete('services/s_1')),
      markPaid: await status(api.post('invoices/inv_1/mark-paid-cash')),
      readServices: await status(api.get('services')),
    }
  })
  expect(statuses).toEqual({
    settings: 403,
    createService: 403,
    deleteService: 403,
    markPaid: 403,
    readServices: 200,
  })
})

test('no-access screen has no serious accessibility issues', async ({ page }) => {
  await login(page, STAFF)
  await page.goto('/settings')
  await expect(page.getByRole('heading', { name: /don't have access/ })).toBeVisible()
  await expectNoSeriousViolations(page, 'no access')
})
