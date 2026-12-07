# SecondNest Dashboard

Garage owner, staff and Super Admin app. React 19, Vite, Tailwind v4, installable PWA.

```bash
npm install
npm run dev        # http://localhost:5173
```

`.env.local` has `VITE_USE_MOCKS=true`, so it runs without a backend. Demo logins are shown on the login page.

Plan and conventions: [docs/PLAN.md](../docs/PLAN.md).

## Roles

`src/lib/domain/permissions.ts` holds the role matrix (`can(role, action)`, `useCan()` in `src/hooks/use-can.ts`). Staff run jobs, check-in, customers, estimates, requests and billing at the counter; Settings, service prices and cash payments stay with the owner. The mock API answers 403 for the same actions (`requires` on a mock route).

Demo logins (password `demo1234`): `admin@secondnest.dev`, `owner@speedline.dev`, `staff@speedline.dev`.

## Testing

```bash
npm run test       # Vitest unit tests (src/**/*.test.ts): money, GST, reg numbers, estimates, invoices, format, permissions
npm run test:e2e   # Playwright (e2e/): check-in, estimate, staff access, axe accessibility scan
```

- E2E starts its own Vite server on port 5180 with mocks on, so it runs next to `npm run dev`. First run: `npx playwright install chromium`.
- The accessibility spec fails on any serious or critical axe (WCAG 2.1 AA) violation. Fix the app, do not disable rules.
- `e2e/` has its own `tsconfig.json`, referenced from the root one, so `tsc -b` type-checks it.
