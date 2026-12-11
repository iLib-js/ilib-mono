# ilib-loctool-sectioned-text

[Loctool](../loctool/README.md) plugin that splits plain text (or markdown-like) files on **section headers** and emits **one resource per section body**.

Headers are delimiters only — they are not translated. The section body (including newlines and any simple markup) is the localizable string. That makes per-resource max-length linting meaningful for formats such as app-store release notes, where each version section ships as a single string.

## Configuration

In `project.json`:

```json
{
    "plugins": ["ilib-loctool-sectioned-text"],
    "settings": {
        "sectionedText": {
            "sectionHeaderRegex": "^# .+\\s*$",
            "mappings": {
                "release-notes/en-US/Android.md": {
                    "template": "release-notes/[locale]/[filename]",
                    "sectionHeaderRegex": "^# Android .+\\s*$",
                    "datatype": "x-android-whatsnew"
                },
                "release-notes/en-US/appstore.md": {
                    "template": "release-notes/[locale]/[filename]",
                    "datatypes": {
                        "^# App Name\\b": "x-android-appstore-name",
                        "^# Short Description\\b": "x-android-appstore-short",
                        "^# Full Description\\b": "x-android-appstore-full",
                        ".*": "x-android-appstore"
                    }
                }
            }
        }
    }
}
```

| Setting | Where | Meaning |
| ------- | ----- | ------- |
| `sectionHeaderRegex` | plugin or mapping | Regex that finds section headers. Mapping wins over plugin; plugin default is markdown ATX (`# …`). |
| `mappings` | plugin | Micromatch path → mapping object (required `template`). |
| `template` | mapping | Localized output path template. |
| `datatype` | mapping | Optional shorthand: same datatype for every section when you do not need `datatypes`. |
| `datatypes` | mapping | Map of **section-key regex → datatype**. Entries are tried **in the order they appear in the config**; first match wins. Put a catch-all last for the default, e.g. `".*": "x-android-appstore"`. If nothing matches, mapping `datatype` is used, then the plugin default `x-sectioned-text`. |

Length limits are **not** configured here. Stamp datatypes onto resources, then configure `resource-max-length` in the linter by datatype (one extracted XLIFF contains all resources).

## Implementation status

This package is introduced in stacked PRs: scaffolding and docs first, then `SectionedTextFileType`, then `SectionedTextFile`, then the sample and e2e tests.

## Development

```bash
pnpm --filter ilib-loctool-sectioned-text build
pnpm --filter ilib-loctool-sectioned-text test
```

## License

Copyright © 2026, Box, Inc.

Licensed under the Apache License, Version 2.0.
