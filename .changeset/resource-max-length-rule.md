---
"ilib-lint": minor
---

Added a configurable `resource-max-length` rule that errors when a target string exceeds a character limit. Configure a single positive integer for every resource, or an object mapping XLIFF datatype → limit so mixed resources in one XLIFF can use different caps. The highlight marks only the over-limit portion of the target. Unknown datatypes are skipped when a map is used.
