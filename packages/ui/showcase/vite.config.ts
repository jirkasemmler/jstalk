import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  // Set SHOWCASE_BASE to build for a subpath, for example /design/. Links inside the page are hashes.
  base: process.env.SHOWCASE_BASE || '/',
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [react(), tailwindcss()],
  server: { port: 6006, strictPort: true },
  preview: { port: 6006, strictPort: true },
  build: { outDir: 'dist', emptyOutDir: true },
});
