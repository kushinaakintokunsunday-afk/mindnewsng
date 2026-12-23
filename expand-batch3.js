const fs = require('fs');
const DATA = 'data/articles.json';
const arts = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const now = new Date().toISOString();

const add = {
'how-to-get-nigerian-passport-renewal-guide': `
<h2>6. Common problems and how to handle them</h2>
<ul><li><strong>Payment not reflecting:</strong> keep the bank receipt and the application reference; contact the payment provider before paying twice.</li><li><strong>No appointment slot:</strong> check the portal at different times of day; do not buy a slot from an agent.</li><li><strong>Name mismatch:</strong> bring documents that explain it (marriage certificate, affidavit from a court, not a roadside notary).</li><li><strong>Passport not ready after collection date:</strong> query with your reference number at the office where you captured.</li></ul>
<h2>7. Travel planning</h2>
<p>Many visas require your passport to be valid well beyond your trip and to have blank pages. Renew before booking non-refundable flights, and keep a scanned copy in your email and a second copy at home. If you travel frequently, check the remaining validity months before each trip.</p>
<h2>Frequently asked questions</h2>
<div class="faq"><h3>Do I need to go in person?</h3><p>Yes for biometric capture, unless you qualify for a service that says otherwise.</p></div>
<div class="faq"><h3>Can someone apply on my behalf?</h3><p>You should complete the application yourself. An agent can assist, but you must verify what they submit and never give them your portal password.</p></div>
<div class="faq"><h3>What if my passport is with a visa embassy?</h3><p>Wait for it to return before starting capture, or ask the embassy for guidance - you cannot hold two valid passports without a valid reason.</p></div>`,
'nysc-guide-registration-camp-posting': `
<h2>What to pack (general)</h2>
<ul><li>Original documents: degree certificate, school ID, passport photos, medical report.</li><li>Plain white shirts and trousers for parade, plus comfortable shoes.</li><li>Bedding, toiletries, padlock, bucket, and mosquito protection.</li><li>Personal medication with the prescription.</li><li>Enough cash for first days - camp has no reliable ATMs.</li></ul>
<h2>Staying safe and sane at camp</h2>
<p>Follow the camp rules: they are strict about curfew, parade attendance and conduct. Keep valuables in a locked bag, avoid lending money you cannot lose, and drink safe water. Use the official medical team if you feel unwell rather than self-medicating.</p>
<h2>After camp</h2>
<p>Report to your PPA, agree your schedule with your supervisor, and keep your monthly clearance signed. Community development projects and a clean record matter if you plan to apply for jobs or further study afterwards.</p>
<h2>Frequently asked questions</h2>
<div class="faq"><h3>Can I choose my state of service?</h3><p>You can express preferences, but NYSC decides postings. Genuine relocation requests need documented reasons.</p></div>
<div class="faq"><h3>What if I studied abroad?</h3><p>Foreign-trained graduates have a separate mobilisation process - check NYSC's official requirements for your case.</p></div>
<div class="faq"><h3>Is NYSC optional?</h3><p>It is generally required for Nigerian graduates of accredited institutions who are within the eligibility criteria. Some employers and government agencies require the certificate.</p></div>`,
'jamb-utme-guide-registration-scores-admission': `
<h2>Choosing an institution and course</h2>
<p>Check the JAMB brochure for subject combinations, O'level requirements and school quotas. A popular course at a competitive school may need far more than the cut-off. Consider a realistic first choice, a back-up institution, and whether you would accept a change of course.</p>
<h2>Studying effectively</h2>
<ul><li>Use the official syllabus to know what is tested.</li><li>Practise past questions under timed conditions.</li><li>Focus on your weak subjects early.</li><li>Sleep well before the exam - CBT rewards calm, not cramming.</li></ul>
<h2>After the result</h2>
<p>Attend screenings, monitor CAPS offers, and read each school's admission notice. If you are offered a course you did not choose, decide carefully whether to accept - a rejection returns you to the pool with no guarantee.</p>
<h2>Frequently asked questions</h2>
<div class="faq"><h3>Can I change my course after registering?</h3><p>There are limited windows and fees for changes - check JAMB's current rules and deadlines.</p></div>
<div class="faq"><h3>Is a high score enough for admission?</h3><p>No. O'level results, post-UTME/screening, course capacity and the institution's cut-off all matter.</p></div>
<div class="faq"><h3>Are "agents" needed for CAPS?</h3><p>No. You can log in yourself. Anyone asking for your password should be refused.</p></div>`,
'how-to-register-a-business-with-cac-nigeria': `
<h2>Which name should I choose?</h2>
<p>Keep it distinctive, easy to spell and close to your domain or social handle. Search before you fall in love with a name - many good ones are taken. Reserve only a name you will use.</p>
<h2>Costs and timing (general)</h2>
<p>Fees depend on the type of entity and share capital; the CAC portal shows the official amount before you pay. Processing is usually quicker for a business name than for a company. Agents advertise "same-day" results - you can often get the same speed by filing correctly yourself.</p>
<h2>Company vs business name at a glance</h2>
<ul><li><strong>Business name:</strong> cheaper, simpler, you and the business are one legal person.</li><li><strong>Limited company:</strong> separate entity, required by many corporates and investors, with annual filing duties.</li></ul>
<h2>Frequently asked questions</h2>
<div class="faq"><h3>Do I need a lawyer?</h3><p>Not necessarily for a standard registration, though a lawyer helps with shareholder agreements and complex structures.</p></div>
<div class="faq"><h3>Can a student register a business?</h3><p>Age and capacity rules apply; generally adults can register. Check current CAC requirements for your case.</p></div>
<div class="faq"><h3>What is a post-incorporation filing?</h3><p>Companies must file the details of directors and shareholders shortly after incorporation - the CAC portal will prompt you.</p></div>`,
'small-business-tax-nigeria-firs-basics': `
<h2>A simple monthly routine</h2>
<ol><li>Reconcile your bank account.</li><li>Record sales and expenses.</li><li>Set aside VAT you collected and any payee deductions.</li><li>File and pay by the deadline.</li><li>Keep the filing receipts.</li></ol>
<h2>Common questions from small firms</h2>
<p>Do I pay tax if I make a loss? Company tax applies to profit, but filing obligations and other taxes may still apply - ask FIRS or an accountant. Is a business name taxed like a company? Not exactly: a business name is usually taxed under personal income tax rules, while a limited company is taxed as a company.</p>
<h2>Frequently asked questions</h2>
<div class="faq"><h3>What if I cannot pay on time?</h3><p>Contact the tax office before the deadline - penalties grow, and ignoring it makes it worse.</p></div>
<div class="faq"><h3>Can I file myself?</h3><p>Yes for simple businesses using the official platform; many hire an accountant for the first year.</p></div>
<div class="faq"><h3>Are informal traders taxed?</h3><p>Rules differ for individuals and small enterprises, and reforms have changed thresholds over time. Check the current FIRS guidance.</p></div>`,
'scholarship-applications-how-to-win-funding': `
<h2>Writing a personal statement that stands out</h2>
<ul><li>Open with a specific moment or problem, not "I have always dreamed".</li><li>Show evidence: projects, jobs, results, numbers you can defend.</li><li>Say what the course will let you do, and what you will do back home.</li><li>Cut anything that could be said by any applicant.</li></ul>
<h2>Deadline plan</h2>
<ol><li>List every scholarship with its deadline and documents.</li><li>Request transcripts and references at least a month early.</li><li>Write one master essay, then adapt it per application.</li><li>Submit a week before the deadline.</li></ol>
<h2>Frequently asked questions</h2>
<div class="faq"><h3>Do I need perfect grades?</h3><p>No - many panels weigh motivation, leadership and fit alongside grades. But you must meet eligibility criteria first.</p></div>
<div class="faq"><h3>Are paid "scholarship agents" legitimate?</h3><p>Legitimate scholarship providers do not charge you. A consultant may help with essays, but the application and the truth must be yours.</p></div>
<div class="faq"><h3>Can I apply with a pending admission?</h3><p>Some allow it; check each scholarship's requirements.</p></div>`,
'getting-paid-from-abroad-remote-work-nigeria': `
<h2>Contracts that protect you</h2>
<ul><li>Scope, deliverables and deadlines.</li><li>Price, currency, and who pays transfer fees.</li><li>Payment schedule: deposit, milestones, final.</li><li>Revision limit.</li><li>Termination and dispute terms.</li></ul>
<h2>Invoice basics</h2>
<p>Number every invoice, state the service, amount, currency, bank details and due date, and mark it paid with the date and reference. Keep them in one folder with the matching contract.</p>
<h2>Frequently asked questions</h2>
<div class="faq"><h3>How do I handle late clients?</h3><p>Agree a late-payment clause, send reminders in writing, and pause further work until the outstanding invoice is paid.</p></div>
<div class="faq"><h3>Do I need to declare foreign income?</h3><p>Yes - it is still income. Understand your obligations with FIRS or a tax adviser.</p></div>
<div class="faq"><h3>What about exchange-rate swings?</h3><p>Price in the currency you are paid, keep a buffer, and avoid converting everything on a bad day.</p></div>`,
'health-insurance-nigeria-hmo-basics': `
<h2>Employer vs personal plans</h2>
<p>Employer plans are negotiated and may end when you leave the job. A personal plan follows you but may cost more. Check whether family members are included and what happens on renewal.</p>
<h2>Before you need a hospital</h2>
<ul><li>Keep your plan card and the HMO hotline.</li><li>Confirm which hospitals near you are on the plan.</li><li>Understand the referral process for specialist care.</li><li>Keep your own records and receipts.</li></ul>
<h2>Frequently asked questions</h2>
<div class="faq"><h3>Can I walk into any hospital?</h3><p>Usually only accredited providers on your plan - check the HMO's list.</p></div>
<div class="faq"><h3>Are pre-existing conditions covered?</h3><p>Often with waiting periods or exclusions. Read the policy before paying.</p></div>
<div class="faq"><h3>What if my claim is rejected?</h3><p>Ask the HMO for written reasons, then escalate to NHIA if it is not resolved.</p></div>`,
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
