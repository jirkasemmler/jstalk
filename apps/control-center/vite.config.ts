import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export default defineConfig({
  // Both apps read the root .env. A missing file is fine: the code falls back to its defaults.
  envDir: repoRoot,
  plugins: [react(), tailwindcss()],
  server: { port: 5173, strictPort: true },
});
