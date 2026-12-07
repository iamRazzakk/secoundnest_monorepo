import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

/** Match modules of the given npm packages (works with / and \ path separators). */
const vendor = (...pkgs: string[]) =>
  new RegExp(String.raw`node_modules[\\/](${pkgs.join('|')})[\\/]`)

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // M13: installable PWA + offline app shell.
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'SecondNest Garage',
        short_name: 'SecondNest',
        description: 'Garage management for SecondNest garages',
        theme_color: '#0a0a0a',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        // TODO: replace with real 192/512 PNG icons once the logo is ready.
        icons: [{ src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
      workbox: {
        navigateFallback: '/index.html',
        // API data is cached by TanStack Query + IndexedDB, not by the service worker.
        navigateFallbackDenylist: [/^\/api/],
      },
      devOptions: { enabled: false },
    }),
  ],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
  server: { port: 5173 },
  build: {
    rolldownOptions: {
      output: {
        // Long-lived vendor chunks: app deploys do not bust the cache for libraries.
        codeSplitting: {
          groups: [
            { name: 'react', test: vendor('react', 'react-dom', 'scheduler') },
            { name: 'router', test: vendor('react-router', 'react-router-dom') },
            { name: 'query', test: vendor(String.raw`@tanstack[\\/][^\\/]+`) },
            { name: 'zod', test: vendor('zod') },
            { name: 'dexie', test: vendor('dexie', 'dexie-react-hooks') },
            {
              name: 'ui',
              test: vendor('radix-ui', String.raw`@radix-ui[\\/][^\\/]+`, 'lucide-react', 'sonner'),
            },
          ],
        },
      },
    },
  },
})
