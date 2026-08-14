import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Production builds: set VITE_API_URL at build time (Vercel env) to your API origin.
// Local dev: leave VITE_API_URL empty and use the proxy below.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'https://cognodb-cinegraph-server.onrender.com',
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 4173,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    // Avoid shipping large source maps to production hosting
  },
});
