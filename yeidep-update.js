const fs = require('fs');
const DATA = 'data/articles.json';
const arts = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const a = arts.find(x => x.slug === 'yeidep-grant-2027-uba-fidelity-offer-new-account-options-as-january-15-deadline-');
if (!a) { console.log('not found'); process.exit(0); }
a.content = (a.content || '') + `\n<h2>UBA account-opening notice: what it says</h2>
<p>UBA is one of the financial institutions named for the Youth Economic Intervention and De-Radicalisation Programme (YEIDEP). Its account-opening notice says eligible Nigerians aged 18 to 50 can visit UBA branches to open the dedicated account ahead of the planned disbursement, and that <strong>opening the account attracts no charge</strong>. The bank encourages applicants to make a deposit so that a naira debit card can be issued, though the notice gives no minimum figure.</p>
<p>Applicants should make sure the personal details on their application match those tied to their NIN and BVN, to avoid verification problems. The programme coordinator has said payments - ranging from N50,000 to N500,000 - would go out in batches, and UBA and Fidelity Bank were named for the account procedures.</p>
<p>Always use the official YEIDEP channels and a bank branch: no one should ask you to pay to "activate" a grant account or to share your PIN or OTP.</p>`;
a.dateModified = new Date().toISOString();
fs.writeFileSync(DATA, JSON.stringify(arts));
console.log('updated', a.slug, 'words', a.content.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length);
