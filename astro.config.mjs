import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://chinesecolors.org',
  output: 'static',
  build: { format: 'directory' },
  integrations: [sitemap()],
});
