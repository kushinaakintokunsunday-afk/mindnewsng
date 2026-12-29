// Verify Phase 1 + Full AdSense/indexing fix on the local build (read-only).
const fs = require('fs');
const path = require('path');

let failures = 0;
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}: ${label}${detail ? ' -> ' + detail : ''}`);
  if (!ok) failures++;
};

const arts = JSON.parse(fs.readFileSync('data/articles.json', 'utf8'));
const sm = fs.readFileSync('public/sitemap.xml', 'utf8');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const ns = fs.readFileSync('public/news-sitemap.xml', 'utf8');
const nsl = [...ns.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);

console.log('sitemap urls:', locs.length, '| news sitemap:', nsl.length);
check(new Set(locs).size === locs.length, 'sitemap <loc> entries are all unique', `${locs.length} total / ${new Set(locs).size} unique`);

// Sitemap lastmod sanity: real ISO dates only, never fabricated future dates, never every URL stamped today
const today = new Date().toISOString().slice(0, 10);
const lastmods = [...sm.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(m => m[1]);
const badLastmod = lastmods.filter(d => !/^\d{4}-\d{2}-\d{2}$/.test(d) || isNaN(new Date(d).getTime()) || d > today);
check(badLastmod.length === 0, 'all sitemap lastmod values are valid non-future ISO dates', `count=${lastmods.length}, bad=${badLastmod.length}`);
const allStampedToday = lastmods.length > 0 && lastmods.every(d => d === today);
check(!allStampedToday, 'sitemap does not stamp today on every URL');

// Sitemap URLs -> local file existence, robots indexable, self-canonical
const localPathForUrl = u => {
  const p = u.replace(/^https?:\/\/[^/]+/, '');
  if (p === '/' || p.endsWith('/')) return path.join('public', p, 'index.html');
  return path.join('public', p);
};
let sitemapMissing = 0, sitemapNoindex = 0, sitemapBadCanon = 0;
for (const u of locs) {
  const f = localPathForUrl(u);
  if (!fs.existsSync(f)) { sitemapMissing++; console.log('  SITEMAP MISSING LOCAL FILE:', u, '->', f); continue; }
  const c = fs.readFileSync(f, 'utf8');
  const rm = c.match(/<meta name="robots" content="([^"]+)"/i);
  if (rm && /noindex/i.test(rm[1])) { sitemapNoindex++; console.log('  SITEMAP URL IS NOINDEX:', u); }
  const cm = c.match(/<link rel="canonical" href="([^"]+)"/i);
  if (!cm || cm[1] !== u) { sitemapBadCanon++; console.log('  SITEMAP CANONICAL MISMATCH:', u, 'vs', cm && cm[1]); }
}
check(sitemapMissing === 0, 'every sitemap URL maps to an existing local file (0 sitemap 404s)', `missing=${sitemapMissing}`);
check(sitemapNoindex === 0, 'no sitemap URL has noindex robots meta', `noindex=${sitemapNoindex}`);
check(sitemapBadCanon === 0, 'every sitemap URL has matching self-canonical', `mismatched=${sitemapBadCanon}`);

// Required UK guide, checklist and trust pages present in sitemap
for (const req of [
  'https://mindnewsng.com/articles/uk-seasonal-worker-visa-2027-requirements.html',
  'https://mindnewsng.com/uk-visa-checklist/',
  'https://mindnewsng.com/how-we-report.html',
  'https://mindnewsng.com/corrections.html',
  'https://mindnewsng.com/affiliate-disclosure.html',
]) {
  check(locs.includes(req), `sitemap includes ${req}`);
}

// which article URLs are in the sitemap, and are they all original (manual) or known static-articles?
const staticSet = new Set(fs.existsSync('static-articles') ? fs.readdirSync('static-articles').filter(f => f.endsWith('.html')) : []);
const artLocs = locs.filter(u => u.includes('/articles/'));
const bySlug = new Map(arts.map(a => [a.slug, a]));
let nonManual = 0;
for (const u of artLocs) {
  const file = u.split('/articles/')[1];
  const slug = file.replace('.html', '');
  const a = bySlug.get(slug);
  if (staticSet.has(file)) continue;
  if (!a || !a.manual) { nonManual++; console.log('  NON-ORIGINAL IN SITEMAP:', u); }
}
check(nonManual === 0, 'all /articles/ sitemap entries are original (manual) or static-articles', `count=${artLocs.length}, non-original=${nonManual}`);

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
  if (cls === 'A') check(noindex === 0, 'sample A (manual) pages are index,follow (0 noindex)');
  else check(noindex === list.length, 'sample B (non-manual) pages are noindex,follow', `noindex=${noindex}/${list.length}`);
};
sample('A', 8);
sample('B', 8);

// every B/C page must still exist (200)
let missing = 0;
for (const a of arts) if (!fs.existsSync(path.join('public/articles', a.slug + '.html'))) missing++;
check(missing === 0, 'article pages missing from build (URL safety at build level)', `missing=${missing}/${arts.length}`);

// ads.txt: real publisher record, never placeholder
const adsTxt = fs.readFileSync('public/ads.txt', 'utf8');
check(adsTxt.trim() === 'google.com, pub-7585642142236720, DIRECT, f08c47fec0942fa0' && !/pub-0000|^\s*#/m.test(adsTxt), 'ads.txt has exact real Google publisher record and no placeholders', JSON.stringify(adsTxt.trim()));

// AdSense script + GA4 + no logo og:image on homepage and sample pages
const ADS_SRC = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7585642142236720';
const isLogoUrl = u => {
  try {
    const p = new URL(u).pathname;
    return /\.svg$/i.test(p) || /logo|brandmark|brand-mark/i.test(p);
  } catch (e) { return false; }
};
const checkPageTags = (label, html, expectAds) => {
  if (expectAds) check(html.includes(ADS_SRC), `${label} includes real AdSense script`);
  check(html.includes('G-Z66NKBHZFN'), `${label} includes GA4 G-Z66NKBHZFN`);
  const og = (html.match(/<meta property="og:image" content="([^"]+)"/i) || [])[1] || '';
  check(!isLogoUrl(og), `${label} og:image is not a logo/svg`, og.slice(0, 90));
};
checkPageTags('homepage', fs.readFileSync('public/index.html', 'utf8'), true);
for (const a of arts.filter(a => a.manual).slice(0, 10)) {
  checkPageTags(`manual ${a.slug}`, fs.readFileSync(path.join('public/articles', a.slug + '.html'), 'utf8'), true);
}

// Verify 12 known logo-image URLs no longer appear as og:image or data:image anywhere on their pages
const logoArts = arts.filter(a => a.image && isLogoUrl(a.image));
check(logoArts.length === 0, 'data/articles.json has zero logo/svg image URLs remaining', `remaining=${logoArts.length}`);

// Verify homepage/category pages link to indexable originals (including previously unknown-to-Google guides)
const homeHtml = fs.readFileSync('public/index.html', 'utf8');
check(homeHtml.includes('/articles/uk-seasonal-worker-visa-2027-requirements.html') && homeHtml.includes('/uk-visa-checklist/'), 'homepage links to UK visa guide and checklist');
check(homeHtml.includes('/articles/2027-elections-nigeria-voter-guide.html'), 'homepage links to 2027 voter guide original');
check(!/<a href="(?:\.\.\/)?index\.html"/.test(homeHtml), 'homepage has no internal links pointing to index.html');
const guidesCatHtml = fs.readFileSync('public/pages/guides.html', 'utf8');
check(guidesCatHtml.includes('guides-explainer-block') && guidesCatHtml.includes('/articles/uk-seasonal-worker-visa-2027-requirements.html'), 'Guides category page surfaces indexable originals + UK guide');

// RSS: compare to live (informational only; bot may have published newer items since branch point)
try {
  const cp = require('child_process');
  const live = cp.execSync('curl.exe -s https://mindnewsng.com/rss.xml', { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, timeout: 30000 });
  const local = fs.readFileSync('public/rss.xml', 'utf8');
  console.log('INFO rss live bytes:', live.length, 'local bytes:', local.length, 'identical:', live === local);
  const items = s => (s.match(/<item>/g) || []).length;
  console.log('INFO rss items live:', items(live), 'local:', items(local));
} catch (e) { console.log('INFO rss live fetch skipped:', e.message); }

console.log(`\nSUMMARY: ${failures === 0 ? 'ALL CHECKS PASSED' : failures + ' CHECK(S) FAILED'} (failures=${failures})`);
