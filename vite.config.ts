import VitePluginSvgSpritemap from '@spiriit/vite-plugin-svg-spritemap';
import react from '@vitejs/plugin-react';
import autoprefixer from 'autoprefixer';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    react(),
    // Builds one <symbol> sprite from src/icons. Ids are the file names (no prefix),
    // matching the ids the Gulp sprite used, e.g. `icon-x` or `bodyType-suv`.
    VitePluginSvgSpritemap('./src/icons/*.svg', {
      prefix: false,
      svgo: {
        plugins: [
          {
            name: 'preset-default',
            params: {
              overrides: {
                // Disabled by the plugin's own defaults, which this config replaces
                removeEmptyAttrs: false,
                moveGroupAttrsToElems: false,
                collapseGroups: false,
                // The logos share class names like .cls-1 with different rules. In one
                // sprite those <style> rules would apply to every icon, so inline them.
                inlineStyles: { onlyMatchedOnce: false },
              },
            },
          },
        ],
      },
    }),
  ],
  css: {
    postcss: { plugins: [autoprefixer()] },
  },
  server: { port: 5173 },
  preview: { port: 4173, strictPort: true },
});
