// Source checks from docs/specs/1D-design-system.md, acceptance criteria 15 and 16.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const failures = [];

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (name === 'node_modules' || name === 'dist' || name === 'screenshots') return [];
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const files = [...walk(join(root, 'src')), ...walk(join(root, 'showcase'))].filter((f) =>
  /\.(tsx?|css|html)$/.test(f),
);
const rel = (f) => relative(root, f);

// (a) no raw colours, arbitrary values or inline style outside tokens.css
const rawColour = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(/;
const arbitrary = /(?:^|[\s"'`:])[a-z@!][a-z0-9:@-]*-\[/;
const inlineStyle = /\bstyle=/;
for (const f of files) {
  if (rel(f) === 'src/styles/tokens.css') continue;
  readFileSync(f, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      const where = `${rel(f)}:${i + 1}`;
      if (rawColour.test(line)) failures.push(`${where} raw colour: ${line.trim()}`);
      if (arbitrary.test(line)) failures.push(`${where} arbitrary Tailwind value: ${line.trim()}`);
      if (inlineStyle.test(line)) failures.push(`${where} inline style: ${line.trim()}`);
    });
}

// (b) the red and amber wait tokens are referenced only by the wait components and the token showcase
const waitAllowed = new Set([
  'src/styles/tokens.css',
  'src/components/domain/WaitTime.tsx',
  'src/components/domain/CaseRow.tsx',
  'src/components/domain/CaseBox.tsx',
  'showcase/sections/Tokens.tsx',
  'showcase/contrast.ts',
]);
for (const f of files) {
  if (waitAllowed.has(rel(f))) continue;
  readFileSync(f, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      if (/wait-(urgent|warning)/.test(line))
        failures.push(`${rel(f)}:${i + 1} wait colour token outside the wait components`);
    });
}

// criterion 16: the package is presentational
const forbidden =
  /\bfetch\(|XMLHttpRequest|\baxios\b|\bswr\b|useSWR|from ['"]next\/|@jstalk\/contract/;
for (const f of files.filter((f) => rel(f).startsWith('src/'))) {
  readFileSync(f, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      if (forbidden.test(line))
        failures.push(`${rel(f)}:${i + 1} not allowed in a presentational package: ${line.trim()}`);
    });
}

if (failures.length) {
  console.error(failures.join('\n'));
  console.error(`\n${failures.length} source check failure(s).`);
  process.exit(1);
}
console.log(`Source checks passed on ${files.length} files.`);
