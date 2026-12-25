import js from '@eslint/js';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const noArbitraryValues = (selector) => ({
  selector,
  message:
    'Arbitrary Tailwind values are not allowed in apps. Use the tokens and components of @jstalk/ui.',
});

const config = [
  {
    ignores: [
      '**/node_modules/**',
      '**/.next/**',
      '**/dist/**',
      'apps/web/public/api/docs/ui/**',
      '**/coverage/**',
      '**/data/**',
      '**/playwright-report/**',
      '**/test-results/**',
      '**/next-env.d.ts',
      'apps/web/tests/fixtures/**',
    ],
  },
  js.configs.recommended,
  ...nextVitals,
  ...nextTs,
  {
    settings: { next: { rootDir: 'apps/web' } },
  },
  {
    // Styling rule (AC22): screens use Tailwind utilities on the @jstalk/ui tokens. No inline
    // styles, no arbitrary values. packages/ui is not covered.
    files: ['apps/**/*.{ts,tsx}'],
    rules: {
      'react/forbid-dom-props': ['error', { forbid: ['style'] }],
      'react/forbid-component-props': ['error', { forbid: ['style'] }],
      'no-restricted-syntax': [
        'error',
        noArbitraryValues("JSXAttribute[name.name='className'] Literal[value=/\\[/]"),
        noArbitraryValues("JSXAttribute[name.name='className'] TemplateElement[value.raw=/\\[/]"),
        noArbitraryValues('CallExpression[callee.name=/^(cn|clsx|cva)$/] Literal[value=/\\[/]'),
      ],
    },
  },
];

export default config;
