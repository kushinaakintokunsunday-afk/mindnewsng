// Repair articles that have no readable text (usually Google News links):
// resolve to the publisher, fetch the page, extract text + og:image.
// Runs in CI on every build for a bounded batch so the site steadily improves.
// Env: REPAIR_LIMIT (default 60), REPAIR_CONCURRENCY (default 3).
const fs = require('fs');
const path = require('path');
const { resolveGoogleNews } = require('./gnresolve.js');

const DATA = path.join(__dirname, '..', 'data', 'articles.json');
const LIMIT = parseInt(process.env.REPAIR_LIMIT || '60', 10);
const CONC = parseInt(process.env.REPAIR_CONCURRENCY || '3', 10);
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const TIMEOUT_MS = 15000;

const arts = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const textLen = a => (a.content || '').replace(/<[^>]+>/g, '').trim().length;
const usableImg = u => {
  if (!u || !/^https?:\/\//i.test(u)) return false;
  if (/placehold\.co|youtube\.com|youtu\.be/i.test(u)) return false;
  let pathname = u;
  try { pathname = new URL(u).pathname; } catch (e) {}
  if (/\.svg$/i.test(pathname)) return false;
  if (/logo|brandmark|brand-mark/i.test(pathname)) return false;
  if (/\/(logo|banner|avatar|icon|sprite|share)[\/\-_.]/i.test(pathname)) return false;
  return true;
};
const candidates = arts.filter(a => !a.manual && textLen(a) <= 120 && /^https?:\/\//i.test(a.url || '')).slice(0, LIMIT);
console.log(`repair: ${candidates.length} of ${arts.length} article(s) this run`);

function decode(s) {
  return s.replace(/&#8217;|&rsquo;/g, "'").replace(/&#8216;|&lsquo;/g, "'")
    .replace(/&#8220;|&ldquo;/g, '"').replace(/&#8221;|&rdquo;/g, '"')
    .replace(/&#8211;|&ndash;/g, '-').replace(/&#8212;|&mdash;/g, '-')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&hellip;/g, '...');
}
function ext(html) {
  let h = String(html || '').replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, '').replace(/<svg[\s\S]*?<\/svg>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
  let zone = h.match(/<article[\s\S]*?<\/article>/i);
  if (!zone || zone[0].replace(/<[^>]+>/g, '').trim().length < 300) zone = h.match(/<main[\s\S]*?<\/main>/i);
  if (!zone || zone[0].replace(/<[^>]+>/g, '').trim().length < 300) zone = h.match(/<body[\s\S]*?<\/body>/i) || [h];
  const z = zone[0].replace(/<(nav|header|footer|aside|form)[\s\S]*?<\/\1>/gi, '');
  const paras = [], seen = new Set();
  for (const m of z.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)) {
    const t = decode(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    if (t.length < 60 || seen.has(t)) continue;
    if (/cookie|subscribe|sign up|newsletter|advertisement|all rights reserved|read more:|share this|follow us/i.test(t)) continue;
    seen.add(t); paras.push(t);
  }
  let words = 0; const out = [];
  for (const p of paras) {
    const w = p.split(/\s+/).length;
    if (words + w > 650) break;
    words += w; out.push('<p>' + p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</p>');
  }
  return out.join('\n');
}
function findImage(html, base) {
  for (const p of [/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)/i, /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image/i, /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)/i]) {
    const m = html.match(p);
    if (m) { try { return new URL(m[1].replace(/&amp;/g, '&'), base).href; } catch (e) {} }
  }
  return '';
}
async function get(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  const r = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' }, redirect: 'follow' });
  clearTimeout(t);
  return r;
}
async function repair(a) {
  let url = a.url;
  if (/news\.google\.com/.test(url)) {
    url = await resolveGoogleNews(url);
    if (!url) return false;
    a.resolved_url = url;
  }
  const r = await get(url);
  if (r.status === 429) { await new Promise(x => setTimeout(x, 3000)); return false; }
  if (!r.ok) return false;
  if (!/text\/html|application\/xhtml/i.test(r.headers.get('content-type') || '')) return false;
  const html = await r.text();
  const body = ext(html);
  if (body.replace(/<[^>]+>/g, '').trim().length < 120) return false;
  a.content = body;
  const img = findImage(html, r.url || url);
  if (!a.image && usableImg(img)) a.image = img;
  a.content_filled = new Date().toISOString();
  return true;
}

(async () => {
  let i = 0, ok = 0;
  const worker = async () => {
    while (i < candidates.length) {
      const a = candidates[i++];
      try { if (await repair(a)) ok++; } catch (e) {}
      await new Promise(x => setTimeout(x, 150));
    }
  };
  await Promise.all(Array.from({ length: CONC }, worker));
  // Keep the data file well under GitHub's 100MB limit by capping auto-repaired feed bodies only.
  // NEVER truncate hand-written originals (manual: true) - the 4000-char cap was cutting guides mid-section.
  const CAP = 4000;
  for (const a of arts) {
    if (a.manual) continue;
    const c = a.content || '';
    if (c.length <= CAP) continue;
    const head = c.slice(0, CAP);
    const last = head.lastIndexOf('</p>');
    a.content = last > 500 ? head.slice(0, last + 4) : head + '...';
  }
  fs.writeFileSync(DATA, JSON.stringify(arts));
  console.log(`repair done: ${ok} filled`);
})();
