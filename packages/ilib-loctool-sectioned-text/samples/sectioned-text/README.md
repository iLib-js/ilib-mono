# sectioned-text sample

Runnable example for [ilib-loctool-sectioned-text](../../README.md): What’s New notes and an App Store listing with **different XLIFF datatypes** per section.

## Layout

| Path | Role |
| ---- | ---- |
| [`project.json`](./project.json) | Plugin mappings, regexes, and datatypes |
| [`release-notes/en-US/Android.md`](./release-notes/en-US/Android.md) | Version sections → `x-android-whatsnew` |
| [`release-notes/en-US/appstore.md`](./release-notes/en-US/appstore.md) | App Name / Short / Full → per-key datatypes |
| [`translations/sectioned-text-fr-FR.xliff`](./translations/sectioned-text-fr-FR.xliff) | French translations used by `localize` |

## Run

From the monorepo (after building the plugin):

```bash
pnpm install
pnpm --filter ilib-loctool-sectioned-text build
cd packages/ilib-loctool-sectioned-text/samples/sectioned-text
pnpm run:sample
```

That writes `release-notes/fr-FR/*.md` and `sectioned-text-extracted.xliff`. E2E coverage lives in `../../test-e2e/samples.e2e.test.ts`.
