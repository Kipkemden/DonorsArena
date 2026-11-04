# Architecture Decisions

This file documents non-obvious architectural decisions for contributors and future maintainers.

## Routing

- Route files that own a directory (`admin.tsx`, `dashboard.tsx`) are **pure layouts** rendering `<Outlet />`. Their overview pages live in `admin/index.tsx` and `dashboard/index.tsx`. Without this, child routes under the same path render nothing and the parent overview bleeds into child URLs.
- TanStack `Link` uses `to + params` for dynamic routes and `search` props for query strings — never template-string hrefs. This keeps navigation type-checked.

## Database

- Application tables reference `public.profiles`, **never** `auth.users`. Only `profiles` and `user_roles` may reference `auth.users`. This supports fictional demo organisers and avoids auth-schema coupling.
- A `SECURITY DEFINER` trigger `on_auth_user_created` creates each profile from signup metadata. The app's `signUp` passes `account_type` etc. via `options.data` and must **not** insert the profile itself (duplicate-key conflict).
- When hand-inserting rows into `auth.users` (e.g. seeding demo accounts), set `instance_id = '00000000-0000-0000-0000-000000000000'` and empty-string token columns, otherwise Supabase Auth returns `invalid_credentials`. GoTrue filters lookups by instance id.

## Styling

- `cn` (clsx + tailwind-merge) is exported from `src/lib/utils.ts` and used by the shadcn/ui components. Use `classnames` as the design-system helper for app-level code.

## Payments

- All Paywave Express API calls are made exclusively from **Supabase Edge Functions**. The `PAYWAVE_API_KEY` is never exposed to the browser.
- The KES 500 activation fee is credited as a donation to the **Donors Arena Community Fund** campaign (id `00000000-0000-0000-0000-000000000099`). It is not retained as platform revenue.
- Donation totals are only updated via server-side webhook or the `check-payment-status` Edge Function — never from browser-reported payment status.

## Financial calculations

- Available balance = `SUM(completed donations)` − `SUM(refunded donation amounts)` − `SUM(completed withdrawal gross_amounts)`. Never trust frontend-computed balances.
- The 10% withdrawal fee is applied at withdrawal time to the requested amount. Historical withdrawals retain their original fee rate regardless of subsequent settings changes.
