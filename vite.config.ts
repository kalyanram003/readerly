import { existsSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

// With a custom domain (public/CNAME) the site is served from the root;
// on kalyanram003.github.io it lives under /readerly/.
const domain = existsSync('public/CNAME') ? readFileSync('public/CNAME', 'utf8').trim() : '';
const base = domain ? '/' : process.env.GITHUB_PAGES ? '/readerly/' : '/';

// Absolute address for link previews (og:image must be a full URL).
process.env.VITE_SITE_URL = domain ? `https://${domain}/` : 'https://kalyanram003.github.io/readerly/';

export default defineConfig({
  base,
  build: { target: 'es2022', chunkSizeWarningLimit: 4000 },
  test: { environment: 'jsdom' },
});
