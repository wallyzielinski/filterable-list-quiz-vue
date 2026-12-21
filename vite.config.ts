import VitePluginSvgSpritemap from '@spiriit/vite-plugin-svg-spritemap';
import react from '@vitejs/plugin-react';
import autoprefixer from 'autoprefixer';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    react(),
    // Builds one <symbol> sprite from src/icons. Ids are the file names (no prefix),
    // matching the ids the Gulp sprite used, e.g. `icon-x` or `bodyType-suv`.
    VitePluginSvgSpritemap('./src/icons/*.svg', { prefix: false }),
  ],
  css: {
    postcss: { plugins: [autoprefixer()] },
  },
  server: { port: 5173 },
  preview: { port: 4173, strictPort: true },
});
