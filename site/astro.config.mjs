import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://barnochata.com',
  output: 'static',
  trailingSlash: 'always',
  compressHTML: true,
  build: {
    format: 'directory',
    assets: 'i',
  },
});
