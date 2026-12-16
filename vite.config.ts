import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: process.env.GITHUB_PAGES ? '/mdviewer/' : '/',
  build: { target: 'es2022', chunkSizeWarningLimit: 4000 },
  test: { environment: 'jsdom' },
});
