---
"ilib-loctool-sectioned-text": major
---

First release of ilib-loctool-sectioned-text, a loctool plugin that splits plain text or markdown-like files on section headers into one resource per section body.

- Configurable section-header regex via mapping `sectionHeaderRegex`
- Optional mapping `datatype` or `datatypes` (key regex → datatype; first match wins; trailing `".*"` default when `datatypes` is set)
- Sample project with Android/App Store release notes and e2e coverage
