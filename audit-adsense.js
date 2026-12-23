// Phase 0 audit: classify articles A / B / C, export URL lists. Read-only.
const fs = require('fs');
const path = require('path');

const arts = JSON.parse(fs.readFileSync('data/articles.json', 'utf8'));
let state = { posted: {} };
try { state = JSON.parse(fs.readFileSync('data/fb_state.json', 'utf8')); } catch (e) {}

const words = a => (a.content || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean).length;
const txt = a => ((a.title || '') + ' ' + (a.content || '') + ' ' + (a.description || '')).toLowerCase();
const SYNDICATORS = ['vanguard', 'bbc', 'punch', 'blueprint', 'daily trust', 'thisday', 'guardian', 'premium times', 'legit', 'tuko', 'yen.com', 'naijanews', 'al jazeera', 'reuters', 'afp', 'agency report', 'sun', 'tribune', 'nation', 'channelstv', 'channels', 'businessday', 'leadership', 'dailypost', 'daily post'];
const nl = s => s.toLowerCase();

function classify(a) {
  const w = words(a);
  const t = txt(a);
  const src = nl(a.source || '');
  const d = a.date ? new Date(a.date) : null;
  const stale = !d || isNaN(d) || d < new Date('2025-06-01');
  const google = /news\.google\.com/.test(a.url || '') || /google news/.test(src) || /compiled from google news/.test(t);
  const sync = SYNDICATORS.find(s => src.includes(s));
  if (a.manual) return ['A', 'hand-written/original', w];
  if (google) return ['B', 'google-news stub/summary', w];
  if (w < 400) return ['B', 'thin (<400 words)', w];
  if (stale) return ['B', 'stale/undated (pre mid-2025)', w];
  if (sync) return ['C', `verbatim syndication (${sync})`, w];
  return ['C', 'syndicated feed copy, no added value', w];
}

const rows = [];
const counts = { A: 0, B: 0, C: 0 };
const reasons = {};
for (const a of arts) {
  const [cls, why, w] = classify(a);
  counts[cls]++;
  reasons[why] = (reasons[why] || 0) + 1;
  rows.push({ slug: a.slug, cls, why, words: w, source: a.source || '', date: (a.date || '').slice(0, 10), url: `https://mindnewsng.com/articles/${a.slug}.html` });
}

// CSV in brief order (A,B,C) for easy reading
const csv = ['class,words,date,source,reason,url']
  .concat(rows.sort((x, y) => x.cls.localeCompare(y.cls)).map(r =>
    [r.cls, r.words, r.date, `"${(r.source || '').replace(/"/g, '""')}"`, `"${r.why}"`, r.url].join(',')))
  .join('\n');
fs.writeFileSync('adsense-audit.csv', csv);
for (const c of ['A', 'B', 'C']) {
  const sample = rows.filter(r => r.cls === c).slice(0, 40);
  fs.writeFileSync(`adsense-sample-${c}.csv`, 'class,words,date,source,reason,url\n' + sample.map(r => [r.cls, r.words, r.date, `"${r.source}"`, `"${r.why}"`, r.url].join(',')).join('\n'));
}

// ---- URL safety lists ----
// Facebook: article URLs posted in the last 90 days
const cutoff = Date.now() - 90 * 24 * 3600 * 1000;
const fbUrls = [];
for (const [slug, stamps] of Object.entries(state.posted || {})) {
  const recent = (stamps || []).some(s => new Date(s).getTime() >= cutoff);
  if (recent) fbUrls.push(`https://mindnewsng.com/articles/${slug}.html`);
}
fs.writeFileSync('safety-fb-90d-urls.txt', fbUrls.join('\n'));

// RSS: fetch the live feed
try {
  const cp = require('child_process');
  const rss = cp.execSync('curl.exe -s https://mindnewsng.com/rss.xml', { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  const links = [...rss.matchAll(/<link>([^<]+)<\/link>/g)].map(m => m[1].trim()).filter(u => !/mindnewsng\.com\/?$/.test(u));
  fs.writeFileSync('safety-rss-urls.txt', links.join('\n'));
  console.log('rss urls:', links.length);
} catch (e) { console.log('rss fetch failed:', e.message); }

console.log('total', arts.length, 'A', counts.A, 'B', counts.B, 'C', counts.C);
console.log('fb 90d urls:', fbUrls.length);
console.log('reasons:', JSON.stringify(reasons, null, 1));
