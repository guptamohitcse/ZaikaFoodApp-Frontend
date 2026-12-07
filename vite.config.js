import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: [
        'images/hero/pizza.png',
        'images/hero/burger.png',
        'images/hero/food.png',
        'images/hero/tomato.png',
        'images/hero/pasta-dish.jpg',
      ],
      manifest: {
        name: 'Zaika — Artisanal Food & Delivery',
        short_name: 'Zaika',
        description: 'Wood-fired sourdough pizza, dry-aged smash burgers, and coastal pasta.',
        theme_color: '#0A0A0A',
        background_color: '#0A0A0A',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/images/hero/pizza.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/images/hero/burger.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/images/hero/burger.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        navigateFallback: '/index.html',
        globPatterns: ['**/*.{js,css,html,ico,png,jpg,webp,woff2}'],
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'zaika-images',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
          {
            urlPattern: ({ url, request }) =>
              request.method === 'GET' && url.pathname.startsWith('/api/products'),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'zaika-menu-api',
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24,
              },
            },
          },
          {
            urlPattern: ({ url, request }) =>
              request.method !== 'GET' ||
              url.pathname.startsWith('/api/auth') ||
              url.pathname.startsWith('/api/2fa') ||
              url.pathname.startsWith('/api/cart') ||
              url.pathname.startsWith('/api/checkout') ||
              url.pathname.startsWith('/api/orders') ||
              url.pathname.startsWith('/api/addresses'),
            handler: 'NetworkOnly',
          },
        ],
      },
    }),
  ],
});
