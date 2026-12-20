// Acceptance criterion 17: a Vite app that imports the package by name builds, and the
// output has the token variables and self-hosted latin and latin-ext fonts, with no CDN.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const out = join(root, 'smoke/dist');
execFileSync('npx', ['vite', 'build', '--config', 'smoke/vite.config.ts'], {
  cwd: root,
  stdio: 'pipe',
});

const assets = readdirSync(join(out, 'assets'));
const css = readFileSync(
  join(
    out,
    'assets',
    assets.find((f) => f.endsWith('.css')),
  ),
  'utf8',
);
const failures = [];
const need = (ok, msg) => ok || failures.push(msg);

need(css.includes('--color-surface-canvas'), 'token variables are missing from the CSS');
need(css.includes('--color-wait-urgent-solid'), 'wait tokens are missing from the CSS');
for (const family of ['Atkinson Hyperlegible Next Variable', 'Bricolage Grotesque Variable']) {
  const faces = css.split('@font-face').filter((b) => b.includes(family));
  need(
    faces.some((b) => /U\+100-/i.test(b)),
    `${family}: no latin-ext @font-face`,
  );
  need(
    faces.some((b) => /U\+(0-FF|\?\?)/i.test(b)),
    `${family}: no latin @font-face`,
  );
}
need(
  assets.filter((f) => f.endsWith('.woff2')).length >= 4,
  'font files were not emitted as local assets',
);
need(!/url\(\s*["']?https?:/.test(css), 'a CSS url() points at a remote host');
need(!/fonts\.(googleapis|gstatic)\.com/.test(css), 'a CDN font URL is present');

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log('Smoke build passed: tokens, latin and latin-ext fonts, no CDN.');
