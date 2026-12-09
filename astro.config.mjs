import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://fiarilorthopedics.com.mx', // Official production domain approved by FIARIL.
  trailingSlash: 'always',
  // Only canonical, indexable pages: the Lab and the 404 carry noindex and stay out (docs/seo/02, T-02/T-03).
  integrations: [sitemap({ filter: (page) => !new URL(page).pathname.startsWith('/lab/') && !/\/404\/?$/.test(new URL(page).pathname) })],
});
