# SecondNest Website

Customer magic-link portal (`/j/[token]`) and public landing page. Next.js 16 (App Router), Tailwind v4.

```bash
npm install
npm run dev        # http://localhost:3000
```

Plan and conventions: [docs/PLAN.md](../docs/PLAN.md). Next.js 16 has breaking changes: read [AGENTS.md](AGENTS.md) first.

## Testing

```bash
npm run test       # Vitest: domain helpers, mock store, Razorpay webhook signature
npm run test:e2e   # Playwright (Chromium, 390 px): portal flows, 404s, manifest, axe a11y
```

- First run: `npx playwright install chromium`.
- `test:e2e` builds the app and serves it with `next start -p 3100` and `USE_MOCKS=true`, so it does not clash with `npm run dev` on port 3000. The mock store resets with each server start; specs that change data each use their own demo token and run serially.
- The a11y spec fails on any serious or critical axe violation in light or dark mode. Fix the app, do not disable rules.
