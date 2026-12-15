import { defineConfig } from 'vitest/config';

// Production builds are served from GitHub Pages at /pt-game/.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/pt-game/' : '/',
  test: {
    include: ['src/**/*.test.ts'],
  },
}));
