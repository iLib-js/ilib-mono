# resource-max-length

Ensure that target (translated) strings do not exceed a configured character length limit.

This is useful for platforms with hard length constraints, such as Android release notes (500 characters) or app store listing fields. English source can stay under the limit while translations expand past it; this rule catches those over-length translations before they ship.

## Configuration

The rule accepts either a single positive integer limit for every resource in the ruleset, or an object that maps **XLIFF datatype → limit**. Enable it in your `ilib-lint-config.json` (or equivalent) ruleset.

### Scalar limit

```json
{
  "rulesets": {
    "my-rules": {
      "resource-max-length": 500
    }
  }
}
```

A digit-only string is also accepted:

```json
{
  "rulesets": {
    "my-rules": {
      "resource-max-length": "500"
    }
  }
}
```

Every resource in the ruleset is checked against that one limit.

### Datatype → limit map

When one XLIFF mixes resources from several file kinds (for example Android What’s New plus app store listing fields), path/filetype rulesets cannot assign different limits. Stamp a datatype on each resource during extraction, then map those datatypes to limits:

```json
{
  "rulesets": {
    "android-relnotes": {
      "resource-max-length": {
        "x-android-whatsnew": 500,
        "x-android-appstore-name": 30,
        "x-android-appstore-short": 80,
        "x-android-appstore-full": 4000
      }
    }
  },
  "filetypes": {
    "android-relnotes-xliff": {
      "parsers": ["xliff"],
      "ruleset": ["generic", "android-relnotes"],
      "transformers": ["errorfilter"],
      "serializer": "xliff"
    }
  },
  "paths": {
    "**/AndroidRelNotes*.xliff": "android-relnotes-xliff"
  }
}
```

For each resource the rule reads `resource.getDataType()`:

- If that datatype is a key in the map, the mapped limit is enforced.
- If the datatype is missing or not listed, the rule skips that resource (no default limit).

Digit-only strings are accepted as map values as well (for example `"30"`).

The parameter value is the maximum allowed length of the **target** string (using JavaScript string length / UTF-16 code units, matching typical Android `String.length()` limits).

### Disabled / missing config

If the rule is registered but not given a limit, it does nothing. Omit the rule from your ruleset to leave it disabled.

### Invalid config

The parameter must be a positive integer, a digit-only string of a positive integer (for example `500` or `"500"`), or a plain object whose values are those same kinds of limits. Values such as `true`, `0`, negative numbers, floats, non-numeric strings, arrays, or map entries with invalid limits are rejected when the rule is constructed, with an error describing the invalid configuration.

## Behavior

| Target length vs limit | Result |
| ---------------------- | ------ |
| Under the limit        | Pass   |
| Exactly at the limit   | Pass   |
| Over the limit         | Error  |
| Datatype not in map    | Skip   |

When the target is too long, the rule reports an **error** whose description includes the actual length and the configured limit. The highlight marks only the portion of the target that exceeds the limit:

**Target:** `this is the target string.`  
**Limit:** `11`  
**Highlight:** `this is the<e0> target string.</e0>`

(Console formatters typically render the `<e0>...</e0>` span as a highlighted region, e.g. visually similar to `this is the >>target string.<<`.)

## Auto-fix

This rule does not provide auto-fix functionality; shortening a translation requires linguistic judgment.
