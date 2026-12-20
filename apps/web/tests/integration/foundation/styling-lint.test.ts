import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const repoRoot = path.resolve(fileURLToPath(new URL('.', import.meta.url)), '../../../../..');
const eslint = new ESLint({
  cwd: repoRoot,
  overrideConfigFile: path.join(repoRoot, 'eslint.config.mjs'),
});

async function messages(code: string, file = 'apps/web/src/fixture.tsx') {
  const [result] = await eslint.lintText(code, { filePath: path.join(repoRoot, file) });
  return result!.messages;
}

const wrap = (jsx: string, head = '') =>
  `${head}\nexport function Fixture() {\n  return (\n    ${jsx}\n  );\n}\n`;

describe('styling lint rule (AC22)', () => {
  it.each([
    ['inline style on a DOM element', wrap('<div style={{ color: "red" }} />')],
    [
      'inline style on a component',
      wrap('<Button style={{ color: "red" }} />', 'import { Button } from "x";'),
    ],
    ['arbitrary value in className', wrap('<div className="w-[13px]" />')],
    ['arbitrary property in className', wrap('<div className="[mask:url(x)]" />')],
    [
      'arbitrary value in a template literal',
      wrap('<div className={`p-[3px] ${a}`} />', 'const a = "";'),
    ],
    [
      'arbitrary value in cn()',
      wrap('<div className={cn("p-[3px]")} />', 'const cn = (s: string) => s;'),
    ],
  ])('reports %s', async (_name, code) => {
    const found = await messages(code);
    expect(found.filter((m) => m.severity === 2).length).toBeGreaterThan(0);
  });

  it.each([
    ['plain utilities', wrap('<div className="p-4 text-muted" />')],
    ['utilities on a component', wrap('<Button className="p-4" />', 'import { Button } from "x";')],
  ])('does not report %s', async (_name, code) => {
    const found = await messages(code);
    expect(found.filter((m) => m.severity === 2)).toEqual([]);
  });

  it('does not cover packages/ui', async () => {
    const found = await messages(
      wrap('<div className="w-[13px]" />'),
      'packages/ui/src/fixture.tsx',
    );
    expect(found.filter((m) => m.ruleId === 'no-restricted-syntax')).toEqual([]);
  });
});
