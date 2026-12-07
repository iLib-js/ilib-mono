---
"ilib-istring": patch
---

Fix plural category selection in `formatChoice`. The rule evaluation now matches iLib (iLib-js/iLib#516 and #517), and integers now get the same category as `Intl.PluralRules` in every locale. Before, `br`, `ceb`, `fil`, `gd`, `gv` and `kw` were wrong.

- A flat list of exactly two numbers `[a,b]` always means the range `a..b`; any other list of numbers is a set of values. Previously `[11,71,91]` was misread as the range `11..71`.
- Lists whose first element is a range (e.g. `[[3,4],9]`) are matched as range lists instead of being misread as an operand/range pair.
- `!=` is evaluated as the negation of `=`, so it handles every range list shape (nested ranges, mixed lists and sets), not only a flat `[a,b]` pair.
- Ranges match integers only, as CLDR specifies (e.g. 0.5 is no longer "one" in `ak`, 3.5 no longer "few" in `ar`); only `within` is continuous.
- A range is tested against the named operand (e.g. French `i = 0,1`), so 0.5 and 1.5 are "one" in `fr`.
- Plural operands use the absolute value of the number (-1 is "one" in `en`), `c`/`e` are 0 for plain numbers (1500000 is no longer "many" in `fr`/`es`/`it`/`pt`/`ca`), and numbers in exponential notation (e.g. 1e-7, 1e21) get correct operands. Numeric choice limits such as `<0#` still compare the signed number.
- The plurals data generator writes two-value sets such as `n = 1,11` as `[[1,1],[11,11]]` so they cannot be read as a range. The data for `da`, `ff`, `fr`, `gd`, `hy`, `kab`, `lag` and `si` was regenerated. Only `gd` changes behavior; the others change format only.

If you maintain custom plurals.json data, write two-value sets as `[[a,a],[b,b]]`; a flat `[a,b]` is always read as the range `a..b`. Rebuild assembled locale data to pick up the regenerated files.

Also fix `format` and `formatChoice` bugs that were already fixed in iLib:

- `format` no longer treats a parameter name as a regular expression, so `{a.b}` no longer replaces `{aXb}`.
- `format` no longer interprets `$&`, `$$` and similar patterns in a replacement value.
- `formatChoice` no longer throws a TypeError when the text of a choice contains `#` (e.g. `1#Rated #1|#other`).
