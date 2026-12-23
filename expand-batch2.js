const fs = require('fs');
const DATA = 'data/articles.json';
const arts = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const now = new Date().toISOString();

const add = {
'2027-elections-nigeria-voter-guide': `
<h2>7. Check your registration before the deadline</h2>
<p>Close to the election, INEC displays the voter register for claims and objections. Use that window to confirm your name, polling unit and personal details. If something is wrong, raise it at the INEC office in your local government - not on social media. If you registered but cannot find your name, ask INEC for guidance rather than showing up on election day and hoping.</p>
<h2>8. What to bring on election day</h2>
<ul><li>Your PVC (or whatever INEC says is acceptable at that election).</li><li>The name of your polling unit and ward, written down.</li><li>Water, a hat or umbrella, and enough time - queues can be long.</li><li>No party clothes, no campaign materials, and no weapons.</li></ul>
<h2>Frequently asked questions</h2>
<div class="faq"><h3>Can I vote in a different state from where I registered?</h3><p>You vote where you are registered. If you have moved, apply for a transfer well before the election - transfers close ahead of polling.</p></div>
<div class="faq"><h3>Can I vote online?</h3><p>No. Nigeria uses in-person voting with BVAS accreditation. Any website promising online voting is not INEC.</p></div>
<div class="faq"><h3>Is the PVC really free?</h3><p>Yes. You may pay for a replacement in specific cases under INEC's rules, but collection itself is free. Anyone charging you for a PVC is scamming you.</p></div>
<div class="faq"><h3>What if my BVAS fails to read my fingerprint?</h3><p>The process has a fallback - typically facial recognition, and the presiding officer records the issue. Stay at the unit and follow the officials' instructions.</p></div>`,
'sme-funding-nigeria-options-guide': `
<h2>Debt or equity? A simple decision</h2>
<p>Take debt if you can forecast sales and repay fixed instalments. Take equity if you are building fast and can give up part of the business in exchange for money and advice. Grants sit in between: no repayment, but you must meet the funder's conditions and often their reporting requirements.</p>
<h2>Documents lenders usually ask for</h2>
<ul><li>CAC certificate, TIN and company bank account</li><li>Six to twelve months of bank statements</li><li>Financial records - sales, costs and profit</li><li>A short business plan: what the money buys and how it generates repayment</li><li>Collateral or a guarantor for secured loans</li></ul>
<h2>Protect yourself</h2>
<ul><li>Never surrender your ATM card, PIN or BVN to a lender.</li><li>Read the penalty and default clauses before signing.</li><li>Compare the total repayment, not the monthly instalment.</li><li>Verify the lender on the CBN licensed list.</li></ul>
<h2>Frequently asked questions</h2>
<div class="faq"><h3>Do I need a registered company to get funding?</h3><p>For most institutional lenders and grants, yes. A business name registration can also work for some programmes, but a limited company is usually stronger.</p></div>
<div class="faq"><h3>Can I get a grant without connections?</h3><p>Many programmes are competitive and published online. The edge comes from a clear business story, evidence of customers, and a complete application.</p></div>
<div class="faq"><h3>Is a loan from a family member safer?</h3><p>Only if the terms are written down. Family loans without documents are the most common source of disputes - record the amount, repayment plan and date.</p></div>`,
'how-to-verify-uk-care-worker-sponsorship-before-paying-an-agent': `
<h2>What a legitimate offer looks like</h2>
<ul><li>The employer is a licensed sponsor for the Care Worker or Skilled Worker route.</li><li>The CoS details match the offer letter: job title, hours, salary and start date.</li><li>The employer answers questions directly, from a company email address.</li><li>The process is explained on GOV.UK, and you pay the Home Office directly for the visa.</li></ul>
<h2>Questions to ask the employer or agent in writing</h2>
<ol><li>What is the sponsor licence number, and which route is it for?</li><li>What exactly will I pay, and to whom?</li><li>Who pays the Immigration Skills Charge?</li><li>What happens if the sponsorship is withdrawn after I arrive?</li></ol>
<p>If the answers are vague or the agent refuses to put them in writing, treat that as a refusal.</p>
<h2>Frequently asked questions</h2>
<div class="faq"><h3>Is it legal to pay an agent for a care job abroad?</h3><p>Charging a worker for sponsorship is unlawful in the UK. An agent may charge for legitimate services only if the fee and service are clear - but any payment for the CoS itself is a red flag.</p></div>
<div class="faq"><h3>Can a care home sponsor me directly?</h3><p>Only if it holds a valid sponsor licence for the route. Check the register yourself; do not rely on a screenshot.</p></div>
<div class="faq"><h3>What if I already paid?</h3><p>Keep receipts and chats, report to the police in Nigeria and to the UK Home Office, and contact NAPTIP if you suspect trafficking. Contact your bank immediately if you sent money.</p></div>`,
'schengen-visa-nigerians-refusal-reasons-how-to-apply': `
<h2>Choosing the embassy and booking the appointment</h2>
<p>Apply at the consulate of the country where you will spend the most nights; if the nights are equal, apply where you first enter. Book through the official visa centre site only. Agents that "have slots" for extra money are usually selling a booking you can make yourself, or worse, a fake one.</p>
<h2>Documents most consulates expect</h2>
<ul><li>Completed application form and recent passport photo</li><li>Passport with validity beyond the intended stay</li><li>Travel medical insurance covering the whole trip</li><li>Flight reservation and accommodation booking</li><li>Bank statements and proof of income</li><li>Employment letter, business documents or invitation letter where relevant</li></ul>
<h2>How to explain your purpose</h2>
<p>Write a one-page cover letter: who you are, what you do, why you are visiting, who you are visiting, when you return, and what you return to. Attach the documents you mention. Consistency across every paper is what makes an application credible.</p>
<h2>Frequently asked questions</h2>
<div class="faq"><h3>Does a previous refusal ban me?</h3><p>No. A refusal is not a ban, but you should fix the weakness before reapplying. Read the letter's reasons carefully.</p></div>
<div class="faq"><h3>Can a sponsor in Europe fund my trip?</h3><p>Often yes, with the sponsor's bank statements, invitation letter and proof of relationship. Requirements differ by consulate.</p></div>
<div class="faq"><h3>How long before travel should I apply?</h3><p>Applications usually open a few months before the trip. Apply early enough for processing, but not so early that the documents expire.</p></div>`,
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
