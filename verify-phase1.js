// Verify Phase 1 on the local build (read-only).
const fs = require('fs');
const path = require('path');

const arts = JSON.parse(fs.readFileSync('data/articles.json', 'utf8'));
const sm = fs.readFileSync('public/sitemap.xml', 'utf8');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const ns = fs.readFileSync('public/news-sitemap.xml', 'utf8');
const nsl = [...ns.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);

console.log('sitemap urls:', locs.length, '| news sitemap:', nsl.length);

// which article URLs are in the sitemap, and are they all manual?
const artLocs = locs.filter(u => u.includes('/articles/'));
const bySlug = new Map(arts.map(a => [a.slug, a]));
let nonManual = 0;
for (const u of artLocs) {
  const slug = u.split('/articles/')[1].replace('.html', '');
  const a = bySlug.get(slug);
  if (!a || !a.manual) nonManual++;
}
console.log('article urls in sitemap:', artLocs.length, '| non-original among them:', nonManual);

// robots meta on samples
const sample = (cls, n) => {
  const list = arts.filter(a => cls === 'A' ? a.manual : !a.manual).slice(0, n);
  let noindex = 0;
  for (const a of list) {
    const f = path.join('public/articles', a.slug + '.html');
    if (!fs.existsSync(f)) { console.log('MISSING', a.slug); continue; }
    const c = fs.readFileSync(f, 'utf8');
    if (/name="robots" content="noindex/.test(c)) noindex++;
  }
  console.log(`${cls} sample ${list.length}: noindex ${noindex}`);
};
sample('A', 8);
sample('B', 8);

// every B/C page must still exist (200)
let missing = 0;
for (const a of arts) if (!fs.existsSync(path.join('public/articles', a.slug + '.html'))) missing++;
console.log('article pages missing from build:', missing);

// RSS: compare to live
const cp = require('child_process');
const live = cp.execSync('curl.exe -s https://mindnewsng.com/rss.xml', { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
const local = fs.readFileSync('public/rss.xml', 'utf8');
console.log('rss live bytes:', live.length, 'local bytes:', local.length, 'identical:', live === local);
const items = s => (s.match(/<item>/g) || []).length;
console.log('rss items live:', items(live), 'local:', items(local));
