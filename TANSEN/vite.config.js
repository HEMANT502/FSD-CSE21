import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Configurable base path for GitHub Pages (e.g. VITE_BASE_PATH=/TANSEN/) or relative default
const base = process.env.VITE_BASE_PATH || './';

export default defineConfig({
  root: __dirname,
  base,
  plugins: [
    react({
      babel: {
        // Resolve Browserslist strictly inside TANSEN so Babel never walks into parent folders
        browserslistConfigFile: path.resolve(__dirname, '.browserslistrc'),
      },
    }),
  ],
  server: {
    port: 5173,
    open: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'],
          icons: ['lucide-react'],
        },
      },
    },
  },
});
