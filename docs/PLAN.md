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
- [x] **M1 Garages (Super Admin):** list with status and storage meter, create garage with owner login, detail (profile, access, suspend, storage quota)
- [x] **M4 Customers & vehicles:** list, search, detail with vehicles and service history, add and edit
- [x] **M3 Service catalogue & add-ons:** grouped list, add, edit, delete, prices and durations
- [x] **Roles:** owner and staff permissions (staff: no Settings, service edits or cash mark-paid)
- [x] **M2 Settings:** garage profile and branding, advisor phone, Google review link, GST and invoice numbering, staff, WhatsApp templates
- [x] **M7 Job board and job detail:** stage switcher, check-in photos, parts and work media, timeline, WhatsApp log, customer link

## Phase 2: Money ✅

- [x] M6 Estimate builder: parts and labour, GST, drafts, send to the customer, item decisions
- [x] M9 Portal: estimate page with item-by-item approve / decline
- [x] M8 Invoice with a CGST/SGST tax summary and print-to-PDF; portal payment (simulated Razorpay in mock mode, real checkout wired); receipt page; webhook signature check

## Phase 3: Customer extras ✅ (UI; WhatsApp sending needs a provider)

- [x] M9 Portal: photos viewer, add-on "Buy Now", rating with Google review link
- [x] M10 Repair requests: customer "Ask for Quote" with photos, garage inbox, quotation, customer accepts
- [ ] M11 WhatsApp triggers: messages are logged in the UI; actual sending waits for the provider decision

## Phase 4: Release

- [ ] Connect the real backend (replace mocks; endpoint paths in the website's `src/lib/portal.ts` are guesses until the API contract exists)
- [x] PWA icons, manifest
- [x] Portal install per customer link (token manifest, garage name and colour)
- [x] Tests: Vitest (dashboard 56, website 44), Playwright (dashboard 11, website 17)
- [x] Automated accessibility (axe, zero serious/critical); manual screen-reader pass still recommended


---

## Open questions (blocking)

From README §5: job stage names, offline conflict rules, WhatsApp provider, magic-link expiry, storage quota limits, backend stack. The 5 photo angles (front, left, rear, right, dashboard) are also a proposal to confirm.

## Conventions

The rules for structure, design, loading states and verification are in the root [CLAUDE.md](../CLAUDE.md).
