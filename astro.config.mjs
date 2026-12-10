// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  build: {
    // The CSS is small (about 5 KiB per page), so inline it: no render-blocking stylesheet requests.
    inlineStylesheets: 'always',
  },
});
