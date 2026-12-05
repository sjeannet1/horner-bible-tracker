// H1 bar v2 verify. Run: NODE_PATH=<dir with playwright> node verify/verify.js
const { webkit, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const ORIG = process.env.ORIGINAL; if (!ORIG) { console.error('Set ORIGINAL=<path to original index.html>'); process.exit(2); }
const KEY = 'horner_10_list_tracker_v1', BASE = '/horner-bible-tracker/';
const res = [];
const check = (name, ok, info = '') => { res.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${info}`); };

// a. diff vs original is only the 4 meta tags (original has "  N|" line-number prefixes from export; strip them)
function testDiff() {
  const strip = (s) => s.split('\n').map((l) => l.replace(/^ *\d+\|/, '')).join('\n');
  const o = strip(fs.readFileSync(ORIG, 'utf8')).split('\n');
  const n = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').split('\n');
  const tmpO = '/tmp/h1-orig.html'; fs.writeFileSync(tmpO, o.join('\n'));
  const d = cp.spawnSync('diff', [tmpO, path.join(ROOT, 'index.html')], { encoding: 'utf8' }).stdout;
  const added = d.split('\n').filter((l) => l.startsWith('> '));
  const removed = d.split('\n').filter((l) => l.startsWith('< '));
  const names = ['apple-mobile-web-app-capable', 'mobile-web-app-capable', 'apple-mobile-web-app-status-bar-style', 'apple-mobile-web-app-title'];
  const ok = removed.length === 0 && added.length === 4 && names.every((nm) => added.filter((l) => l.includes(`name="${nm}"`)).length === 1)
    && added.every((l) => /^> \s*<meta name="[a-z-]+" content="[^"]*" \/>$/.test(l));
  check('a.diff-only-4-meta-tags', ok, `added=${added.length} removed=${removed.length}`);
}

(async () => {
  if (!fs.existsSync(path.join(ROOT, 'index.html'))) { check('index.html exists', false); return finish(); }
  testDiff();
  const srv = http.createServer((req, rs) => {
    if (!req.url.startsWith(BASE)) { rs.writeHead(404); return rs.end('nf'); }
    let p = req.url.slice(BASE.length).split('?')[0] || 'index.html';
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rs.writeHead(404); return rs.end('nf'); }
    rs.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); rs.end(fs.readFileSync(f));
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${srv.address().port}${BASE}`;
  const b = await webkit.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForSelector('#assignments-container button[data-action="toggle-check"]');
  const cards = await page.locator('#assignments-container button[data-action="toggle-check"]').count();
  check('b.page-loads', cards === 10 && (await page.title()).includes('Horner') && errs.length === 0, `cards=${cards} pageerrors=${errs.length}`);
  const metas = await page.evaluate(() => [...document.querySelectorAll('meta[name^="apple-mobile"],meta[name="mobile-web-app-capable"]')].map((m) => m.name));
  check('b.meta-tags-in-dom', metas.length === 4, metas.join(','));
  await page.locator('button[data-action="toggle-check"]').nth(0).tap();
  await page.locator('button[data-action="toggle-check"]').nth(3).tap();
  const before = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  check('b.saved-under-key', !!before && before.checked[0] && before.checked[3] && before.checked.filter(Boolean).length === 2);
  await page.reload({ waitUntil: 'load' });
  await page.waitForSelector('#assignments-container button[data-action="toggle-check"]');
  const after = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  const count = await page.locator('#stat-checked-count').innerText();
  const pressed = await page.locator('button[data-action="toggle-check"][aria-pressed="true"]').count();
  check('b.persists-after-reload', JSON.stringify(after) === JSON.stringify(before) && count === '2' && pressed === 2, `checked=${count} pressed=${pressed}`);
  fs.mkdirSync(path.join(__dirname, 'screens'), { recursive: true });
  await page.screenshot({ path: path.join(__dirname, 'screens/iphone13-main.png') });
  check('c.screenshot-saved', fs.statSync(path.join(__dirname, 'screens/iphone13-main.png')).size > 5000);
  await b.close(); srv.close(); finish();
})().catch((e) => { console.error(e); check('harness', false, String(e)); finish(); });

function finish() {
  const sha = cp.spawnSync('git', ['-C', ROOT, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).stdout.trim();
  const dirty = cp.spawnSync('git', ['-C', ROOT, 'status', '--porcelain', '--', 'index.html'], { encoding: 'utf8' }).stdout.trim() ? '+uncommitted index.html' : '';
  console.log(`VERIFY: ${res.filter(Boolean).length}/${res.length} pass @ ${sha}${dirty} (WebKit, iPhone 13, /horner-bible-tracker/)`);
  process.exitCode = res.every(Boolean) && res.length >= 6 ? 0 : 1;
  setTimeout(() => process.exit(process.exitCode), 100);
}
