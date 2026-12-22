import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
export default defineConfig({
  output: 'static',
  trailingSlash: 'always',
  site: 'https://estelaparetas.es',
  integrations: [sitemap()]
});