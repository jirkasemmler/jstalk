// The showcase can be built for a subpath: every file it loads is under SHOWCASE_BASE.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const base = '/some/path/';
const root = new URL('..', import.meta.url).pathname;
const out = mkdtempSync(join(tmpdir(), 'jstalk-showcase-'));
const failures = [];
try {
  execFileSync(
    'npx',
    [
      'vite',
      'build',
      '--config',
      'showcase/vite.config.ts',
      '--outDir',
      out,
      '--logLevel',
      'error',
    ],
    { cwd: root, stdio: 'pipe', env: { ...process.env, SHOWCASE_BASE: base } },
  );
  const urls = [
    ...readFileSync(join(out, 'index.html'), 'utf8').matchAll(/(?:src|href)="([^"]+)"/g),
  ].map((m) => m[1]);
  for (const file of readdirSync(join(out, 'assets')).filter((f) => f.endsWith('.css'))) {
    const css = readFileSync(join(out, 'assets', file), 'utf8');
    urls.push(...[...css.matchAll(/url\(["']?([^"')]+)/g)].map((m) => m[1]));
  }
  const files = urls.filter((url) => !url.startsWith('data:'));
  if (!files.some((url) => url.endsWith('.js'))) failures.push('no script in index.html');
  if (!files.some((url) => url.endsWith('.woff2'))) failures.push('no font in the CSS');
  for (const url of files) {
    if (!url.startsWith(base)) failures.push(`${url} is outside ${base}`);
    else if (!existsSync(join(out, url.slice(base.length)))) failures.push(`${url} does not exist`);
  }
} finally {
  rmSync(out, { recursive: true, force: true });
}

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(`Showcase build for ${base} passed: scripts, styles and fonts are all under it.`);
