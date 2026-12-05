# SecondNest: Development Plan

What to build is in the root [README.md](../README.md). This file tracks **in what order** and **what's done**.

Two separate apps, each with its own `package.json`:

| Folder | What | Stack |
|---|---|---|
| `dashboard/` | Super Admin + Garage Owner/Staff app (PWA) | React 19, Vite, Tailwind v4, shadcn/ui |
| `website/` | Customer magic-link portal (`/j/[token]`) + landing page | Next.js 16, Tailwind v4, shadcn/ui |

Run either with `npm install && npm run dev` inside its folder.

---

## Design direction (2026)

- **Calm, low-chrome UI.** Neutral surfaces, one warm brand colour (rust orange), data before decoration.
- **Mobile-first for the workshop floor.** 48 px touch targets, main action in the thumb zone, high contrast that reads in sunlight.
- **One task at a time.** Check-in opens full screen with no app navigation, and progress is always saved.
- **Offline-first capture.** Photos and forms save on the phone first, then sync on their own.
- **Light / dark / system theme**, `Ctrl K` command menu, subtle motion that respects reduced-motion settings.
- Design tokens live at the top of `dashboard/src/index.css` and `website/src/app/globals.css`. Keep the two in step.

---

## Phase 0: Foundation ✅

- [x] Two apps scaffolded, lint + typecheck + build passing
- [x] Design tokens, theme switcher, app shell (sidebar, phone tab bar, command menu)
- [x] Mock API + 2 demo logins (dashboard, `VITE_USE_MOCKS=true`)
  - Super Admin: `admin@secondnest.dev` / `demo1234`
  - Garage Owner: `owner@speedline.dev` / `demo1234`
- [x] Offline queue (IndexedDB) + sync indicator

## Phase 1: Garage core

- [x] **M5 Check-in:** phone lookup for returning customers, number plate input, 5 guided photos (compressed, stored offline), review, submit offline
- [x] **M7 Job board (first cut):** 5 stage columns, move a job to the next stage
- [x] **M1 Garages list (first cut):** status, storage meter
- [ ] M4 Customers & vehicles: list, search, history
- [ ] M3 Service catalogue & add-ons
- [ ] M2 Settings: branding, advisor phone, Google review link, GST

## Phase 2: Money

- [ ] M6 Estimate builder: parts + labour, GST, send to customer
- [ ] M9 Portal: estimate page with item-by-item approve / decline
- [ ] M8 Invoice + Razorpay + PDF receipt (portal pays, dashboard shows status)

## Phase 3: Customer extras

- [ ] M9 Portal: photos, add-on "Buy Now", rating + Google review
- [ ] M10 Repair requests: customer "Ask for Quote" → garage inbox → quotation
- [ ] M11 WhatsApp triggers (needs provider decision)

## Phase 4: Release

- [ ] Connect the real backend (replace mocks)
- [ ] PWA icons (192 / 512 PNG), install prompt
- [ ] Tests: Vitest for logic, Playwright for check-in and payment
- [ ] Accessibility pass (keyboard, screen reader, contrast)

---

## Open questions (blocking)

From README §5: job stage names, offline conflict rules, WhatsApp provider, magic-link expiry, storage quota limits, backend stack. The 5 photo angles (front, left, rear, right, dashboard) are also a proposal to confirm.

## Conventions

- Feature code lives in `dashboard/src/features/<module>/` (`api.ts`, `hooks.ts`, `components/`, `pages/`). `features/check-in` is the reference.
- Business constants and rules (stages, vehicle types, GST, validation) live in `src/lib/domain/` of each app.
- File names in kebab-case. Use the `@/` import alias. URL paths only from `config/routes.ts`.
- Money in paise (integers). Format with `formatInr` only when displaying.
- The frontend never decides `garage_id`. The backend reads it from the login token.
