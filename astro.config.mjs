import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://volkan.ltd',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
});
