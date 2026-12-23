const fs = require('fs');
const DATA = 'data/articles.json';
const arts = JSON.parse(fs.readFileSync(DATA, 'utf8'));
let n = 0;
const removed = [];
for (const a of arts) {
  if (/logo|brandmark|brand-mark/i.test(a.image || '')) {
    removed.push(`${a.slug}\t${a.image}`);
    a.image = null;
    n++;
  }
}
fs.writeFileSync(DATA, JSON.stringify(arts));
fs.writeFileSync('reports-logos-removed.tsv', removed.join('\n'));
console.log('logo images removed:', n);
