import type { MetadataRoute } from 'next'

/** M13: installable PWA. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'SecondNest',
    short_name: 'SecondNest',
    description: 'Garage management with live job tracking, estimates and payments.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#ffffff',
    theme_color: '#b4461f',
    lang: 'en-IN',
    categories: ['business', 'productivity'],
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/pwa-icon/192', sizes: '192x192', type: 'image/png' },
      { src: '/pwa-icon/512', sizes: '512x512', type: 'image/png' },
      { src: '/pwa-icon/512', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
