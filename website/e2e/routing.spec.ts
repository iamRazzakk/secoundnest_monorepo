import { expect, test } from '@playwright/test'

test('an unknown token is a real 404', async ({ page, request }) => {
  const response = await page.goto('/j/nope')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'This link is not valid' })).toBeVisible()

  expect((await request.get('/j/nope/estimate')).status()).toBe(404)
  expect((await request.get('/j/nope/manifest.webmanifest')).status()).toBe(404)
})

test.describe('install from a magic link', () => {
  test('the portal links its own manifest; the landing page keeps the site one', async ({
    page,
  }) => {
    await page.goto('/j/demo')
    await expect(page.locator('head link[rel="manifest"]')).toHaveAttribute(
      'href',
      '/j/demo/manifest.webmanifest',
    )
    await expect(page.locator('meta[name="theme-color"][media*="light"]')).toHaveAttribute(
      'content',
      '#b4421a',
    )

    await page.goto('/')
    await expect(page.locator('head link[rel="manifest"]')).toHaveAttribute(
      'href',
      '/manifest.webmanifest',
    )
  })

  test('the token manifest opens and stays on the customer portal', async ({ request }) => {
    const response = await request.get('/j/demo/manifest.webmanifest')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('application/manifest+json')
    const manifest = await response.json()
    expect(manifest).toMatchObject({
      id: '/j/demo',
      start_url: '/j/demo',
      scope: '/j/demo',
      name: 'Speedline Motors',
      display: 'standalone',
      theme_color: '#b4421a',
    })
    expect(manifest.icons.length).toBeGreaterThan(0)
  })

  test('each garage brands its own install', async ({ page, request }) => {
    const manifest = await (await request.get('/j/demo-ready/manifest.webmanifest')).json()
    expect(manifest).toMatchObject({
      name: 'Coastal Car Care',
      start_url: '/j/demo-ready',
      theme_color: '#0f6a6e',
      background_color: '#0f6a6e',
    })

    await page.goto('/j/demo-ready')
    await expect(page.locator('meta[name="theme-color"][media*="light"]')).toHaveAttribute(
      'content',
      '#0f6a6e',
    )
  })
})
