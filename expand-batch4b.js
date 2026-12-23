const fs = require('fs');
const DATA = 'data/articles.json';
const arts = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const now = new Date().toISOString();

const add = {
'how-to-spot-a-fake-job-offer-or-recruitment-agency-in-nigeria': `
<h2>A five-minute check you can do on any offer</h2>
<ol><li>Does the email domain match the company website?</li><li>Is the salary realistic for the role and your experience?</li><li>Does the job appear on the company's own careers page?</li><li>Did anyone ask you for money, your PIN, OTP or a card photo?</li><li>Can you reach a human on the published office line?</li></ol>
<p>If you answer "no" or "unsure" to the domain, salary or money questions, pause until you have verified them. A saved opportunity that is real is better than a fake one that costs you your savings.</p>`,
'japa-budget-what-to-plan-before-relocating-from-nigeria': `
<h2>Cash-flow plan for the first 90 days</h2>
<p>Write down the date money will leave your account for each cost, not just the amount. Most people run out not because the total is wrong, but because rent, flight and deposit land in the same week. Move your proof-of-funds money into an account you will not touch, and keep a separate small account for daily survival on arrival.</p>
<p>Finally, share the plan with one trusted person. If your phone, passport or wallet is lost, someone else should know where your documents and emergency money are.</p>`,
'renting-in-lagos-tenant-rights-basics': `
<h2>Renting as a shared or student situation</h2>
<p>If you are sharing a flat, put everyone's name, share of rent and what happens if one person leaves into the agreement. Decide who holds the keys and who pays utilities before you move in. Shared arrangements fail on unclear money, not on unfriendly people.</p>
<p>Check how the building is managed: is there a caretaker, a security arrangement, a generator levy? Ask neighbours - they will tell you more about flooding, power and safety than any agent.</p>`,
'how-to-verify-news-before-sharing-nigeria': `
<h2>Reading an image like a fact-checker</h2>
<p>Save the picture and search it, not the headline. Cropped images are common: a face cut out of an old event looks new. Look at clothes, weather, number plates and shop signs - they often give away the real date and place. For videos, check the first and last frames and the audio separately; a real clip with a fake voiceover is a common trick.</p>
<p>Finally, ask who benefits from you believing and spreading it. Sensational claims about a politician, a celebrity death or a "grant" are engineered for exactly one result: your click.</p>`,
'budgeting-in-nigeria-inflation-practical-plan': `
<h2>Price tracking that takes five minutes</h2>
<p>Once a week, write down the price of the ten things you buy most - garri, rice, transport, data, fuel. After a month you will see which items are driving your spending, and you can decide what to buy in bulk or replace. This small habit beats a perfect budget you never update.</p>
<p>Also set a specific goal, not "save more". A named goal - school fees, a laptop, an emergency month of rent - is easier to protect when prices rise, because you know what you are sacrificing for.</p>`,
'nipe-jobs-guide-where-to-find-real-vacancies': `
<h2>Reading a job description properly</h2>
<p>Highlight the verbs: "manage", "analyse", "design", "supervise". Those are the skills a recruiter will test. Then map each one to something you have done, with a result. If a requirement is missing from your background, say how you would handle it rather than ignoring it.</p>
<p>Before the interview, research the organisation's last three public activities, prepare two questions about the role, and test your connection. After it, send a short thank-you note that mentions one thing you discussed - it keeps your name in the room.</p>`,
};

let n = 0;
for (const [slug, extra] of Object.entries(add)) {
  const a = arts.find(x => x.slug === slug);
  if (!a) { console.log('NOT FOUND', slug); continue; }
  a.content = (a.content || '') + '\n' + extra;
  a.dateModified = now;
  n++;
}
fs.writeFileSync(DATA, JSON.stringify(arts));
console.log('appended to', n, 'articles');
const w = x => (x.content || '').replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
for (const s of Object.keys(add)) { const a = arts.find(x => x.slug === s); if (a) console.log(s, w(a), 'words'); }
