# H1 — iOS offline app on GitHub Pages (fast lane)

Owner chain: Anvil builds preview → Gauge one review → Keel publishes Pages → report to CoS.
Approval: Sayre, 2026-12-05 10:59 AM ET (Big Bob's chat), fast-track, hosting on GitHub Pages included.

## Goal
Sayre texts one link. On an iPhone it opens a working app that keeps progress, and survives offline after one load.

## Source
/workspace/handoff/horner-tracker/index.original.html (Horner 10-List Bible Tracker, single file, localStorage key `horner_10_list_tracker_v1`).

## Scope (repo root, all static)
- `index.html` (the app), `manifest.webmanifest`, `apple-touch-icon.png` (180x180) + `icon-192.png`, `icon-512.png`, `sw.js` (small, cache-first, versioned cache name), `verify/` (test script + screenshots), `README.md` (one paragraph: what it is, how to add to Home Screen).
- No build step needed at deploy: Pages serves the repo root of `main`.

## Must
1. No Tailwind CDN, no Google Fonts, no external URLs at all. Only the CSS the page actually uses, inlined. System font stack (-apple-system, system-ui, …). Look should match the original closely (side-by-side screenshot in verify/).
2. Export button downloads a dated JSON backup of the exact stored state. Import button reads a JSON file, validates shape, confirms before overwrite, and rejects bad files with a clear message and no data loss. iOS note: export must work in standalone mode (use Blob download; fall back to navigator.share with a File if available).
3. iOS Home Screen: `apple-mobile-web-app-capable`, `mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`, `apple-mobile-web-app-title`, `viewport-fit=cover` with safe-area padding, `theme-color`, apple-touch-icon, manifest (name, short_name, start_url "./", scope "./", display standalone, icons). Relative paths everywhere (Pages serves under /horner-bible-tracker/).
4. Service worker registered with relative scope, caches the app shell; offline reload works.
5. Keep every current feature and the storage key unchanged; existing saved progress loads as-is.
6. Nothing private in the repo (no names, emails, locations, tokens).

## Pass bar (v1, owner Keel, 2026-12-05)
Run in Playwright WebKit with the iPhone 13 device profile, served over http(s) from a local static server at a sub-path (/horner-bible-tracker/) to mimic Pages:
- a. Zero network requests to any origin other than the page origin (log all requests; assert).
- b. Mark progress, reload → progress persists; storage key is `horner_10_list_tracker_v1`.
- c. Seed localStorage with a state produced by the ORIGINAL file → new page loads it unchanged.
- d. Export → file JSON equals stored state. Clear storage → Import that file → state restored. Import of a malformed file → error shown, state untouched.
- e. Load once, go offline (context.setOffline(true)), reload → app renders and works.
- f. Manifest parses; all icon paths 200; apple meta tags present.
- g. Feature parity: list every interactive feature in the original, show each still works (checklist in verify/REPORT.md).
- h. Screenshots: iPhone-size main view (original vs new), export/import, offline reload. Saved in verify/.
- i. Secret/PII grep over the repo: 0 hits.
Deliver: tip SHA, `verify/REPORT.md` with a/i results, screenshots. Gauge reviews the tip; then Keel enables Pages.

## Appetite
Small. One tip. No frameworks.
