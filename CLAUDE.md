# SecondNest: rules for agents

A multi-garage management PWA for India. The spec is in [README.md](README.md); the build order and progress are in [docs/PLAN.md](docs/PLAN.md). Read both before starting a feature, and tick off what you finish in `docs/PLAN.md`.

## Repository layout

There are exactly two standalone apps. Do not add a monorepo, `packages/`, a root `package.json`, `.vscode/`, `.editorconfig`, `.nvmrc` or other root config files.

| Folder | What | Stack |
|---|---|---|
| `dashboard/` | Super Admin, garage owner and staff | React 19, Vite, React Router 7 data router, TanStack Query, Zustand, RHF + Zod, Dexie, Tailwind v4, shadcn/ui |
| `website/` | Landing page `/` and the customer magic-link portal `/j/[token]` | Next.js 16 (App Router, Cache Components), Tailwind v4, shadcn/ui |
| `docs/` | `PLAN.md` only | |

- Dashboard code stays in `dashboard/` and website code stays in `website/`. When both apps need the same small helper (money, reg-plate formatting), copy it into each app's `src/lib/domain/`. Do not create a shared package.
- `website/` runs Next.js 16, which differs from older versions. Read `website/AGENTS.md` and the guide under `website/node_modules/next/dist/docs/` before writing Next code (params are Promises, uncached data needs `<Suspense>`, `proxy.ts` replaces middleware).
- Never commit `.env.local` or the client proposal PDF. The repository is public.

## Dashboard structure

```
src/
  app/              router.tsx, providers, layouts/ (app-shell, garage, admin, focus)
  components/ui/    shadcn primitives: add with `npx shadcn add`, avoid hand-editing
  components/shared/  app-wide pieces (page-header, section, states, field-error, reg-plate, sticky-footer, status-pill…)
  config/           env.ts (Zod-validated), routes.ts (`paths` and `href` builders)
  lib/              api-client (ky), query-client, format.ts, domain/ (money, vehicle, job, schemas), offline/ (Dexie outbox and sync), media/
  stores/           Zustand: auth, sync, theme
  mocks/            mock API: data/, routes/, handler.ts (only when VITE_USE_MOCKS=true)
  features/<name>/  api.ts, hooks.ts, types.ts, schemas.ts, utils.ts, components/, pages/
```

- A new screen goes in `features/<name>/pages/`. Register it lazily in `app/router.tsx` and add its path to `config/routes.ts`. Never hard-code a URL string; use `paths` or `href.*`.
- If a component or helper is used by two or more features, move it to `components/shared/` or `lib/` rather than importing it from another feature's `components/`. Importing another feature's types, query keys or hooks is fine.
- Features never import from `src/mocks` (the one exception is the login page's demo accounts). Every mocked endpoint lives in `mocks/routes/<feature>.ts` with seed data in `mocks/data/`, so swapping in the real backend only means turning mocks off.
- Server state goes through TanStack Query hooks in `features/<name>/hooks.ts`. Zustand holds client state only.
- Forms use RHF with `zodResolver`. When the schema transforms values, type the form as `useForm<z.input<S>, unknown, z.output<S>>`. Do not cast with `as never` or `as any`.
- Store money as integer paise and format it with `formatInr`. Split GST into CGST and SGST. Display registration numbers with `RegPlate` / `formatRegNumber`.
- Use kebab-case file names, named exports (pages are the default export), `@/` imports across folders and relative imports within a feature.

## Website structure

- `src/app/(marketing)` holds the landing page and `src/app/j/[token]/*` holds the portal pages. Writes are Server Actions in `j/[token]/actions.ts`.
- `src/lib/portal.ts` is the data layer (`React.cache`, server-only). `src/lib/mock/` is the in-memory store used when `USE_MOCKS=true`, and `src/lib/mock/tokens.ts` must stay in step with the seeds.
- `src/components/portal/` and `src/components/marketing/` hold the UI. Portal pages are `noindex`.

## Design rules (both apps)

The client judges the product on polish. It has to look like a carefully designed 2026 product, not an AI template.

- **Tokens only.** Colours come from the CSS variables in `dashboard/src/index.css` and `website/src/app/globals.css` (rust primary, `stage-1..5`, success, warning, info, in light and dark). Keep the two files in step. No raw hex or Tailwind palette colours in components; brand logos (WhatsApp green) are the only exception.
- **Radius.** `--radius` is `0.5rem`. Cards, panels, dialogs and inputs use `rounded-lg` or smaller. Do not use `rounded-xl`, `rounded-2xl` or `rounded-3xl`; `rounded-full` is for avatars, dots and pills only.
- **Button scale.** Never set a height on `<Button>` through `className`; pick a `size`:
  - `sm`: 32 px, for dense tables and inline actions.
  - `default`: 40 px on phones, 36 px from `md`.
  - `xl`: 48 px on phones, 40 px from `md`. Use it for the primary action of a task flow (sticky footers, check-in, customer portal).
  - `icon` and `icon-sm` are for icon-only buttons and need an `aria-label`.
  - Inputs and selects follow the default height (40 px on phones, 36 px from `md`).
- **Avoid the AI look.**
  - No gradient hero blobs, glassmorphism cards, emoji in UI or sparkle icons.
  - No three-equal-cards feature rows on dashboard screens.
  - No "Welcome back!" greetings or marketing copy inside the app.
  - Do not add an explanatory subtitle under every card title. Add a description only when it tells the user something they cannot see.
  - Write labels in plain, specific words ("Send to customer", not "Submit").
  - Do not invent testimonials, logos or user counts.
- **Layout.**
  - The phone tab bar shows only on top-level routes.
  - Detail and form pages put their main actions in `StickyFooter` (fixed at `bottom-0` on phones, inline from `md`).
  - On phones, put the main action in the thumb zone.
- **Responsive.** Check every screen at 360, 390, 768 and 1440 px. There must be no horizontal scroll, no text overlap and no clipped buttons.
- **Charts.** Follow the dataviz skill: one axis, palettes run through the validator, a legend for two or more series.

## Loading, empty and error states

- **Skeletons** are for page and list loads. Use `RouteFallback` for lazy routes, and a skeleton shaped like the content for queries (shared `ListSkeleton` etc.). Mark them `aria-busy`.
- **Spinners** (`LoaderCircle animate-spin`) belong only inside the button whose action is running, or inline in a field that is looking something up. Never show a full-page spinner.
- **Empty states** have an icon, one line of text and, if possible, an action (shared `EmptyState`).
- **Errors** show a plain message and a "Try again" button (shared `ErrorState`). Mutations report through `toast` (sonner).
- **Offline.** Check-in and media work offline through the Dexie outbox. Any other action that needs the network is disabled with a reason while offline.

## Accessibility

- Every input has a `<Label>`. Errors appear via `FieldError`, with `aria-invalid` and `aria-describedby` set.
- Icon-only buttons have an `aria-label`.
- Focus rings stay visible.
- Status is never shown by colour alone; always add an icon or text.

## Verifying a change

Do not report a change as done until you have checked it.

- **dashboard:** `npx prettier --write src e2e && npx tsc -b --noEmit && npm run lint && npm run test && npm run test:e2e && npm run build`. oxlint runs React Compiler rules: no `setState` inside effects, no impure calls during render, `useWatch` instead of `watch`.
- **website:** `npx prettier --write src e2e && npx tsc --noEmit && npm run lint && npm run test && npm run test:e2e && npm run build`.
- **Tests:** Vitest unit tests sit next to the code (`*.test.ts`); Playwright specs (including axe accessibility scans, zero serious/critical allowed) live in each app's `e2e/`. New logic gets a unit test; a new screen gets added to the a11y spec.
- **Permissions:** check `can(role, action)` from `dashboard/src/lib/domain/permissions.ts` (`useCan()` in components); hide what a role cannot do and enforce it in the mock route with `requires`.
- **UI changes:** open the screen in a real browser (Playwright) at 390 and 1440 px, take screenshots and look at them before saying it is finished.
- **Demo logins (mocks on):**
  - `admin@secondnest.dev` / `demo1234`
  - `owner@speedline.dev` / `demo1234`
  - `staff@speedline.dev` / `demo1234` (no Settings, no service edits, no cash mark-paid)
- **Portal tokens:** `/j/demo`, `/j/demo-ready`, `/j/demo-paid`.

## Git

- `main` is the branch; push to `origin` (`iamRazzakk/secoundnest_monorepo`).
- Commit only when asked, with a short imperative subject.
