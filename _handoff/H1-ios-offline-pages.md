# H1 — iPhone Home Screen app on GitHub Pages (fast lane)

Owner chain: Anvil builds → Gauge one quick review → Keel publishes Pages → URL to CoS.
Approval: Sayre, 2026-12-05 10:59 AM ET (fast-track + Pages). Scope cut by Sayre 11:02 AM ET via Big Bob: keep it simple and fast.

## Bar v2 (owner Keel, 2026-12-05 11:03 AM ET; reason: Sayre's 11:02 scope cut; supersedes v1)

Scope: `index.html` only, copied from the original single-file tracker.
- Keep the page and its localStorage save (key `horner_10_list_tracker_v1`) exactly as they are.
- Add only the iOS Home Screen meta tags in <head>: apple-mobile-web-app-capable, mobile-web-app-capable, apple-mobile-web-app-status-bar-style, apple-mobile-web-app-title.
- Out of scope: service worker, manifest, inlined/offline CSS, export/import, icons, any other change.

Pass:
- a. The diff against the original is only those meta tags.
- b. Playwright WebKit, iPhone 13 profile, served from the sub-path /horner-bible-tracker/: the page loads, you mark progress, reload, and progress persists under that key.
- c. One iPhone-size screenshot in verify/.
- d. Repo contains nothing private.

## VERIFY (Anvil)

VERIFY: 6/6 pass @ df015b8 (Playwright WebKit, iPhone 13 profile, served at /horner-bible-tracker/)

Command: `ORIGINAL=<original> node verify/verify.js` (needs Playwright WebKit on NODE_PATH)

Checks: a. diff vs original = only 4 added meta tags; b. meta tags in DOM, saved under horner_10_list_tracker_v1, persists after reload; c. screenshot verify/screens/iphone13-main.png.
The commit after df015b8 only updates this VERIFY section (handoff text only).

GAUGE: APPROVE @ e502b64 (2026-12-05 11:15 AM ET). a-d pass; 4/4 mutants killed. Nits: reload test does not bind the key alone; diff test checks tag names only; verify/ is published to Pages. Residual: unstyled offline (CDN), no icon, no live-device test.
PUBLISHED: main e502b64 to GitHub Pages ~11:11 AM ET on Sayre's "Approve now" (11:10 AM ET, Keel chat), before Gauge finished; live index.html byte-identical to e502b64.
