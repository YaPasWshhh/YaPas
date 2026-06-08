---
name: Express return pattern for TypeScript strict mode
description: Correct pattern to early-return from async Express handlers without TypeScript "not all code paths return a value"
---

TypeScript strict mode flags `return res.status(x).json(...)` in async handlers as "Not all code paths return a value" (TS7030) because `res.json()` returns `Response`, not `void`.

**Rule:** Replace `return res.status(x).json(data)` with `res.status(x).json(data); return;`

**Why:** The two-statement pattern makes the early-exit explicit to TypeScript without changing runtime behavior.

**How to apply:** Any time an async Express route handler has a conditional early response (404, 401, 403, 400), use the two-statement form. The final response at the end of the handler does NOT need the extra `return`.
