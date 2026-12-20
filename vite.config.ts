import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

// Production builds (and `vite preview`) are served at /pt-game/, like GitHub Pages.
// The dev server stays at the root.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/pt-game/' : '/',
  // The dev server listens on the local network, so a phone on the same Wi-Fi
  // can test changes before they are pushed. A fixed port keeps its address
  // stable; if it is taken, Vite stops instead of moving to another one.
  server: { host: true, port: 5174, strictPort: true },
  plugins: [
    VitePWA({
      // The waiting worker is activated by src/pwa.ts, never mid-session.
      registerType: 'prompt',
      // Registration is hand-written in src/pwa.ts (no workbox-window at runtime).
      injectRegister: false,
      // Manifest and its icons are precached automatically; add the rest here.
      includeAssets: ['apple-touch-icon.png'],
      manifest: {
        name: 'Mi laboratorio de la tabla pitagórica',
        short_name: 'Tabla',
        // Same text as <meta name="description"> in index.html.
        description: 'Para descubrir de dónde sale cada resultado de la tabla de multiplicar. Sin anuncios, sin cuentas y funciona sin conexión.',
        lang: 'es',
        display: 'standalone',
        start_url: '.',
        scope: '.',
        background_color: '#fbfaf7',
        // Matches --bg (light). Pages override it per theme with <meta name="theme-color">.
        theme_color: '#fbfaf7',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{html,js,css,svg}'],
        cleanupOutdatedCaches: true,
        // Never serve the app shell for unknown files.
        navigateFallbackDenylist: [/\.[a-z0-9]+$/i],
      },
    }),
  ],
  test: {
    include: ['src/**/*.test.ts'],
  },
}));
