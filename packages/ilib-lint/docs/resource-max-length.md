# resource-max-length

Ensure that target (translated) strings do not exceed a configured character length limit.

This is useful for platforms with hard length constraints, such as Android release notes (500 characters). English source can stay under the limit while translations expand past it; this rule catches those over-length translations before they ship.

## Configuration

This rule requires a positive integer character limit. Enable it in your `ilib-lint-config.json` (or equivalent) ruleset:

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

The parameter value is the maximum allowed length of the **target** string (using JavaScript string length / UTF-16 code units, matching typical Android `String.length()` limits).

### Disabled / missing config

If the rule is registered but not given a numeric limit, it does nothing. Omit the rule from your ruleset to leave it disabled.

### Invalid config

The parameter must be a positive integer, or a digit-only string of a positive integer (for example `500` or `"500"`). Values such as `true`, `0`, negative numbers, floats, non-numeric strings, objects, or arrays are rejected when the rule is constructed, with an error describing the invalid configuration.

## Behavior

| Target length vs limit | Result |
| ---------------------- | ------ |
| Under the limit        | Pass   |
| Exactly at the limit   | Pass   |
| Over the limit         | Error  |

When the target is too long, the rule reports an **error** whose description includes the actual length and the configured limit. The highlight marks only the portion of the target that exceeds the limit:

**Target:** `this is the target string.`  
**Limit:** `11`  
**Highlight:** `this is the<e0> target string.</e0>`

(Console formatters typically render the `<e0>...</e0>` span as a highlighted region, e.g. visually similar to `this is the >>target string.<<`.)

## Auto-fix

This rule does not provide auto-fix functionality; shortening a translation requires linguistic judgment.
