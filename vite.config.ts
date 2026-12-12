import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

import { enSafe } from './i18n/en-safe';
import { renderTools } from './scripts/render-tools.mjs';

export default defineConfig({
  plugins: [react(), {
    name: 'static-tool-documents',
    apply: 'build',
    writeBundle(options) {
      renderTools(options.dir || 'dist', enSafe.toolPages);
    },
  }],
  server: {
    port: 3000,
    historyApiFallback: true,
  },
  build: {
    outDir: 'dist',
  },
  preview: {
    historyApiFallback: true,
  },
});
