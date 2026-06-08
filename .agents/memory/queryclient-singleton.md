---
name: QueryClient singleton pattern for Vite React apps
description: Export queryClient from a dedicated lib file so pages that need manual invalidation can import it
---

When pages need to call `queryClient.invalidateQueries()` directly (e.g., after a mutation in admin pages), they import the singleton. If `queryClient` is defined inline in `App.tsx`, those imports fail.

**Rule:** Always define `QueryClient` in `src/lib/queryClient.ts` and export it. Import it into `App.tsx` via `import { queryClient } from "@/lib/queryClient"`.

**Why:** Pages like `admin.tsx` and `article-detail.tsx` need to call `queryClient.invalidateQueries()` after mutations. Defining it in App.tsx creates a module cycle or inaccessible reference.

**How to apply:** Create `src/lib/queryClient.ts` with `export const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 60000, retry: 1 } } })`. Pass it to `<QueryClientProvider client={queryClient}>` in App.tsx.
