// Publishes the factory prototype (.superpowers/proto, git-ignored) to the live site's tracked files:
//   work-map.html -> work.html  (the Work page, factory scene by default; index.html is the hand-written landing)
//   app.html      -> app.html   (Experience / Principles)
//   reader.html   -> reader.html (case-study reader, opened over the homepage)
//   scripts, styles and images it needs -> site/
// site/analytics.js (Microsoft Clarity + Google Analytics) is hand-written too and is added to every published page's <head>.
// site/gate.js (sends visitors without the password back to the landing) is hand-written and NOT overwritten here.
// Re-run after every prototype round:  node scripts/publish-site.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const P = path.join(root, '.superpowers/proto');
const OUT = path.join(root, 'site');

const rewrite = (s) => s
  .replaceAll('/.superpowers/proto/work-map.html', '/work.html')
  .replaceAll('/.superpowers/proto/app.html', '/app.html')
  .replaceAll('/.superpowers/proto/reader.html', '/reader.html')
  .replaceAll('/.superpowers/proto/', '/site/')
  .replaceAll("'.superpowers/proto/", "'site/");

const must = (s, a, b) => { if (!s.includes(a)) throw new Error('publish-site: not found: ' + a.slice(0, 70)); return s.replace(a, b); };

fs.mkdirSync(path.join(OUT, 'img'), { recursive: true });
for (const f of ['header.css', 'factory-v12.js', 'factory-v12-chars.js']) fs.copyFileSync(path.join(P, f), path.join(OUT, f));
fs.writeFileSync(path.join(OUT, 'chacha-chat.js'), rewrite(fs.readFileSync(path.join(P, 'chacha-chat.js'), 'utf8')));
for (const f of ['chacha-head.png', 'studio-v12.svg', 'tl-tplink2.png', 'tl-appannie3.png', 'tl-splunk2.png', 'tl-team.png', 'tl-teappo.jpg'])
  fs.copyFileSync(path.join(P, 'img', f), path.join(OUT, 'img', f));

// Work page: the factory (v12) is the default view; the papercraft iframe is not shipped
let home = rewrite(fs.readFileSync(path.join(P, 'work-map.html'), 'utf8'));
home = home.replaceAll("url(img/", "url(/site/img/");
home = must(home, "[new URLSearchParams(location.search).get('bg')] || 'paper';", "[new URLSearchParams(location.search).get('bg')] || 'v12';");
home = home.replace(/<iframe class="studio-live"[^>]*><\/iframe>/, '<div class="studio-live" aria-hidden="true"></div>');
// the password check (site/gate.js, hand-written) runs in <head>, before anything paints
const ICON = '<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">\n<script src="/site/gate.js"></script>';
home = must(home, '<title>Work (map)</title>', `<title>Work · Chung-Han Tsai</title>\n${ICON}`);
fs.writeFileSync(path.join(root, 'work.html'), home);

let app = rewrite(fs.readFileSync(path.join(P, 'app.html'), 'utf8'));
app = must(app, '<title>Studio prototype · Chung-Han Tsai</title>', `<title>Experience & principles · Chung-Han Tsai</title>\n${ICON}`);
fs.writeFileSync(path.join(root, 'app.html'), app);
const CLARITY = '<script src="/site/analytics.js"></script>\n</head>';
for (const f of ['work.html', 'app.html']) { const p = path.join(root, f); fs.writeFileSync(p, must(fs.readFileSync(p, 'utf8'), '</head>', CLARITY)); }
fs.writeFileSync(path.join(root, 'reader.html'), must(rewrite(fs.readFileSync(path.join(P, 'reader.html'), 'utf8')), '</head>', CLARITY));

for (const f of ['work.html', 'app.html', 'reader.html', 'site/chacha-chat.js'])
  if (fs.readFileSync(path.join(root, f), 'utf8').includes('superpowers')) throw new Error('publish-site: prototype path left in ' + f);
console.log('published: work.html, app.html, reader.html, site/');
