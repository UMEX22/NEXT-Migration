# NEXT laptop store

Independent Arabic-first laptop storefront and administration for the new NEXT brand.

## Reference boundary

The requested read-only reference `/@umexgg/Elhamd-Laptop-Store` was **not accessible** in this environment (path not mounted). No routes, database, source files, credentials, assets, or business records were imported from it. The uploaded NEXT brief is the sole feature-structure source; coupons and staff management were omitted because their presence in the reference could not be verified. See `docs/reference-and-brand.md`.

## Run & operate

- `pnpm run typecheck` — type-check the workspace
- `pnpm --filter @workspace/api-server run build` — build NEXT API
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks after OpenAPI edits
- `pnpm --filter @workspace/db run push` — apply schema to this project's development database
- Use the existing managed API and web workflows for previews.

## Architecture

- `artifacts/next-laptops/` — RTL storefront/admin UI and supplied NEXT brand assets
- `artifacts/api-server/src/routes/next-store.ts` — NEXT API, server pricing/stock checks and admin authorization
- `artifacts/api-server/src/lib/nextImages.ts` — NEXT product-image storage
- `lib/api-spec/openapi.yaml` — API contract
- `lib/db/src/schema/next-store.ts` — NEXT tables; no old-business data
- Storefront browsing, cart, and checkout are public. Admin sign-in uses server-configured `NEXT_ADMIN_USERNAME` and the `NEXT_ADMIN_PASSWORD` secret; protected admin APIs issue a short-lived HTTP-only session cookie.
- Checkout places an order without processing an online payment; business details remain unset until supplied. Demo products are fictional and clearly labeled.

## Product

Store: catalog search/filter, product options, cart, checkout, confirmation, FAQ/about/contact. Admin: product CRUD, options/combinations, order status, customer history, settings, dashboard, protected image upload.

## Gotchas

- Product prices are integer demo amounts. The merchant must confirm currency, payment/delivery policy and real inventory before launch.
- Do not restore customer sign-in or public registration. Do not put admin credentials in frontend code, API responses, logs, or browser storage. Admin sessions are held in server memory and are cleared on logout or server restart.
- Images use NEXT's own App Storage bucket; no previous project's storage is referenced.