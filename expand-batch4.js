const fs = require('fs');
const DATA = 'data/articles.json';
const arts = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const now = new Date().toISOString();

const add = {
'how-to-spot-a-fake-job-offer-or-recruitment-agency-in-nigeria': `
<h2>Documents a genuine employer provides</h2>
<ul><li>A written offer letter and contract on company letterhead.</li><li>A company email address, not only a personal number.</li><li>A clear job title, salary, location and reporting line.</li><li>Details of any legitimate deductions or contributions.</li></ul>
<p>A real employer does not need to rush you. Fraudsters do, because they need you to pay before you check.</p>
<h2>Before you reply</h2>
<ol><li>Search the company's name and the recruiter's name with the word "scam".</li><li>Call the office number listed on the company's own website.</li><li>Ask for the job advert on the company's official careers page.</li><li>Never send your bank PIN, OTP or a photo of your card.</li></ol>
<h2>Frequently asked questions</h2>
<div class="faq"><h3>Is it normal to pay for training before starting a job?</h3><p>Legitimate employers train you after hiring. A mandatory fee before an offer is a red flag.</p></div>
<div class="faq"><h3>What if the agency has an office?</h3><p>An office can be rented for a week. Verify its registration, ask for company documents, and check the employers it claims to represent.</p></div>
<div class="faq"><h3>They asked for my BVN "for salary". Is that safe?</h3><p>Your BVN may be needed for payroll in a real job, but never share it with a random individual on WhatsApp, and never share your PIN or OTP.</p></div>`,
'japa-budget-what-to-plan-before-relocating-from-nigeria': `
<h2>A stage-by-stage budget template</h2>
<ul><li><strong>Documents:</strong> passport, translation, notarisation, medical tests, police report, exam fees.</li><li><strong>Application:</strong> visa fee, biometrics, health surcharge or insurance, legal or agent fees (optional).</li><li><strong>Proof of funds:</strong> money that must be available for a set period - plan it separately, it is not spending money.</li><li><strong>Travel:</strong> flight, luggage, airport transfers.</li><li><strong>Arrival:</strong> temporary accommodation, deposit, first rent, transport, SIM, food for weeks 1-4.</li><li><strong>Buffer:</strong> several months of basic living costs.</li></ul>
<h2>Hidden costs people forget</h2>
<ul><li>Exchange-rate loss when paying in naira for foreign fees.</li><li>Card limits and bank charges on international payments.</li><li>Deposits held by landlords or schools.</li><li>Equipment for the climate (coat, boots) if you are going to a cold country.</li><li>The cost of returning home if the plan fails.</li></ul>
<h2>Funding the plan safely</h2>
<p>Use savings, family support with written terms, or a verifiable loan. Avoid informal lenders with weekly interest you cannot repay. Keep every receipt - some visa routes ask where the money came from.</p>
<h2>Frequently asked questions</h2>
<div class="faq"><h3>How much buffer is enough?</h3><p>It depends on the country and your housing, but aim for several months of rent and food rather than several weeks.</p></div>
<div class="faq"><h3>Should I convert all my savings?</h3><p>No. Keep an emergency amount in naira and convert as costs come.</p></div>
<div class="faq"><h3>Can I work immediately on arrival?</h3><p>Only if your visa allows it. Check the conditions before you travel - working illegally can end your stay.</p></div>`,
'renting-in-lagos-tenant-rights-basics': `
<h2>What to check in the apartment before paying</h2>
<ul><li>Run every tap; check for leaks and water pressure.</li><li>Test all sockets and lights.</li><li>Look for damp, cracks and window security.</li><li>Ask about the estate levy, service charge, and who pays for repairs.</li><li>Visit in the evening and in the rainy season if possible.</li></ul>
<h2>Your payment record</h2>
<p>Pay by transfer where possible, note the tenancy reference, and keep a signed receipt with the date, amount, period covered and the payer's details. Screenshot the conversation where the amount was agreed. If you use an agent, write down their name, phone, agency and commission.</p>
<h2>Moving out</h2>
<ul><li>Give the notice period in the agreement.</li><li>Fix the things you damaged; document the state of the flat with photos.</li><li>Return all keys and collect your deposit receipts.</li></ul>
<h2>Frequently asked questions</h2>
<div class="faq"><h3>Can my landlord increase rent during the tenancy?</h3><p>Not for the period already paid, unless the agreement says otherwise. Renewal increases should follow the notice terms.</p></div>
<div class="faq"><h3>My landlord wants to evict me. What do I do?</h3><p>Ask for the grounds in writing, keep your receipts, and seek legal aid or a lawyer. Self-help eviction is not lawful.</p></div>
<div class="faq"><h3>Is a written agreement really needed?</h3><p>Yes. Without one, both sides rely on memory - and disputes become "he said, she said".</p></div>`,
'how-to-verify-news-before-sharing-nigeria': `
<h2>Tools that help</h2>
<ul><li><strong>Reverse image search:</strong> Google Lens, Bing Visual Search, TinEye.</li><li><strong>Video checks:</strong> InVID / WeVerify plugins, or keyframe search.</li><li><strong>Website checks:</strong> look at the domain, the About page, and whether the story exists on other reputable sites.</li><li><strong>Date checks:</strong> the URL and the article body often carry an older date than the post.</li></ul>
<h2>A worked habit</h2>
<p>When a headline makes you angry or shocked, stop. Open the link, not the screenshot. Find the original source. Search the exact headline in quotes. If only one unknown site has it, wait.</p>
<h2>Common fake patterns in Nigeria</h2>
<ul><li>Old political photos reused as "breaking".</li><li>Doctored screenshots of a real outlet's headline style.</li><li>Fake "grants" that ask for a fee or your BVN.</li><li>AI-generated voices of politicians or celebrities.</li></ul>
<h2>Frequently asked questions</h2>
<div class="faq"><h3>What if I already shared something false?</h3><p>Delete it and post a correction with the accurate information. That is more credible than silence.</p></div>
<div class="faq"><h3>Can I trust a video because it looks real?</h3><p>No. AI video and old footage are common. Check the source, the date and other coverage.</p></div>
<div class="faq"><h3>Where do I report a scam news page?</h3><p>Report it to the platform and, for fraud, to the police or the relevant regulator. Warn the people who sent it to you.</p></div>`,
'budgeting-in-nigeria-inflation-practical-plan': `
<h2>A simple monthly envelope</h2>
<ul><li><strong>Fixed needs:</strong> rent, school fees, insurance, loan repayments.</li><li><strong>Variable needs:</strong> food, transport, power, data.</li><li><strong>Savings:</strong> emergency fund, then goals.</li><li><strong>Wants:</strong> anything left after the above.</li></ul>
<p>Keep each envelope in a separate account or wallet. When it is empty, it is empty until next month.</p>
<h2>When income is irregular</h2>
<p>Work out a floor - the amount you usually earn in a bad month - and budget on that. In better months, first top up the emergency fund, then pay next month's fixed needs in advance.</p>
<h2>Cutting costs without suffering</h2>
<ul><li>Buy staples in bulk with a group of trusted people.</li><li>Compare transport weekly, not daily.</li><li>Audit subscriptions every quarter.</li><li>Fix small things before they become big repairs.</li></ul>
<h2>Frequently asked questions</h2>
<div class="faq"><h3>Should I save or pay debt first?</h3><p>Keep a small emergency fund, then pay expensive debt first. Compare the interest you pay with the interest you could earn.</p></div>
<div class="faq"><h3>How do I stop impulse spending?</h3><p>Use a 24-hour rule for non-essentials, and shop with a list.</p></div>
<div class="faq"><h3>Is budgeting on paper enough?</h3><p>Paper is a start, but tracking actual spending is what reveals where the money goes.</p></div>`,
'nipe-jobs-guide-where-to-find-real-vacancies': `
<h2>How to write a short, strong application</h2>
<ul><li>Match the first line to the job title in the advert.</li><li>Give two or three concrete achievements with results.</li><li>List the tools and skills named in the description.</li><li>End with your availability and a clean contact line.</li></ul>
<h2>Keep a tracker</h2>
<p>A simple sheet with company, role, date applied, contact, status and follow-up date stops you from applying twice and helps you spot which sources actually produce interviews.</p>
<h2>Networking without stress</h2>
<p>Tell three people you trust what kind of work you want. Most Nigerian jobs still move through a referral, so a clear one-line pitch - "I'm a [role] looking for [sector] work, here's my portfolio" - is worth more than a hundred generic messages.</p>
<h2>Frequently asked questions</h2>
<div class="faq"><h3>Do I need a certificate for every skill?</h3><p>Portfolios and evidence often matter more than certificates, but some regulated jobs require licences.</p></div>
<div class="faq"><h3>How many applications per week?</h3><p>Quality beats volume. A small number of tailored applications usually beats dozens of copy-paste ones.</p></div>
<div class="faq"><h3>What if a recruiter asks for payment?</h3><p>Refuse and verify the agency. Genuine employers pay recruiters, not candidates.</p></div>`,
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
