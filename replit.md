# Yapas Gaming Hub

Plateforme gaming francophone premium avec actualités, hardware, outils (simulateur FPS, calculateurs), guides d'optimisation, communauté, et abonnements Premium/VIP.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/yapas-gaming-hub run dev` — run the frontend (port 18335)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run typecheck:libs` — rebuild lib declarations after schema changes (run before artifact typecheck)
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind v4, Framer Motion, TanStack Query, Wouter, shadcn/ui
- API: Express 5, Clerk auth middleware
- DB: PostgreSQL + Drizzle ORM
- Auth: Clerk (Google OAuth via managed instance)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Payments: Stripe (requires STRIPE_SECRET_KEY, STRIPE_PREMIUM_PRICE_ID, STRIPE_VIP_PRICE_ID)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth for API)
- `lib/db/src/schema/` — Drizzle ORM schema (articles, hardware, games, comments, users, configurations, benchmarks)
- `lib/api-client-react/` — Generated TanStack Query hooks from OpenAPI
- `artifacts/api-server/src/routes/` — Express route handlers (articles, hardware, tools, games, users, subscriptions, configurations, benchmarks, stats)
- `artifacts/yapas-gaming-hub/src/pages/` — All frontend pages
- `artifacts/yapas-gaming-hub/src/components/` — UI components (shadcn/ui, layout, auth)

## Architecture decisions

- Contract-first API: OpenAPI spec → codegen → typed hooks + Zod schemas
- Clerk proxy via `/api/__clerk` so auth works on custom domains in production
- `queryClient` singleton in `src/lib/queryClient.ts` (shared by App.tsx and pages that need manual invalidation)
- `pnpm run typecheck:libs` must be run after DB schema changes to rebuild `@workspace/db` declarations before artifact typecheck
- All route `return res.status(x).json(...)` patterns replaced with `res.status(x).json(...); return;` for TypeScript strict compliance

## Product

- **Actualités** — articles multi-catégories avec images, tags, priorités (Urgent, Important, Standard)
- **Hardware** — base de données GPU/CPU/RAM/SSD avec comparateur côte-à-côte
- **Outils** — Simulateur FPS, Calculateur de goulot d'étranglement, Calculateur d'alimentation
- **Jeux** — guides d'optimisation par jeu (paramètres compétitifs/qualité, tweaks Windows, réseau)
- **Benchmarks** — tableau de performances par hardware et résolution
- **Configurations PC** — builds recommandés par budget (Entry/Mid/High/Extreme)
- **Communauté** — commentaires, likes, classement par réputation
- **Premium/VIP** — abonnements Stripe (4,99€/mois et 9,99€/mois)
- **Admin** — dashboard avec stats plateforme et gestion des articles

## Stripe setup (for production)

Add these env secrets to enable payments:
- `STRIPE_SECRET_KEY` — clé secrète Stripe
- `STRIPE_PREMIUM_PRICE_ID` — price ID du plan Premium
- `STRIPE_VIP_PRICE_ID` — price ID du plan VIP
- `STRIPE_WEBHOOK_SECRET` — secret du webhook Stripe

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any DB schema change: run `pnpm run typecheck:libs` before `pnpm --filter @workspace/api-server run typecheck`
- The comments router uses `mergeParams: true` and must have `async (req: any, res)` to access parent route params
- Clerk dev key warning in browser console is normal/expected
- `pnpm add stripe` to `@workspace/api-server` may need retry (network timeout in sandbox)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See the `clerk-auth` skill for Clerk proxy setup and auth patterns
