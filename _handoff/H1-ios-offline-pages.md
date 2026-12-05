# H1 — iPhone Home Screen app on GitHub Pages (fast lane)

Owner chain: Anvil builds → Gauge one quick review → Keel publishes Pages → URL to CoS.
Approval: Sayre, 2026-12-05 10:59 AM ET (fast-track + Pages). Scope cut by Sayre 11:02 AM ET via Big Bob: keep it simple and fast.

## Bar v2 (owner Keel, 2026-12-05 11:03 AM ET; reason: Sayre's 11:02 scope cut; supersedes v1)

Scope: `index.html` only, copied from /workspace/handoff/horner-tracker/index.original.html.
- Keep the page and its localStorage save (key `horner_10_list_tracker_v1`) exactly as they are.
- Add only the iOS Home Screen meta tags in <head>: apple-mobile-web-app-capable, mobile-web-app-capable, apple-mobile-web-app-status-bar-style, apple-mobile-web-app-title.
- Out of scope: service worker, manifest, inlined/offline CSS, export/import, icons, any other change.

Pass:
- a. The diff against the original is only those meta tags.
- b. Playwright WebKit, iPhone 13 profile, served from the sub-path /horner-bible-tracker/: the page loads, you mark progress, reload, and progress persists under that key.
- c. One iPhone-size screenshot in verify/.
- d. Repo contains nothing private.

## VERIFY (Anvil)

VERIFY: 6/6 pass @ 6ff9714 (Playwright WebKit, iPhone 13 profile, served at /horner-bible-tracker/)

Command: `ORIGINAL=<path to index.original.html> NODE_PATH=<playwright node_modules> node verify/verify.js`

Checks: a. diff vs original = only 4 added meta tags; b. meta tags in DOM, saved under horner_10_list_tracker_v1, persists after reload; c. screenshot verify/screens/iphone13-main.png.
This commit only appends this section; no code changed since 6ff9714.
