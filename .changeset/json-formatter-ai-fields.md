---
"ilib-lint": minor
---

Enrich the built-in `json-formatter` `results[]` objects with `description`, `highlight`, `source`, `id`, `lineNumber`, and rule documentation `link` when present, so orchestrators and AI remediation can consume machine-readable findings without scraping ANSI output. Existing JSON keys and stats shape are unchanged. `formatOutput` results are written to stdout when `-o` is not set.
