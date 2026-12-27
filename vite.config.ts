import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Relative paths, so the app works under any GitHub Pages address.
  base: './',
  // Old iPhones stop at iOS 15.
  build: { target: ['safari15.4', 'chrome100', 'firefox100'] },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.png'],
      manifest: {
        name: 'Archie Saves Christmas',
        short_name: 'Archie',
        description: 'Seven little Christmas adventures with Archie.',
        lang: 'en',
        display: 'standalone',
        orientation: 'portrait',
        start_url: './',
        background_color: '#131d38',
        theme_color: '#131d38',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,png,woff2}'] },
    }),
  ],
  test: { environment: 'jsdom' },
})
