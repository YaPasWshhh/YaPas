---
name: DB lib rebuild after schema changes
description: Must run typecheck:libs after adding tables to @workspace/db before artifact typechecks
---

After adding new tables/enums to `lib/db/src/schema/`, the compiled declarations in `@workspace/db` are stale until rebuilt.

**Rule:** Always run `pnpm run typecheck:libs` (or `tsc --build`) before running `pnpm --filter @workspace/api-server run typecheck`.

**Why:** Leaf artifacts import from `@workspace/db` using the emitted `.d.ts` files. If those are stale, TypeScript reports "Module '@workspace/db' has no exported member 'xyzTable'" even though the export exists in source.

**How to apply:** After any DB schema edit (new table, enum, column), run `pnpm run typecheck:libs` first, then re-run the artifact typecheck. This also applies when codegen runs for `@workspace/api-client-react`.
