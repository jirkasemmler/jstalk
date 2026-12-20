# 1D: Design system (`packages/ui`)

Status: spec for review, revision 2 after plan review (token plan and spec, no code yet). 20 December 2026. Source of truth for scope: [build task](../../product/PRD/build-task.md) section 14, with sections 3, 5, 6, 7 for what the screens show. Data shapes follow [the contract spec](1-contract.md) (R-numbers cited below).

## Purpose

Build `@jstalk/ui`, the one shared package that gives both apps their look: tokens, base components, domain components and a showcase page. Every screen in `apps/web` and `apps/control-center` is assembled from it, with no ad-hoc styling.

User story: as a support operator who keeps this tool open all day on a laptop, I want to see at a glance who has waited longest, so I answer them first. As a reviewer, I want one page that shows every component in every state, so I can judge the design without running the apps.

## Provides / uses

- **Provides:** the package `@jstalk/ui` (CSS entry, tokens, components, hooks), and a dev-only showcase app inside the package.
- **Uses:** no API. Domain components take plain data and callbacks. They define their own view types (section 4.3), structurally identical to the schemas in [the contract spec](1-contract.md), so this package does not import `packages/contract`. UI leaves pass the API objects in, or map fields one to one for the flat props.
- **Dependencies:** React 19, Tailwind CSS v4, Radix UI (through shadcn/ui source), `lucide-react`, `sonner`, `class-variance-authority`, `@fontsource-variable/atkinson-hyperlegible-next`, `@fontsource-variable/bricolage-grotesque`. Versions checked on npm on 20 Dec 2026: tailwindcss 4.3.5, radix-ui 1.9.1, lucide-react 1.94.0, sonner 2.0.8, vite 8.4.4, vitest 5.1.2, @axe-core/playwright 4.14.1.

## Rules

1. Domain components are presentational. They take data and callbacks. They never fetch, never decide which action is allowed, never apply a case rule. Action buttons are shown from the `allowedActions` object the API supplies (section 4.3). The components derive nothing from owner, wait or status.
2. The one display rule the UI owns is how a wait duration maps to a level (neutral, warning, urgent). It is a presentation threshold, not a case rule: `WAIT_THRESHOLDS` (30 and 120 minutes) is exported from this package, and Jiri confirms the numbers at the checkpoint.
3. Colour carries meaning once: **the urgent red means "has waited too long" and nothing else** (section 1.4).
4. Every colour, size, radius, shadow and duration comes from a token. No hex or `rgb()` outside `tokens.css`, no Tailwind arbitrary values (`[...]`) and no inline `style=`.
5. Desktop only, laptop width 1024 to 1920. Light theme only. Mobile layouts and dark mode are out of scope (the build task brief says "a working tool used all day on a desktop"; the brief wins over the skill's default of responsive-to-mobile).

---

## 1. Token plan

### 1.1 Core palette (six named values)

| Name | Hex | Role |
| --- | --- | --- |
| Ink | `#16202B` | Text, the app header, the strongest line. A blue-black, not neutral black. |
| Paper | `#F4F6F8` | Page canvas. Cool, faintly blue grey. Deliberately not cream. |
| Petrol | `#0E5A6B` | The one action colour: primary buttons, links, "mine", selection. |
| Slate | `#6B7B8C` | The calm end of the wait scale and the quiet structure colour. |
| Amber | `#B37000` | Wait warning only. |
| Signal red | `#B3202A` | Wait urgent only. Used nowhere else. |

### 1.2 Semantic tokens

All names are CSS variables (`--color-*` in the Tailwind theme, so utilities like `bg-surface-raised` exist). Ratios were computed with a script (WCAG 2.x relative luminance), not estimated; the same pair list becomes the contrast test (acceptance criterion 1).

**Surface and text**

| Token | Hex | Used for |
| --- | --- | --- |
| `surface-canvas` | `#F4F6F8` | Page background |
| `surface-raised` | `#FFFFFF` | Rows, case box, dialogs, inputs |
| `surface-sunken` | `#E8ECF0` | The "Call log says" half, table header, disabled fields, colleague badge |
| `surface-hover` | `#EEF3F6` | Row hover |
| `surface-selected` | `#DDEEF1` | Selected row, "mine" badge |
| `surface-inverse` | `#16202B` | App header |
| `text-primary` | `#16202B` | Body text and headings |
| `text-secondary` | `#44525F` | Secondary text, neutral wait |
| `text-muted` | `#5C6B7A` | Hints, timestamps, captions (never smaller than 12 px). Only on `surface-raised`, `surface-canvas`, `surface-sunken` and `surface-hover`, which are the pairs in section 1.3; never on a tint or a wait fill. |
| `text-on-accent` | `#FFFFFF` | On petrol and on urgent |
| `text-inverse` / `text-inverse-muted` | `#E6ECF1` / `#A9B6C3` | In the header |
| `border-subtle` | `#D3DAE1` | Decorative separators only (1.41:1, never the only edge of a control) |
| `border-strong` | `#7A8896` | Input, select and button outlines (3:1 required for controls) |
| `accent` / `accent-hover` | `#0E5A6B` / `#0A4757` | Primary button, links |
| `focus-ring` | `#0A4FB3` | Keyboard focus. A different hue from petrol, so it stays visible on top of an accent button. |
| `focus-ring-inverse` | `#9CC9FF` | Keyboard focus inside the dark header |

**Wait-time scale** (the main signal; section 3 explains how it is used)

| Level | Minutes waiting | Time text | Fill | Rail and gauge | Weight |
| --- | --- | --- | --- | --- | --- |
| `neutral` | under 30 | `text-secondary` | none | Slate `#6B7B8C`, 2 px | plain |
| `warning` | 30 to 119 | `#6B4200` | `#FFEFC2` | Amber `#B37000`, 4 px | tinted cell |
| `urgent` | 120 and more | `#FFFFFF` | solid `#B3202A` | Signal red, 6 px | solid cell, one step bolder |

Tint for larger urgent surfaces (the case box header band): text `#8F1420` on `#FBE1E3`.

**Call types** (always shown with an icon and a word, so the hue is a hint, not the carrier; chroma is kept low on purpose)

| Type | Text / icon | Tint | Icon |
| --- | --- | --- | --- |
| `answered` | `#2D6A4F` | `#E1F0E8` | `PhoneIncoming` |
| `missed` | `#5B3F8C` | `#ECE6F6` | `PhoneMissed` |
| `voicemail` | `#3F5568` | `#E3E9EF` | `Voicemail` |

Missed is violet, not red: red is reserved for wait time (rule 3), and a missed call is not itself urgent. An old missed call with a closed case must not shout.

**Owner states** (carried by shape and label first, hue second)

| State | Look | Icon |
| --- | --- | --- |
| `unowned` ("Nobody") | Dashed `border-strong` outline, `text-primary` on `surface-raised`, no fill: an empty seat | `CircleDashed` |
| `mine` ("You") | `#0E5A6B` on `#DDEEF1`, solid | `UserRound` filled |
| `colleague` (their name) | `#44525F` on `#E8ECF0`, initials in a circle | initials |

**Errors and destructive actions.** There is no destructive action in the product (closing a case is reversible by Reopen, handover is reversible). Errors do not use red, because red is taken. An error is shown with `text-primary`, a `CircleAlert` icon, a 2 px `text-primary` outline on the field, and words that say what went wrong. This is a conscious cost, flagged in open question 1.

**Demo vocabulary** (control center only): `demo-hatch` `#C9D1D9` diagonal stripes on `#EEF1F4`. The demo's own device is a **hatched tape** along the top of the page (`DemoBand`) and a 6 px hatched left edge on the main panel, plus the "Demo" badge. Dashed lines are not used for it, because a dashed outline already means "no owner".

### 1.3 Contrast, computed

Required: 4.5:1 for text, 3:1 for non-text parts that identify a control or a state. All values below pass.

| Pair | Ratio |
| --- | --- |
| `text-primary` on `surface-raised` / `surface-canvas` | 16.46 / 15.20 |
| `text-secondary` on `surface-raised` / `surface-canvas` / `surface-sunken` | 8.02 / 7.40 / 6.76 |
| `text-muted` on `surface-raised` / `surface-canvas` / `surface-sunken` / `surface-hover` | 5.47 / 5.05 / 4.61 / 4.89 |
| `text-on-accent` on `accent` / `accent-hover` | 7.80 / 10.23 |
| `accent` on `surface-raised` / `surface-canvas` / `surface-selected` | 7.80 / 7.20 / 6.52 |
| Warning text `#6B4200` on `#FFEFC2` | 7.64 |
| Urgent text `#FFFFFF` on `#B3202A` | 6.65 |
| Urgent tint text `#8F1420` on `#FBE1E3` | 7.42 |
| Call type: answered / missed / voicemail on own tint | 5.43 / 6.79 / 6.33 |
| `text-inverse` / `text-inverse-muted` on `surface-inverse` | 13.82 / 7.97 |
| `border-strong` on `surface-raised` / `surface-canvas` / `surface-sunken` (3:1) | 3.63 / 3.35 / 3.06 |
| Wait rail neutral (Slate) on `surface-raised` / `surface-canvas` / warning fill (3:1) | 4.34 / 4.01 / 3.80 |
| Wait rail warning (Amber) on `surface-raised` / `surface-canvas` / warning fill (3:1) | 4.01 / 3.70 / 3.51 |
| Wait urgent solid on `surface-raised` / `surface-canvas` / warning fill (3:1) | 6.65 / 6.14 / 5.82 |
| `focus-ring` on `surface-raised` / `surface-canvas` / `surface-sunken` / `surface-hover` (3:1) | 7.55 / 6.97 / 6.36 / 6.75 |
| `focus-ring-inverse` on `surface-inverse` (3:1) | 9.57 |

How the focus ring is drawn: a 2 px gap in the surface colour, then a 2 px ring (`box-shadow: 0 0 0 2px surface, 0 0 0 4px focus-ring`). The ring therefore always sits against the page, never against the element's own fill (the ring on petrol directly would be 1.03:1; on urgent red 1.13:1). `:focus-visible` only. The ring is a `box-shadow`, which forced-colours modes (Windows high contrast) remove, so the same rule also sets `outline: 2px solid transparent; outline-offset: 2px`, which those modes draw in a system colour.

### 1.4 Colour budget

- Red: wait urgent, nothing else. Not errors, not missed calls, not buttons.
- Amber: wait warning, nothing else.
- Petrol: actions, links, "mine", selection.
- Everything else is Ink and the Paper/Slate greys. Call types and owner states are low chroma and always carry an icon and a label.
- Wait level has three channels besides hue (section 3), so it does not depend on hue alone and stays readable for colour-blind operators.

### 1.5 Typography

Both families are self-hosted through `@fontsource-variable`, imported in the package CSS. No external CDN at runtime. Both are OFL. Verified on 20 Dec 2026: each ships `latin` and `latin-ext` woff2 files (Polish `ł ą ę ś ż ź ć ń` and Czech `ř š č ž` are present in the latin-ext file), a `wght` axis of 200 to 800, and the `tnum` feature.

| Family | Role |
| --- | --- |
| **Atkinson Hyperlegible Next** (variable, `wght`) | All UI text: body, labels, table cells, buttons, inputs, timeline. Chosen because it was drawn for distinguishing similar characters (`1 l I`, `0 O`), which matters for phone numbers and short durations read all day. |
| **Bricolage Grotesque** (variable, `wght`) | Display role, used in four places only: the wordmark, page titles, the large numbers in the call-log strip, and the wait time. A grotesque with character; clearly distinct from Atkinson. |

Numbers: `font-variant-numeric: tabular-nums` on every duration, phone number, count and clock time (token class `.num`), so columns of waits line up and a ticking time does not jitter. No monospace face.

Scale (rem, 16 px root; dense but readable). Line height is looser for text blocks than for single-line UI.

| Token | Size / line | Family, weight | Use |
| --- | --- | --- | --- |
| `text-xs` | 12 / 16 | Atkinson 500 | Captions, badge text (minimum size in the product) |
| `text-sm` | 13 / 18 | Atkinson 400/500 | Secondary row text, timestamps |
| `text-base` | 15 / 22 | Atkinson 400 | Body, table cells, inputs |
| `text-md` | 17 / 24 | Atkinson 600 | Customer name, dialog title |
| `text-lg` | 20 / 28 | Bricolage 600 | Page title |
| `text-xl` | 28 / 32 | Bricolage 600 | Big numbers in the call-log strip |
| `text-wait` | 20 / 24 | Bricolage 700, tabular | Wait time in rows and case box |
| `text-wait-lg` | 32 / 36 | Bricolage 700, tabular | Wait time in the case box header |

Letter-spacing: 0 for text, `-0.01em` for Bricolage 600+ sizes of 20 px and up. Line length for notes and promises: `max-width: 68ch`. Alignment: all text left aligned; numbers in tables left aligned with tabular figures (not right aligned, because they are durations, not sums). No all-caps labels anywhere.

### 1.6 Spacing, radii, elevation, motion

- **Spacing:** Tailwind's 4 px unit (`--spacing: 0.25rem`). Used steps: 1 (4), 2 (8), 3 (12), 4 (16), 6 (24), 8 (32), 12 (48). Semantic tokens: `--gutter` 32 px at 1200 and wider, 24 px below; `--row-height` 56 px (min); `--block-gap` 32 px between work list blocks; `--control-height` 36 px (small 30, large 44).
- **Radii** (three, by hierarchy, not one on everything): `radius-sm` 3 px (badges, chips, the wait cell), `radius-md` 6 px (buttons, inputs, selects, rows are square), `radius-lg` 10 px (case box, dialogs, auth card, the strip).
- **Elevation:** three levels, and rows have none. `elev-0` border only (rows, case box, strip). `elev-1` popovers, select menus, toasts: `0 1px 2px rgb(22 32 43 / .08), 0 4px 12px rgb(22 32 43 / .10)`. `elev-2` dialogs: `0 12px 40px rgb(22 32 43 / .20)` over a scrim of `rgb(22 32 43 / .45)`. These rgb values live only in `tokens.css`.
- **Motion tokens:** `--duration-fast` 100 ms (hover, press), `--duration-base` 160 ms (dialog, select, toast in). Easing `--ease-out: cubic-bezier(.2,.7,.2,1)`. Motion only answers an action: dialog open and close, toast, button press. After Take, the row simply appears in its new block with the next data refresh. There are no entrance animations on page load and no looping animation (the urgent state does not pulse).
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` sets both duration tokens to `0.01ms` and removes transforms, so state changes become instant. The skeleton shimmer is replaced by a static tint.

### 1.7 How tokens reach Tailwind

Tailwind v4 is configured in CSS, not in a JS preset. `src/styles/tokens.css` holds the variables in `:root`, and an `@theme` block maps them, with the default colour palette cleared so only our tokens exist as utilities:

```css
@theme {
  --color-*: initial;                 /* no default palette */
  --color-surface-canvas: #F4F6F8;
  --color-accent: #0E5A6B;
  --color-wait-urgent-solid: #B3202A;
  --font-sans: "Atkinson Hyperlegible Next Variable", system-ui, sans-serif;
  --font-display: "Bricolage Grotesque Variable", system-ui, sans-serif;
  --radius-sm: 3px; --radius-md: 6px; --radius-lg: 10px;
  --text-wait: 1.25rem;  /* with --text-wait--line-height etc. */
}
```

Names of every token are listed in `src/styles/tokens.css`; the implementer lists them in the showcase "Tokens" section.

---

## 2. Layout concept

Frame: a 48 px ink header, then a content column left aligned, `max-width: 1200px`, gutter 32 px (24 px below 1200). The width-dependent layouts (gutter, the work list columns, the case box actions) use **container queries** on `PageShell`, not viewport media queries, so a screen in a 1024 px wide frame in the showcase lays out exactly as in a 1024 px window. Content is left aligned, not centred, so scanning starts at one edge. At 1280 the column is 1216 wide minus gutters, at 1024 it is 976 wide. Sentence-case labels, no all-caps.

### 2.1 Work list at 1280 × 800

The call-log strip is **one joined panel with two unequal halves**, not two cards. The left half ("Call log says") is quiet: sunken grey, small figures, secondary text. The right half ("Reality") is raised white with the big Bricolage numbers. The visual weight says which one to believe.

```
┌───────────────────────────────────────────────────────────────────────────────────────────┐
│ JSTalk                                                              Eva    Sign out       │ ink, 48
└───────────────────────────────────────────────────────────────────────────────────────────┘
  Work list                                                      Sun 20 Dec, updated 10:42

  ┌───────────────────────────────┬─────────────────────────────────────────────────────────┐
  │ Call log says                 │ Reality                                                 │
  │ 3 answered                    │  3 customers still waiting          1 nobody owns       │
  │ 4 missed or voicemail         │  (28 px)                            (28 px, with badge) │
  │ 1 counted as resolved         │                                                         │
  └───────────────────────────────┴─────────────────────────────────────────────────────────┘
   sunken, text-secondary          raised, text-primary                  (one panel, radius 10)

  Nobody owns  1
  ┃▌┌────────┬──────────────────────┬────────────────────────────┬────────┬──────────────────┐
  ┃▌│ 2 h 05 │ Anna Kowalska        │ Missed call                │ 3 calls│            Take  │
  ┃▌│ ▮▮▮    │ +48601234567         │                            │        │                  │
  ┃▌└────────┴──────────────────────┴────────────────────────────┴────────┴──────────────────┘
   ^ 6 px red rail, solid red wait cell with white text, three-bar gauge filled

  Mine  1
  ┃ ┌────────┬──────────────────────┬────────────────────────────┬────────┬──────────────────┐
  ┃ │ 40 min │ Petr Dvořák          │ Missed call                │ 2 calls│  You             │
  ┃ │ ▮▮▯    │ +420602345678        │                            │        │                  │
  ┃ └────────┴──────────────────────┴────────────────────────────┴────────┴──────────────────┘
   amber 4 px rail + amber-tint wait cell

  Colleagues  1
  │ 11 min │ Ola Wiśniewska       │ Promised: Check whether the│ No     │  (T) Tomáš       │
  │ ▮▯▯    │ +48733444555         │ fabric sample is in stock… │ calls  │                  │
   slate 2 px rail, plain wait cell
```

- Columns at 1280 (content 1152 wide): wait 120, customer 1fr, reason or promise 1.4fr, calls 80, owner and action 150. Each row is at least 56 px high. Rows are square with a 1 px `border-subtle` between them; the whole block has radius 10 and a 1 px outline. Blocks are separated by 32 px; each starts with a sentence-case heading and a count.
- Sort inside every block: longest wait first (the API sorts; the UI keeps the order given).
- Click anywhere on a row opens the timeline (a stretched link on the customer name); **Take** is a separate button above the link.
- An empty block shows `EmptyState` (for example "Nobody is waiting without an owner.").

### 2.2 Work list at 1024 × 768

Changes at 1024 (gutter 24, content 976 wide):

- The "Calls" column is folded into the customer line (`+48601234567, 3 calls`).
- The reason or promise column keeps one line with an ellipsis and the full text on hover and on focus (title and an accessible description).
- The strip keeps both halves; "Reality" numbers drop from `text-xl` to `text-lg`.
- Wait 120 (the same as at 1280, so the widest wait value `9 h 59 min` fits without wrapping), customer 200, reason 1fr, owner and action 150.

```
  ┌──────────────────────────┬────────────────────────────────────────────────────┐
  │ Call log says            │ Reality                                            │
  │ 3 answered, 4 missed,    │  3 customers still waiting        1 nobody owns    │
  │ 1 resolved               │                                                    │
  └──────────────────────────┴────────────────────────────────────────────────────┘
  Nobody owns  1
  ┃▌┌────────┬────────────────────────┬────────────────────────────┬────────────────┐
  ┃▌│ 2 h 05 │ Anna Kowalska          │ Missed call                │           Take │
  ┃▌│ ▮▮▮    │ +48601234567, 3 calls  │                            │                │
  ┃▌└────────┴────────────────────────┴────────────────────────────┴────────────────┘
```

### 2.3 Customer timeline at 1280 × 800

The case box sits above the timeline (as in the sketch, shown here at 10:00 for Ola's case: her answered call came before the promise opened the case, so it has no case and sits under the divider, contract R25) and is a **different shape** from the strip and the rows: a raised panel with a thick wait-coloured rail on its left and a tinted header band, so the wait reads first.

```
  ‹ Work list                                                         (page header, back link)
  Ola Wiśniewska   +48733444555

  ┌▌───────────────────────────────────────────────────────────────────────────────────────┐
  │▌ Waiting 11 min                      Owner  Tomáš Svoboda                               │
  │▌ (32 px, neutral: no tint)           since 09:49 today                                  │
  │▌ ───────────────────────────────────────────────────────────────────────────────────── │
  │▌ Tomáš Svoboda promised: Check whether the fabric sample is in stock, by tomorrow      │
  │▌                                                                                        │
  │▌ [ Close case ]  [ Log a promise ]  [ Add note ]  [ Hand over ]                         │
  └─────────────────────────────────────────────────────────────────────────────────────────┘
    when unowned: owner shows "Nobody" and [ Take ownership ] is the first button. Which
    buttons show comes from allowedActions, not from the owner.

  Timeline                                                                    newest first
  ┌───────────────────────────────────────────────────────────────────────────────────────┐
  │ 09:49  ● Tomáš Svoboda promised: Check whether the fabric sample is in stock, by tom…   │
  │ 09:49  ● Case opened                                                                   │
  │ ───────────────────────────── Earlier ─────────────────────────────────────────────── │
  │ 09:48  ☎ Answered, 3 min, Tomáš Svoboda                                                 │
  └───────────────────────────────────────────────────────────────────────────────────────┘
```

- Timeline is a list of time (tabular figures), type icon and word, then detail. Call items and case events share one list, distinguished by shape: calls carry the call-type icon and tint chip; case events carry a small filled dot and a plain sentence. The "Earlier" divider carries a label and is drawn only when the open case has items above it and there are items below it (contract R25: with no open case there is no divider).
- No open case: the case box becomes a quiet outlined "No open case" panel with [Log a promise] and, when applicable, [Reopen] for the last closed case, which is summarised in it (closed by, outcome).
- At 1024: the case box actions wrap onto a second row. The timeline is unchanged (it is already one column).

### 2.4 Control center at 1280 × 800 and 1024

Same family (same fonts, petrol, ink, radii) but clearly a demo bench: a diagonal-hatch band across the top with the words "Demo tool. It plays the phone system and is not the operator app." The main panel has a 6 px hatched left edge in the same stripes as the band. Call buttons carry the call-type icon and tint. The form is one narrow column (max 520), left aligned under the title. Layout does not change between 1280 and 1024.

```
╔═ hatch band: ///////// Demo tool: plays the phone system, not part of the operator app ///////// ═╗
 JSTalk control center                                                         [Demo] badge
 ┌─────────────────────────────────────────────────┐   (hatched left edge, radius 10, max 520)
   From number      [ +48601234567               ]
   Operator         [ Eva                      v ]   shown for answered calls
   Duration (s)     [ 45                         ]   answered only
   Note             [                            ]   answered only
   [ ✆ Missed call ]  [ ☎ Answered call ]  [ ◙ Voicemail ]
 └─────────────────────────────────────────────────┘
 Result of each press: a toast ("Missed call from +48601234567 recorded.") or an inline error.
```

### 2.5 Sign-in and sign-up

An `AuthCard`: 400 px wide, raised, radius 10, left aligned at the top of the canvas (not centred in a hero), wordmark above the title, no "Forgot password" link, error shown by `Alert` with an icon.

---

## 3. Principles, and review against the brief

### 3.1 What makes this specific

1. **Wait time is the one loud thing.** Everything else is quiet grey and ink. Wait is drawn in the display face, large, in a fixed-width cell at the left edge of every row, with colour that steps up from nothing (neutral) to a tint (warning) to a solid block (urgent). Scanning down the left edge of the list tells you who has waited longest before you read a word.
2. **Three channels for the same fact.** Wait level is never hue alone: (a) weight of the cell (plain, tinted, solid), (b) the width of the left rail (2, 4, 6 px) and a three-step gauge (`▮▯▯`, `▮▮▯`, `▮▮▮`), and (c) text for screen readers ("Waiting 2 hours 5 minutes, urgent"). It does not depend on hue alone, so colour-blind operators get the same signal.
3. **The call log is shown as the weaker claim.** The strip puts "Call log says" in a sunken, quiet half and "Reality" in the raised, large half. The design argues the product's point.
4. **Structure is information.** The rail means wait. A dashed outline means "no owner yet" (an empty seat), and only that. Hatching means "this is a demo tool". Tinted chips mean call type. Nothing is decorative.
5. **Tabular figures, one display voice.** Times and numbers line up. Two typefaces with clear jobs, no monospace.
6. **Boldness is spent once**, on the wait cell. The rest is disciplined: three radii by hierarchy, borders instead of shadows on rows, one action colour.

### 3.2 Review against the brief: first instinct, and what changed

First pass (what the subject suggested before I checked it):

| First instinct | Why it was a default | Changed to |
| --- | --- | --- |
| Furniture store: cream paper, walnut and terracotta accent, a serif for headings, Inter for body | The "warm craft shop" look, and the cream plus clay combination the skill names as a tell. Also wrong audience: this is the operators' tool, not the store's shop window. | Cool Paper grey, Ink blue-black, one Petrol action colour. Atkinson Hyperlegible Next for UI and Bricolage Grotesque for display. |
| Red for urgent wait, but also for missed calls, errors and the Close button | Red as "bad" everywhere dilutes the one signal the brief says must read at a glance | Red is wait-urgent only. Missed is violet, errors are ink with an icon and a heavy outline, Close is a petrol button. |
| Call types: green answered, red missed, grey voicemail | Same conflict, and traffic-light colours imply a severity that a missed call from last week does not have | Low-chroma green, violet and steel, always with icon and word. |
| Wait time as a coloured pill with the number | Hue-only status chip is the generic status-badge pattern, and fails for colour-blind users | A cell whose weight, rail width and gauge all step up, in the display face. |
| Two matching cards for "Call log says" and "Reality", with a big number each | The SaaS two-card KPI row, and it gives both claims equal weight | One panel, two unequal halves; the call log half is deliberately quieter. |
| All-caps small labels (`CALL LOG SAYS`, `OPEN CASE`, `TIMELINE`) as in the sketches | The sketches themselves say they have no fonts or colours; all-caps eyebrows are a template tell | Sentence-case headings that differ by weight and size, with counts. |
| Monospace for times and numbers | The "data label" tell | Tabular figures of the same family. |
| Shadow under every row and card, one 8 px radius everywhere | The soft-shadow card kit | Rows have a border and no shadow, three radii by hierarchy, shadow only on things that float (menus, dialogs, toasts). |
| Light and dark themes | Reflex, not asked for | Out of scope. One light theme tuned to contrast. |
| Control center marked by a different accent colour (orange) | Orange collides with the amber warning level | Marked by the hatch band, a hatched panel edge and a "Demo" badge; colours stay in the product family. |
| A pulsing animation on urgent rows | Motion for attention is the generic fix for urgency | No looping motion. Urgency is carried by a solid block, which does not need to move. |

Things I checked and kept: a left-aligned, dense layout (the brief says calm, dense, scannable); a single sans-serif family for nearly all text (the skill allows one or two); petrol as an action colour (not a default brand blue, and not the Claude accent).

---

## 4. Component inventory

All components live in `packages/ui/src`. Base components are shadcn/ui source files copied into the package and restyled with tokens (no `--background` style default variables; they read our token names). Every component is exported by name from `@jstalk/ui`. Components with Radix, state or handlers start with `"use client"`.

### 4.1 Base components (shadcn/ui restyled)

| Component | Variants and sizes | States shown in the showcase |
| --- | --- | --- |
| `Button` | `primary` (petrol), `secondary` (outline, `border-strong`), `ghost`, `call` (control center, with call-type tint). Sizes `sm` 30, `md` 36, `lg` 44. Optional leading icon. | default, hover, pressed, focus-visible, disabled, loading (spinner, label kept, `aria-busy`) |
| `Input` | `text`, `tel`, `email`, `password`, `number` | empty, filled, focus, disabled, read-only, invalid (with message) |
| `Textarea` | min 3 rows | empty, filled, focus, invalid, with character counter at its `maxLength` |
| `Select` (Radix) | trigger and menu | closed, open, with selected value, disabled, invalid, empty options |
| `Field` | label, hint, error message, wraps a control, links `aria-describedby` | with hint, with error, required marker |
| `Table` (`Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`) | plain `<table>` semantics. `CaseRow` is a `TableRow`. | header, row, hover, focus-within, selected, empty body |
| `Dialog` (Radix) | `sm` 420, `md` 520 | open, submitting (buttons disabled, `aria-busy`), with error `Alert`, long content scrolls inside |
| `Badge` | `neutral`, `accent`, `call-type` (three), `demo` | each, with and without icon |
| `Toast` (`sonner`, `Toaster`, `toast.success/info/error`) | | success, info, error; reduced motion |
| `Alert` | inline `error` (icon, ink, heavy left border), `info` | error with title and body, info |
| `Skeleton` | line, block | static in reduced motion, shimmer otherwise |
| `Spinner` | 16, 20 | used by loading buttons and loading panels |
| `Avatar` | initials in a circle, 24 and 28 | each colleague initial, long names cut to two letters |
| `Tooltip` | for truncated promise text and icon-only controls | open, closed |

### 4.2 Extra components the screens will clearly need

So that UI leaves do not style anything inline:

| Component | Purpose | Props in short |
| --- | --- | --- |
| `AppHeader` | Ink bar with wordmark, the signed-in operator's name and a sign-out button | `variant?: 'operator' | 'demo'` (default `operator`), `operatorName?` and `onSignOut?` (both omitted in the demo variant, which has no sign-in), `nav?` (slot) |
| `PageShell`, `PageHeader` | Content column (max width, gutter), page title, optional back link and meta text | `title`, `backHref?`, `backLabel?`, `meta?`, `actions?` |
| `SectionHeading` | Block heading with count, used for "Nobody owns", "Mine", "Colleagues", "Timeline" | `title`, `count?`, `aside?` |
| `EmptyState` | Invitation to act, not mood | `title`, `description?`, `action?` |
| `NoteDialog` | "Add note" (the build task lists the action but no dialog) | `open`, `onOpenChange`, `customerLabel`, `onConfirm(text)`, `submitting?`, `error?` |
| `AuthCard` | Sign-in and sign-up form frame | `title`, `description?`, `children`, `footer?` |
| `DemoBand` | Hatch band marking the control center | `children` (text) |
| `Stack`, `Cluster` | Layout primitives (vertical and wrapping horizontal spacing by token) so common layout needs no hand-written classes | `gap: 1 | 2 | 3 | 4 | 6 | 8`, `align?`, `justify?` |
| `LinkProvider` | Lets a screen register its router link (Next.js `Link`, or a plain `<a>` in Vite) for `CaseRow`, `PageHeader` back links and `AppHeader` | `component` |
| `Icon` | Typed re-export of the allowed lucide icons (call types, owner, actions) | `name`, `size`, `label?` |
| `TimeProvider` | Supplies `now`, `locale` and `timeZone` to every time-formatting component, so server and browser render the same | `now`, `locale`, `timeZone` |

### 4.3 Domain components

Shared view types, exported from `@jstalk/ui`. They are structurally identical to the contract schemas of the same name (`OperatorRef`, `CustomerRef`, `CasePromise`, `AllowedActions`, `TimelineItem`, `CaseDetail`; `1-contract.md` section 2.4), so the objects inside a response (operators, customers, promises, timeline items, allowed actions) pass straight in. Components with flat props (`CaseBox`, `CallLogVsReality`, `CaseRow`) are filled field by field by the screen from the response, a one-line mapping with no logic. `packages/ui` does not import `packages/contract`.

```ts
type CallType = 'answered' | 'missed' | 'voicemail';
type OpenReason = 'missed' | 'voicemail' | 'promise';
type CaseEventType = 'opened' | 'call_joined' | 'taken' | 'promise' | 'note'
                   | 'handed_over' | 'closed' | 'reopened';
type WaitLevel = 'neutral' | 'warning' | 'urgent';
type OperatorRef = { id: string; name: string };
type CustomerRef = { id: string; phoneNumber: string; name: string | null };
type CasePromise = { text: string; operator: OperatorRef; createdAt: string };
type AllowedActions = { take: boolean; handOver: boolean; close: boolean;
                        addNote: boolean; logPromise: boolean; reopen: boolean };
type TimelineItemView =
  | { kind: 'call'; id: string; at: string; section: 'open_case' | 'earlier';
      call: { type: CallType; durationSeconds: number | null;
              operator: OperatorRef | null; note: string | null } }
  | { kind: 'event'; id: string; at: string; section: 'open_case' | 'earlier';
      event: { type: CaseEventType; operator: OperatorRef | null;
               targetOperator: OperatorRef | null; text: string | null } };
// the contract items also carry caseId (and callId on events); the UI ignores them
```

`AllowedActions` is computed by the API for the signed-in operator (contract R27) and arrives on every case. For a customer with no open case the API sends two flags instead, `canLogPromise` and `canReopen` (`CustomerResponse`). Components show a button exactly when its flag is true and derive nothing from owner, wait or status. The only thing the UI derives itself is the greyed-out choices in the handover picker (R12, R27). Each such component also takes the handlers (`onTake`, `onHandOver`, `onClose`, `onAddNote`, `onLogPromise`, `onReopen`); a flag that is true without a handler renders the button disabled and logs a development warning. All timestamps are ISO 8601 strings. Phone numbers are shown exactly as the API gives them (normalised, no grouping). Text limits come from the contract (R15): the three text dialogs take a required `maxLength` prop, screens pass `TEXT_LIMITS.promise`, `TEXT_LIMITS.note` and `TEXT_LIMITS.outcome` from `@jstalk/contract`, and the package hard-codes no limit. The showcase passes the R15 numbers (500, 2000, 1000).

**`WaitTime`**
- Props: `since: string`, `now?: string`, `size: 'row' | 'box'`, `live?: boolean` (default true).
- Renders the duration in one format: under a minute `under 1 min`; up to 59 minutes `N min`; up to 9 h 59 min `H h MM min`; up to 47 h `N h` (hours only); from 48 h `N d`. The widest value is `9 h 59 min` (10 characters). It also renders the cell fill, the three-bar gauge, and `aria-label="Waiting 2 hours 5 minutes, urgent"`.
- Level comes from the exported `WAIT_THRESHOLDS = { warningMinutes: 30, urgentMinutes: 120 }`. There is no level override prop (decision: the UI owns this display threshold; Jiri confirms the numbers at the checkpoint).
- Rendering: the first render, on the server and in the browser, uses `now` from the prop, else from `TimeProvider`, so there is no hydration mismatch. After mount, when `live` is true, it reads the browser clock and re-renders every 30 s. With `live={false}` it never reads the clock (used by the showcase).
- States: neutral (10 min), warning (40 min, 1 h 12 min), urgent (2 h 05, 27 h), the widest value (9 h 59 min), boundary values 29, 30, 119 and 120 min, under a minute, `now` earlier than `since` (`under 1 min`, neutral), box size.

**`OwnerBadge`**
- Props: `owner: OperatorRef | null`, `viewerId: string`, `size?: 'sm' | 'md'`.
- Text and look: `null` gives "Nobody" with the dashed outline; `owner.id === viewerId` gives "You" in petrol; otherwise the owner's name with initials in a circle on grey. (This compares ids to pick a label, nothing more.)
- States: unowned, mine, colleague, a long name (truncated, full name in a tooltip).

**`CallLogVsReality`**
- Props: `answeredCalls`, `missedCalls`, `resolvedMissedCalls`, `waitingCustomers`, `unownedCustomers` (all numbers, the names of contract `SummaryResponse`), `loading?: boolean`, `error?: string`, `onRetry?`.
- Left half "Call log says": `{answeredCalls} answered`, `{missedCalls} missed or voicemail`, `{resolvedMissedCalls} counted as resolved`. Right half "Reality": `{waitingCustomers} customers still waiting` (singular for 1) and `{unownedCustomers} nobody owns`, with the dashed unowned badge when above 0.
- States: normal (3 answered, 4 missed, 1 resolved, 3 waiting, 1 unowned, the seed numbers), the gap case (resolved equals missed while customers still wait), all clear (0 waiting: "Nobody is waiting."), loading (skeleton), error (inline `Alert` with retry), large numbers (99+ keeps layout).

**`CaseRow`** (a `TableRow`)
- Props: `customer: CustomerRef`, `waitingSince: string`, `callCount: number`, `latestPromise: CasePromise | null`, `openReason: OpenReason`, `owner: OperatorRef | null`, `viewerId: string`, `allowedActions: AllowedActions` (only `take` is read), `href?: string`, `onOpen?: () => void`, `onTake?: () => void`, `taking?: boolean`, `now?: string`.
- Shows the wait cell, the customer name (or the phone number when `name` is null) and the number, then `Promised: {text}` when there is a latest promise, otherwise the reason ("Missed call", "Voicemail", "Promise logged"), the call count (`No calls` for 0, `1 call`, `N calls`; a case opened by a promise can have 0), the owner badge, and **Take** when `allowedActions.take` is true.
- States: unowned with long wait (urgent) and Take, unowned warning, mine, colleague's (no Take), with a promise, voicemail reason, no customer name, no calls (`callCount` 0, Ola's promise case), long promise text (ellipsis plus tooltip), taking (button loading), focus-visible, hover, the 1024 layout.

**`CaseBox`**
- Props, a union on `state`: `{ state: 'open'; customer; owner: OperatorRef | null; viewerId; waitingSince: string; latestPromise: CasePromise | null; allowedActions: AllowedActions }` or `{ state: 'none'; customer; lastClosed: { closedAt: string; closedBy: OperatorRef; outcome: string | null } | null; canLogPromise: boolean; canReopen: boolean }`. Both also take the six handlers, `busy?: keyof AllowedActions`, `loading?: boolean` and `now?: string`. `CustomerRef` is the customer from `GET /customers/{id}`.
- `open`: wait band (colour from the wait level), owner badge, "since 09:00", latest promise, and the buttons for flags that are true.
- `none`: "No open case", the last closed case summary when given, **Log a promise** when `canLogPromise`, **Reopen** when `canReopen`.
- States: open unowned (Take first), open mine, open colleague's (the same buttons as mine except Take, per contract R27 and Q3: any operator may close, hand over or add a note), open urgent, open neutral, no promise, long promise, none with a last closed case and outcome (Reopen shown), none without history (only Log a promise), none with both flags false, an action busy, loading skeleton.

**`TimelineItem`** (one list item)
- Props: `item: TimelineItemView`, `now?: string`.
- Call items: time, call-type icon and word, duration (answered only, from `durationSeconds`), operator, note. Event items: a dot and a sentence by type: `opened` "Case opened", `call_joined` "Another call joined the case", `taken` "{operator} took ownership", `promise` "{operator} promised: {text}" (the same wording as the row and the case box, which show "Promised: {text}" and "{owner} promised: {text}"), `note` "{operator} noted: {text}", `handed_over` "{operator} handed over to {targetOperator}", `closed` "{operator} closed the case" followed by ": {text}" when there is an outcome, `reopened` "{operator} reopened the case". An event without an operator (opened and call_joined by a call) omits the name.
- States: each call type; answered with note and duration; each of the eight event types; long note (68ch wrap); an item in the `earlier` section, muted only when the "Earlier" divider is drawn (with no open case nothing is muted).
- `TimelineList` wraps the items in the order given. It draws the "Earlier" divider only when the list has both `open_case` and `earlier` items, and has `loading` (skeleton rows), `error` and `empty` ("No calls yet.") states.

**`CloseCaseDialog`**
- Props: `open`, `onOpenChange`, `customerLabel: string`, `maxLength: number`, `onConfirm(outcome?: string)`, `submitting?`, `error?`.
- Title "Close case for {customerLabel}", question "Did the customer get their answer?", optional outcome textarea (stops at `maxLength`), buttons **Cancel** and **Yes, close**. Confirm is enabled with an empty outcome.
- States: open empty, with outcome, submitting, error, outcome at `maxLength`.

**`HandoverDialog`**
- Props: `open`, `onOpenChange`, `customerLabel`, `operators: OperatorRef[]` (all operators from `GET /operators`), `ownerId: string | null`, `viewerId: string`, `onConfirm(operatorId: string)`, `submitting?`, `error?`.
- Select of operators with exactly the current owner and the viewer greyed out and not selectable (contract R12, the one rule the UI derives itself), **Cancel**, **Hand over**. Confirm is disabled until an available operator is picked.
- States: nothing selected, selected, submitting, error, no one available (message, confirm disabled).

**`PromiseDialog`**
- Props: `open`, `onOpenChange`, `customerLabel`, `opensCase?: boolean`, `maxLength: number`, `onConfirm(text: string)`, `submitting?`, `error?`.
- Textarea "What did you promise?" (stops at `maxLength`), and when `opensCase` is true the hint "This customer has no open case. Saving opens one, and you own it." Buttons **Cancel**, **Save promise**. Confirm is disabled while the trimmed text is empty.
- States: empty (confirm disabled), filled, with the hint, submitting, error, at `maxLength`.

`NoteDialog` has the same shape ("Add note", required `maxLength`, **Save note**).

Reopen has no dialog (build task section 7 describes it as an action; 2.2.4 follows this): the button calls `onReopen`, and the screen shows a toast.

---

## 5. Showcase page

- A small Vite app inside the package: `packages/ui/showcase/` (`index.html`, `main.tsx`), started with `npm run showcase` from `packages/ui` (dev server on fixed port 6006). It is dev-only: not imported by the apps and not in the Docker images. `npm run showcase:build` builds it statically for the Playwright and axe runs (criteria 9 to 14, 18).
- Layout: a left nav with the sections below, one scrolling page. Every state is a block with an id like `#caserow--unowned-urgent` and a visible label, so a reviewer can link to it.
- All time-dependent states use a **fixed clock**: `TimeProvider now="2026-12-20T12:00:00+01:00"`, `timeZone="Europe/Prague"`, `locale="en-GB"`, and `live={false}`. Fixtures live in `showcase/fixtures.ts`; Ola's case reproduces the wireframe in section 2.3 (opened 09:49, 11 min at the fixed clock of 10:00, 0 calls in the case, the answered call 09:48 under the divider). They use the seed names (Eva Nováková, Tomáš Svoboda, Anna Kowalska, Petr Dvořák, Marek Novák, Ola Wiśniewska) and the seed numbers, so diacritics are exercised.
- Sections:
  1. **Tokens:** swatches with hex and the computed ratio against their partner, the wait scale at 10, 29, 30, 119, 120 min, the type scale, spacing, radii, elevation, motion durations.
  2. **Base components:** every row of 4.1 with its states, keyboard focus forced with a `data-force-focus` attribute so it can be screenshotted.
  3. **Domain components:** all components of 4.3 with all their states: unowned, mine, colleague's, long wait, closed case (no open case with a last closed one), empty, loading, error. Dialogs have a button that opens each, plus a static inline copy for screenshots.
  4. **Screens, assembled from components:** the work list, the customer timeline (with an open case, and without), the sign-in card and the control center, from fixtures, with a toolbar toggle for a 1280 or 1024 wide frame.
- Screenshots: `npm run showcase:shots` runs Playwright against the showcase and writes PNGs at 1280 × 800 and 1024 × 768 per section to `packages/ui/showcase/screenshots/` (git-ignored, attached to the pull request). It is the reviewer's deliverable, not an acceptance test.

---

## 6. Package shape

- **Name and location:** `@jstalk/ui` in `packages/ui`, a private workspace package.
- **Stack:** React 19, Tailwind CSS v4 (CSS-first config, no `tailwind.config.js`), shadcn/ui source on Radix, `class-variance-authority`, `lucide-react`, `sonner`. `react` and `react-dom` are peer dependencies.
- **No build step.** The package exports TypeScript and CSS source:

```json
"exports": {
  ".": "./src/index.ts",
  "./styles.css": "./src/styles/index.css",
  "./tokens.css": "./src/styles/tokens.css"
}
```

  Next.js lists it in `transpilePackages`, and Vite compiles workspace TypeScript directly. Reason: a build step adds a second watcher to `npm run dev` and a stale-output failure mode, and nothing outside the monorepo consumes the package.
- **CSS entry:** `@jstalk/ui/styles.css` imports `tailwindcss`, the two `@fontsource-variable` stylesheets (fonts are then served from the app's own origin), `tokens.css` (variables plus `@theme`), and the base layer (focus ring, reduced-motion rule, `.num`), and declares `@source "../"` so the package's own classes are found. In Tailwind v4 this CSS file is the "preset", not a JS object. Because the default palette is cleared, only token utilities exist (`bg-surface-raised`, `text-wait-urgent`, and so on).
- **Utility classes in screens are allowed** (orchestrator decision), but only token-based ones. The foundation's lint forbids `style=` and arbitrary values (`[...]`) in `apps/**`. Each app's own CSS entry adds a `@source` line for its own source, so its utilities are generated. The package still exports `PageShell`, `Stack`, `Cluster` and `SectionHeading` so common layout needs no classes.
- **Client and server components:** files that use Radix, state, effects or handlers start with `"use client"`: `Dialog`, `Select`, `Tooltip`, `Toast`, the four dialogs, `WaitTime`, `CaseRow`, `CaseBox`, `Button`, `TimeProvider`, `LinkProvider`. Pure display pieces (`Badge`, `Skeleton`, `EmptyState`, `SectionHeading`, `PageHeader`, `Stack`, `Cluster`) have no directive. The barrel `index.ts` has none.
- **Time and hydration:** time-formatting components read `now`, `locale` and `timeZone` from `TimeProvider`. `apps/web` passes the server's clock and `APP_TIME_ZONE` (contract default `Europe/Prague`), and `en-GB`. Formatting uses `Intl.DateTimeFormat` with the given zone, so server and browser agree.
- **Scripts in `packages/ui/package.json`:** `showcase`, `showcase:build`, `showcase:shots`, `typecheck`, `lint`, `test` (Vitest: unit tests and the two checks), `test:a11y` (Playwright with axe, and the other e2e criteria, against the built showcase).
- **Dev dependencies local to the package:** vite, `@vitejs/plugin-react`, vitest, `@testing-library/react`, `@playwright/test`, `@axe-core/playwright`, `@tailwindcss/vite`.
- **Standalone in wave 0.** This task changes only `packages/ui/`. There is no root `package.json` on `main` yet, so the package works on its own: dependencies are installed with `npm install` inside `packages/ui`, and all scripts run from there (`npm run showcase`, `npm run test`, `npm run test:a11y`). The lockfile that `npm install` writes inside `packages/ui` is not committed (git-ignored in that folder) so it cannot collide with the root lockfile.
- **Hand-offs by owner** (the design agent edits none of these):
  - **Foundation (step 1):** `transpilePackages: ['@jstalk/ui']` in `next.config`; the Tailwind PostCSS setup in `apps/web` and `@tailwindcss/vite` in `apps/control-center`; the ESLint rule forbidding `style=` and arbitrary values (`[...]`) in `apps/**`.
  - **2.2.1 and 2.3:** add `@jstalk/ui` as a dependency, import `@jstalk/ui/styles.css` in the app root, add the app's `@source` lines so Tailwind scans the app's own source and `packages/ui`, and render `TimeProvider` and `LinkProvider` (2.2.1 checks the Next.js wiring). A Server Component cannot pass Next's `Link` function to a client context, so 2.2.1 wraps it in its own small client component (`'use client'`) that renders `LinkProvider` with it.
  - **Orchestrator, one pull request after the foundation and 1D both merge (contract section 5):** regenerate the root `package-lock.json` with `npm install`, add the root `showcase` and `test:a11y` scripts, and add their `AGENTS.md` commands table rows. Neither the foundation nor 1D creates these.
  - **2.4.3 (CI):** run the package's `test` and `test:a11y` scripts (needs Playwright browsers installed).

---

## 7. Acceptance criteria

Kinds: **unit** (Vitest), **check** (script or build, run by `npm run test`), **e2e** (Playwright against the built showcase, `test:a11y`). Every rule in "Rules" has at least one criterion: rule 1 by 6, 7, 8 and 16; rule 2 by 2 and 3; rule 3 by 15; rule 4 by 15; rule 5 by 14.

1. **unit** Given `tokens.css`, when the test computes WCAG ratios for every pair listed in section 1.3 (text on its surface, control borders, wait rails and cells, call-type and owner colours on their tints, focus rings on their surfaces), then text pairs are at least 4.5:1 and non-text pairs at least 3:1.
2. **unit** Given the default `WAIT_THRESHOLDS`, when the level and the text are computed for 0, 29, 30, 119, 120 minutes, 1 h 12 min, 2 h 05 min, 27 h, 9 h 59 min, 50 h and a `now` earlier than `since`, then the levels are neutral, neutral, warning, warning, urgent, warning, urgent, urgent, urgent, urgent, neutral, and the texts are `under 1 min`, `29 min`, `30 min`, `1 h 59 min`, `2 h 00 min`, `1 h 12 min`, `2 h 05 min`, `27 h`, `9 h 59 min`, `2 d`, `under 1 min`, and the `aria-label` names the duration and the level.
3. **unit** Given `WaitTime` with fake timers, when it renders with `now` of 11:20 for a `since` of 10:40 and is mounted, then the first output is `40 min` (no clock read, so server and first browser render agree); when the fake clock moves to 11:21 and 30 seconds pass, then the output becomes `41 min`; with `live={false}` it never changes.
4. **unit** Given `OwnerBadge`, when rendered with a null owner, with the viewer as owner, and with a colleague, then the texts are "Nobody", "You" and the colleague's name, with the dashed, petrol and grey styles respectively (asserted by data attributes, `data-owner="unowned" | "mine" | "colleague"`).
5. **unit** Given `CallLogVsReality` with 3, 4, 1, 3 and 1, when rendered, then the texts "3 answered", "4 missed or voicemail", "1 counted as resolved", "3 customers still waiting" and "1 nobody owns" appear; with 1 waiting the text is singular; with 0 waiting it shows "Nobody is waiting."; with `loading` it shows skeletons; with `error` it shows the message and a retry button.
6. **unit** Given `TimelineItem` for each of the eight event types and three call types, when rendered, then each shows the sentence from section 4.3 (for example "Eva Nováková handed over to Tomáš Svoboda"), an answered call shows its duration and operator, and a missed call shows no duration.
7. **unit** Given `CaseBox` and `CaseRow` with `allowedActions` flags set in different combinations (all false, only take, everything except take, everything), when rendered, then exactly the buttons for true flags appear, whatever the owner, the wait and the viewer are; a true flag without a handler renders a disabled button; for `CaseBox` in state `none`, **Log a promise** and **Reopen** follow `canLogPromise` and `canReopen`.
7b. **unit** Given `CaseRow` with `callCount` 0, 1 and 3, when rendered, then the call text is "No calls", "1 call" and "3 calls".
8. **unit** Given the four dialogs, when rendered, then `PromiseDialog` and `NoteDialog` confirm is disabled while the trimmed text is empty and each textarea stops at the `maxLength` it is given (the test passes 500, 2000 and 1000 and also a small value such as 5) and no number is hard-coded in the components;  `CloseCaseDialog` confirm is enabled with an empty outcome; `HandoverDialog` greys out exactly the owner and the viewer, and its confirm is disabled until an available operator is selected and when none is available; with `submitting` every confirm and cancel button is disabled; `onConfirm` receives the trimmed text.
9. **e2e** Given a dialog open in the showcase, when Escape is pressed, then it closes; while open, repeated Tab keeps focus inside it; when it closes, focus returns to the button that opened it.
10. **e2e** Given a `CaseRow` with `href` and `onTake`, when its Take button is clicked, then `onTake` is called once and the page does not navigate; when the customer cell or the empty part of the row is clicked, then the page navigates to `href`.
11. **e2e** Given the showcase, when Tab visits every interactive element, then each shows a focus ring (computed box-shadow with the 2 px gap and 2 px ring in `focus-ring`, or `focus-ring-inverse` inside `AppHeader`, plus a transparent 2 px outline for forced-colours modes).
12. **e2e** Given the showcase at 1280 and at 1024 wide, when axe-core runs with the WCAG 2.1 A and AA tags on the page and with each dialog open, then it reports no violations.
13. **e2e** Given `prefers-reduced-motion: reduce` is emulated, when a dialog opens and a toast appears, then the computed transition and animation durations are at most 0.01 ms.
14. **e2e** Given the showcase screens at 1280 × 800 and 1024 × 768, when they render, then the widest wait value (`9 h 59 min`) renders on one line inside the wait cell at both widths, the page has no horizontal scroll, no element in `CaseRow`, `CaseBox` or a dialog overflows its container, and at 1024 the work list row shows the call count in the customer cell and keeps the promise text to one line.
15. **check** Given the source, when the script scans `packages/ui/src` and `showcase`, then (a) no `#hex`, `rgb(`, `hsl(`, Tailwind arbitrary value or inline `style=` appears outside `src/styles/tokens.css`, and (b) the `wait-urgent` and `wait-warning` tokens are referenced only by `WaitTime`, `CaseRow`, `CaseBox` and the showcase token section.
16. **check** Given `packages/ui/src`, when the script searches for `fetch(`, `XMLHttpRequest`, `axios`, `swr` and imports of `next/*` or `@jstalk/contract`, then none are found.
17. **check** Given a Vite fixture inside the package (`smoke/`) that imports `@jstalk/ui/styles.css` and renders a `Button`, when it is built, then the build passes, the CSS contains the token variables, both families have `@font-face` rules for `latin` and `latin-ext`, the woff2 files are emitted as local assets, and the output has no `http://` or `https://` font URL.
18. **e2e** Given the showcase specimen "Eva Nováková, Tomáš Svoboda, Petr Dvořák, Ola Wiśniewska", when it has rendered and `document.fonts.ready` resolved, then a loaded `FontFace` with a latin-ext range exists for Atkinson Hyperlegible Next, and every font request in the run goes to the page's own origin.
19. **e2e** Given the showcase, when it loads, then it contains an element for every state listed in section 4 (ids as in section 5), and a test fails when a component exported from `src/index.ts` has no showcase section.

---

## 8. Files owned, out of scope, open questions

### Files owned

- `packages/ui/**`: `package.json`, `tsconfig.json`, `src/`, `showcase/`, `smoke/`, `scripts/` (checks), tests.
- This spec, `docs/specs/1D-design-system.md`.
- The ADR for the package shape, `docs/adr/NNNN-design-system-package.md` (the orchestrator assigns the number), in the implementation pull request.
- Files owned by others are listed by owner under "Hand-offs by owner" in section 6.

### Out of scope

- Any screen, route or API call. Any case rule or business logic.
- Dark theme, mobile and tablet layouts, translation of copy (English only), right-to-left.
- Icons beyond the set listed, illustration, images, logos other than the text wordmark.
- Charts, or anything from the no-gos (queues, SLAs, team lead dashboards).
- Publishing the package, a Storybook, Figma files.
- A Next.js smoke fixture (2.2.1 checks the Next.js wiring).
- The apps' own end-to-end tests (step 3).

### Decided

- Wait thresholds: `WAIT_THRESHOLDS` 30 and 120 minutes, exported from `@jstalk/ui`, no override prop; Jiri confirms at the checkpoint.
- Case actions come from `allowedActions` (open and closed cases) and `canLogPromise` and `canReopen` (customer with no open case), all computed by the API (R27); components derive nothing, except the handover picker's greyed-out owner and viewer (R12).
- Time zone and locale come from the app (`APP_TIME_ZONE`, default `Europe/Prague`; `en-GB`). Phone numbers are shown as the API gives them.
- Screens may use token-based utility classes; lint forbids `style=` and arbitrary values.
- Reopen has no dialog.

### Open questions (with proposed defaults)

1. **Errors without red.** Confirmed by Jiri at checkpoint 1. Proposed as in section 1.2 (ink, icon, heavy outline), so red keeps meaning "waited too long". If Jiri wants conventional red errors, red stops being exclusive to wait. Decision for Jiri at the checkpoint.
2. **Tailwind scanning from a workspace CSS file.** `@source` in a file imported from a workspace package is expected to work with `@tailwindcss/postcss` and `@tailwindcss/vite`. Criterion 17 tests it with Vite; 2.2.1 tests it with Next.js. If it fails, the fallback is a prebuilt `dist/ui.css` from the Tailwind CLI, which needs a watch process in `npm run dev`.
3. **Font weight.** Two variable families with latin and latin-ext are 113 KB of woff2 in total (measured on Fontsource 5.3). The browser loads latin-ext only when a character needs it. No action proposed.
4. **ADR.** One ADR, "Design system as a source-only workspace package with Tailwind v4 and shadcn/ui", in the implementation pull request, if the orchestrator agrees that the decision matters beyond this task.
5. **Naming.** The wordmark is "JSTalk" (as in the sketches) and the control center header reads "JSTalk control center".
