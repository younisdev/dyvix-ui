import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      'dyvix-ui': fileURLToPath(new URL('../src/index.tsx', import.meta.url))
    }
  },
  optimizeDeps: {
    exclude: ['dyvix-ui']
  }
});
