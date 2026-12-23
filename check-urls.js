// Check every URL in the safety lists still returns HTTP 200. Read-only.
const fs = require('fs');
const files = process.argv.slice(2).filter(f => fs.existsSync(f));
const urls = [];
for (const f of files) for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) if (l.trim()) urls.push(l.trim());
const BASE = process.env.BASE || '';
const uniq = [...new Set(urls.map(u => BASE ? u.replace('https://mindnewsng.com', BASE) : u))];
console.log('checking', uniq.length, 'urls from', files.join(', '), BASE ? `against ${BASE}` : 'against live');
let i = 0, bad = [];
async function worker() {
  while (i < uniq.length) {
    const u = uniq[i++];
    try {
      const r = await fetch(u, { method: 'HEAD', redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0' } });
      if (r.status !== 200) bad.push(`${r.status} ${u}`);
    } catch (e) { bad.push(`ERR ${u} ${e.message}`); }
  }
}
(async () => {
  await Promise.all(Array.from({ length: 16 }, worker));
  fs.writeFileSync(process.env.OUT || 'safety-status-before.txt', bad.join('\n'));
  console.log('done. bad:', bad.length);
  for (const b of bad.slice(0, 25)) console.log(' ', b);
})();
