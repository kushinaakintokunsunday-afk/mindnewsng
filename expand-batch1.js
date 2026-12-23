const fs = require('fs');
const DATA = 'data/articles.json';
const arts = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const now = new Date().toISOString();

const patches = {
'uk-student-visa-nigerians-basics': {
  description: 'CAS, funds, English requirements, application steps, conditions and refusal mistakes on the UK Student route - checked against GOV.UK.',
  content: [
   '<p>The UK Student visa lets you study full-time at a licensed institution. Requirements change often, so every step below should be confirmed on GOV.UK - only the official page is binding.</p>',
   '<h2>1. Get admitted and a CAS</h2>',
   '<p>You need an unconditional or conditional offer from a licensed student sponsor, and they must issue a Confirmation of Acceptance for Studies (CAS) number. The CAS lists your course, start date, tuition and any scholarship. Check that every detail matches your passport and admission letter before you apply - a mismatch is a common refusal reason.</p>',
   '<h2>2. Show your money</h2>',
   '<p>You must show tuition for your first year plus living costs. The money normally has to be held in your account (or your parent or sponsor\'s) for a set number of consecutive days, and the statement must be dated within the allowed window before you apply. GOV.UK gives the exact amounts, which depend on where you study and how long your course is. If you have an official scholarship or your sponsor can certify your funds, different evidence may apply.</p>',
   '<h2>3. Prove your English</h2>',
   '<p>You need a Secure English Language Test or a qualification the university confirms meets its requirement. Some students are exempt (for example, citizens of majority-English countries, or certain previous study). The CAS will say what the institution has assessed.</p>',
   '<h2>4. Apply online</h2>',
   '<ol><li>Complete the application form and pay the application fee.</li><li>Pay the Immigration Health Surcharge for the length of your stay.</li><li>Prove your identity through a visa application centre or the app where available.</li><li>Upload the CAS, funds, English evidence and any other documents listed.</li></ol>',
   '<h2>5. What the visa allows</h2>',
   '<p>You can study full-time and work a limited number of hours during term time, with more allowed in vacations, depending on your course level. You cannot claim public funds, and dependants have separate rules. You must leave before the visa expires or switch to another route you qualify for.</p>',
   '<h2>Common reasons for refusal</h2>',
   '<ul><li>Funds not held for the full required period, or held in the wrong account.</li><li>Names or dates inconsistent across documents.</li><li>Using an agent who submits fake bank statements - this can lead to a ban.</li><li>Not meeting the English requirement.</li><li>Course or institution not on the approved list.</li></ul>',
   '<h2>Practical tips</h2>',
   '<ul><li>Apply as early as the rules allow; decision times vary by season.</li><li>Keep originals and scanned copies of every document.</li><li>Never pay an agent for a "guaranteed visa" - nobody can guarantee a decision.</li><li>Check your CAS and bank statement side by side before submitting.</li></ul>',
   '<h2>Official sources</h2>',
   '<ul><li><a href="https://www.gov.uk/student-visa" rel="noopener">GOV.UK - Student visa</a></li><li><a href="https://www.gov.uk/browse/visas-immigration/student-visas" rel="noopener">GOV.UK - student visas overview</a></li></ul>',
   '<p><em>General information, not immigration advice. Always verify on GOV.UK.</em></p>'
  ].join('\n') },
'canada-study-permit-nigerians-basics': {
  description: 'Letter of acceptance, proof of funds, PAL, biometrics, statement of purpose and the mistakes behind most study permit refusals.',
  content: [
   '<p>A Canadian study permit is issued by Immigration, Refugees and Citizenship Canada (IRCC). The rules - including the funds you must show and whether you need a provincial attestation letter (PAL) - change often, so check IRCC before applying.</p>',
   '<h2>1. Letter of acceptance</h2>',
   '<p>You need an offer from a Designated Learning Institution (DLI). The letter must show your programme, start date, tuition and your student number. Many applicants also need a PAL issued by the province; some course levels and exemptions do not.</p>',
   '<h2>2. Proof of funds</h2>',
   '<p>You must show you can pay tuition and living costs. Accepted evidence can include a Guaranteed Investment Certificate (GIC), bank statements, scholarship letters or a sponsor\'s documents. Explain where the money came from: sudden large deposits with no explanation are a common refusal reason.</p>',
   '<h2>3. Documents</h2>',
   '<ul><li>Acceptance letter and PAL if required</li><li>Proof of tuition payment</li><li>Funds evidence</li><li>Statement of purpose</li><li>Passport and photographs</li><li>Medical exam if required</li><li>Police certificate where asked</li></ul>',
   '<h2>4. The statement of purpose matters</h2>',
   '<p>Immigration officers read this to judge whether the study is genuine. Explain why this course, why this school, how it fits your career at home, and what you will do afterwards. Specific is better than generic. Do not copy a template.</p>',
   '<h2>5. Apply online</h2>',
   '<ol><li>Create an IRCC account.</li><li>Answer the questionnaire to generate your checklist.</li><li>Pay the fees and give biometrics at a visa application centre.</li></ol>',
   '<h2>6. After approval</h2>',
   '<p>You receive a port-of-entry letter; the actual permit is issued at the border. Read its conditions - institution, work hours, expiry - and keep it with your passport.</p>',
   '<h2>Common refusal reasons</h2>',
   '<ul><li>Weak ties to Nigeria or an unclear study purpose.</li><li>Unclear funding source.</li><li>Inconsistent dates or names.</li><li>Agent-submitted documents that turn out fake.</li><li>Choosing a programme that does not relate to your background.</li></ul>',
   '<h2>Official sources</h2>',
   '<ul><li><a href="https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada.html" rel="noopener">IRCC - Study in Canada</a></li></ul>',
   '<p><em>General information, not immigration advice.</em></p>'
  ].join('\n') },
'us-f1-student-visa-nigerians-basics': {
  description: 'I-20, SEVIS, DS-160, the interview and the proof of ties consular officers look for on the F-1 route.',
  content: [
   '<p>The F-1 visa is for full-time study at a US institution. There are three stages: school, the student system, and the embassy interview.</p>',
   '<h2>1. School and the I-20</h2>',
   '<p>After admission, the school\'s international office issues Form I-20 with your SEVIS record. Check the name, programme, start date and funding entries against your passport and admission letter - errors here cause delays at the embassy.</p>',
   '<h2>2. SEVIS and DS-160</h2>',
   '<ol><li>Pay the SEVIS fee online and keep the receipt.</li><li>Complete the DS-160 form and keep the barcode confirmation.</li><li>Create the appointment profile, pay the visa fee, book an interview.</li></ol>',
   '<h2>3. The interview</h2>',
   '<p>Officers consider three questions: are you a genuine student, can you pay without unauthorised work, and will you return after your studies? Bring:</p>',
   '<ul><li>I-20, passport, DS-160 confirmation and fee receipts</li><li>Admission and scholarship letters</li><li>Funding evidence: sponsor letter, bank statements, income proof</li><li>Academic records and test scores</li><li>Ties to Nigeria: family, a job offer, a business or property</li></ul>',
   '<h2>4. Answer honestly</h2>',
   '<p>Short, direct answers that match your documents work best. Rehearsed scripts often fall apart when the officer asks a follow-up. Never claim you will stay permanently if you are applying as a student.</p>',
   '<h2>5. Mistakes that hurt</h2>',
   '<ul><li>Sponsor funds whose origin you cannot explain.</li><li>Applying to a school you cannot describe.</li><li>Fake bank statements or fabricated employment letters.</li><li>Inconsistent dates between I-20, DS-160 and tickets.</li></ul>',
   '<h2>6. After the visa</h2>',
   '<p>F-1 rules cover when you may arrive, work limits, and maintaining full-time status. Violating them can end your status, so read the school\'s international office guidance.</p>',
   '<h2>Official sources</h2>',
   '<ul><li><a href="https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html" rel="noopener">US State Department - student visas</a></li><li><a href="https://www.uscis.gov/working-in-the-united-states/students-and-exchange-visitors" rel="noopener">USCIS - students</a></li></ul>',
   '<p><em>General information, not immigration advice.</em></p>'
  ].join('\n') },
};

let n = 0;
for (const [slug, p] of Object.entries(patches)) {
  const a = arts.find(x => x.slug === slug);
  if (!a) { console.log('NOT FOUND', slug); continue; }
  a.content = p.content;
  a.description = p.description;
  a.dateModified = now;
  n++;
}
fs.writeFileSync(DATA, JSON.stringify(arts));
console.log('expanded', n, 'articles');
