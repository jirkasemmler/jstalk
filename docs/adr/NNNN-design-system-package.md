# NNNN · Design system as a source-only workspace package

Status: accepted · Date: 2026-12-21

The number is a placeholder; the orchestrator numbers and indexes it at merge.

## Context

Both apps (the Next.js operator app and the Vite control center) must look like one product, and the wait time must read the same everywhere. The build task requires every screen to be built from one package with tokens, base components and domain components, plus a showcase page.

## Decision

`packages/ui` is a private workspace package, `@jstalk/ui`, that exports TypeScript and CSS source and has no build step.

- **Styling:** Tailwind CSS v4, configured in CSS. `tokens.css` holds the tokens in an `@theme` block that clears the default palette, so only token utilities exist. Each app imports `@jstalk/ui/styles.css` and adds its own `@source` lines.
- **Components:** shadcn/ui source on Radix, restyled with the tokens. Domain components are presentational: they take data and callbacks, and show actions only from the `allowedActions` flags the API computes.
- **Wait scale:** the display thresholds (30 and 120 minutes) are a constant exported from the package. The API returns no wait level (contract R26).
- **Red is reserved** for an urgent wait. Errors use ink, an icon and a heavy outline.
- **Showcase and checks:** a Vite app inside the package shows every component in every state with a fixed clock. Contrast, source rules and accessibility are checked by the package's own tests.
- **Root workspace:** `packages/ui` is a workspace of the root `package.json`. The root lint, typecheck and test scripts cover it, and the root adds `showcase` and `test:a11y` scripts.

## Alternatives considered

- **A prebuilt package (compiled JS and CSS).** Needs a watch process next to `npm run dev` and can serve stale output. Nothing outside the monorepo consumes the package, so the build buys nothing.
- **Each app styles its own components.** Fast to start, but the look and the wait-time rules would drift between the two apps.
- **Storybook for the showcase.** A heavy dependency for a prototype; a small Vite page does the job and is checked with the same Playwright setup.
- **Wait level from the API.** Keeps the rule in one place, but it is a display choice, not a case rule, and it would couple a pure presentation threshold to the contract.

## Consequences

- Apps must set `transpilePackages` (Next.js) and include the package in Tailwind's `@source` scanning.
- Changing a threshold or a token is a one-file change in `packages/ui`.
- Screens may use token utility classes; lint forbids `style=` and arbitrary values in `apps/**`.
- Dark mode and mobile layouts are not supported.
