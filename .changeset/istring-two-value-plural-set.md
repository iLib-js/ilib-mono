---
"ilib-istring": patch
---

Fix plural category selection for locales whose rules use value sets or lists of ranges (e.g. `gd`, `br`, `ceb`, `fil`, `gv`, `kw`) when formatting choice strings.

- A flat list of exactly two numbers `[a,b]` now always means the range `a..b`; any other list of numbers is a set of values. Previously `[11,71,91]` was misread as the range `11..71`.
- Lists whose first element is a range (e.g. `[[3,4],9]`) are now matched as range lists instead of being misread as an operand/range pair.
- The plurals data generator now writes two-value sets such as `n = 1,11` as `[[1,1],[11,11]]` so they cannot be read as a range, and the plural data for `da`, `ff`, `fr`, `gd`, `hy`, `kab`, `lag` and `si` was regenerated. Only `gd` changes behavior; the others change format only.
