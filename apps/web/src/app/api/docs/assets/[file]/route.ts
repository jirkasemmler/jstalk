import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';

export const dynamic = 'force-dynamic';

const FILES: Record<string, string> = {
  'swagger-ui.css': 'text/css; charset=utf-8',
  'swagger-ui-bundle.js': 'text/javascript; charset=utf-8',
};

/** The two Swagger UI files the docs page needs, served from `swagger-ui-dist`. */
export async function GET(_request: Request, context: { params: Promise<{ file: string }> }) {
  const { file } = await context.params;
  const contentType = FILES[file];
  if (!contentType) return new Response('Not found', { status: 404 });
  const dist = createRequire(import.meta.url)('swagger-ui-dist').getAbsoluteFSPath() as string;
  const body = await readFile(join(dist, file));
  return new Response(new Uint8Array(body), {
    headers: { 'Content-Type': contentType, 'Cache-Control': 'public, max-age=3600' },
  });
}
