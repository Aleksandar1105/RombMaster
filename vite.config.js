import { defineConfig } from 'vite';
import path from 'node:path';
import { sharedNeonGeometry, sharedNeonSymbols } from './scripts/shared-neon-geometry.mjs';

export default defineConfig({
  root: './src',
  plugins: [{
    name: 'shared-neon-geometry',
    enforce: 'pre',
    transform(code, id) {
      if (!id.split('?')[0].endsWith('/src/ui-p99-profile-parity.css')) return;
      const src = path.dirname(id.split('?')[0]);
      return sharedNeonGeometry(src) + '\n' + sharedNeonSymbols(src) + '\n' + code;
    }
  }],
  build: {
    outDir: '../dist',
    minify: true,
    emptyOutDir: true
  },
  server: {
    host: true
  }
});