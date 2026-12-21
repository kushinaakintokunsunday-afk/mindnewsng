// Resolve a Google News RSS article link to the publisher URL.
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0 Safari/537.36';

async function resolveGoogleNews(url) {
  const m = url.match(/articles\/([^?]+)/);
  if (!m) return '';
  const id = m[1];
  const page = await (await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' } })).text();
  const ts = (page.match(/data-n-a-ts="(\d+)"/) || [])[1];
  const sg = (page.match(/data-n-a-sg="([^"]+)"/) || [])[1];
  if (!ts || !sg) return '';
  const inner = `["garturlreq",[["X","X",["X","X"],null,null,1,1,"US:en",null,1,null,null,null,null,null,0,1],"X","X",1,[2,3,4,8],1,0,"655000234",0,0,null,0],"${id}",${ts},"${sg}"]`;
  const payload = JSON.stringify([[["Fbv4je", inner]]]);
  const r = await fetch('https://news.google.com/_/DotsSplashUi/data/batchexecute', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8', 'User-Agent': UA },
    body: 'f.req=' + encodeURIComponent(payload),
  });
  if (r.status !== 200) return '';
  const txt = await r.text();
  const urls = [...txt.matchAll(/https?:\\?\/\\?\/[^"\\\s]+/g)].map(x => x[0].replace(/\\\//g, '/'));
  return urls.find(u => !/google|gstatic/.test(u)) || '';
}

module.exports = { resolveGoogleNews };

if (require.main === module) {
  resolveGoogleNews(process.argv[2] || '')
    .then(u => console.log('RESOLVED:', u)).catch(e => console.log('ERR', e.message));
}
