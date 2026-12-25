# @jstalk/ui

The design system of both apps: tokens, base components and domain components. Why it is built this way: [ADR 0010](../../docs/adr/0010-design-system-package.md).

## Browse the components

From the repository root, after `npm install`:

```bash
npm run showcase
```

Then open <http://localhost:6006>. For each component the page shows what it is for, live examples of its variants and states, and its props. It also shows the tokens. Whole screens are not part of it: they belong to the apps. All data is made up, and the page makes no API calls.

Link to one component with `#component-<Name>`, for example <http://localhost:6006/#component-Button>.

## Add or change a component

1. Export it from `src/index.ts`.
2. Describe it and its props in `showcase/docs.ts`. `npm run typecheck` fails when a component or a prop is missing there.
3. Add its examples in `showcase/sections/`, inside `<ComponentDoc name="...">`. `npm run test:a11y` fails when a component has none.

## Static build

```bash
SHOWCASE_BASE=/some/path/ npm run showcase:build -w @jstalk/ui
```

The files are written to `packages/ui/showcase/dist`, which git ignores. `SHOWCASE_BASE` is the path the page will be served under, `/` by default. The build of `apps/web` does this for `/api/docs/ui/` and puts the files in its `public` folder, so the showcase is part of the web image and goes live with every deployment, at <https://jstalk.jirisemmler.eu/api/docs/ui>. `npm run dev` doesn't build it; use `npm run showcase` instead.
