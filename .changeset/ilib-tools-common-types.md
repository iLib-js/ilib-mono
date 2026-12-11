---
"ilib-tools-common": minor
"ilib-po": patch
---

Export TypeScript declarations for the public API so TypeScript consumers can import types from the package instead of maintaining local ambient stubs.

ilib-po: adjust array-resource parsing locals so they typecheck against the new declarations (no intended behavior change).
