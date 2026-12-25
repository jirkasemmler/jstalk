import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnvConfig } from '@next/env';
import type { NextConfig } from 'next';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

// Both apps read the root .env (a missing file is fine: the code falls back to dev defaults).
loadEnvConfig(repoRoot, process.env.NODE_ENV !== 'production');

const mockUrl = process.env.API_MOCK_URL?.trim().replace(/\/$/, '');

// The design system showcase is static: `build:showcase` puts it in public/api/docs/ui. Its files are
// served from there; only the bare address needs pointing at the page.
const showcase = { source: '/api/docs/ui', destination: '/api/docs/ui/index.html' };

const nextConfig: NextConfig = {
  // Next generates AGENTS.md files for agents by default; this repo's AGENTS.md is the only one.
  agentRules: false,
  experimental: { agentUpgrade: false },
  output: 'standalone',
  outputFileTracingRoot: repoRoot,
  outputFileTracingIncludes: {
    '/api/docs/assets/[file]': [
      '../../node_modules/swagger-ui-dist/swagger-ui.css',
      '../../node_modules/swagger-ui-dist/swagger-ui-bundle.js',
    ],
  },
  turbopack: { root: repoRoot },
  transpilePackages: ['@jstalk/ui', '@jstalk/contract'],
  serverExternalPackages: ['better-sqlite3', 'swagger-ui-dist'],
  async rewrites() {
    // Development only: answer /api/v1 from the Prism mock. /api/auth stays real.
    if (mockUrl && process.env.NODE_ENV === 'development') {
      return {
        beforeFiles: [{ source: '/api/v1/:path*', destination: `${mockUrl}/api/v1/:path*` }],
        afterFiles: [showcase],
        fallback: [],
      };
    }
    return [showcase];
  },
};

export default nextConfig;
