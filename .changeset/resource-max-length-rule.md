---
"ilib-lint": minor
---

Added a configurable `resource-max-length` rule that errors when a target string exceeds a positive integer character limit. The highlight marks only the over-limit portion of the target. Enable it from a ruleset with e.g. `"resource-max-length": 500` or `"resource-max-length": "500"`.
