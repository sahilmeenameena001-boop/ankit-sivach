// All site copy for the Chambers of Ankit Siwach.
// Facts about the advocate come from content json/inex-ankit-siwach-v1.json. Explanatory text
// about each practice area is general information. Bar Council Rule 36: no claims of expertise,
// specialisation or track record, so describe what the work involves instead.

const LINKEDIN = 'https://www.linkedin.com/in/ankit-siwach-a9b874179';
const INSTAGRAM_HANDLE = 'chambersofankitsiwach';

export const site = {
  name: 'Ankit Siwach',
  firm: 'Chambers of Ankit Siwach',
  role: 'Advocate',
  city: 'New Delhi',
  // Fill in once confirmed by the client. Empty values are hidden on the site.
  phone: '',
  email: '',
  address: '',
  formEndpoint: '', // e.g. a Formspree / Web3Forms URL
  linkedin: LINKEDIN,
  instagram: `https://www.instagram.com/${INSTAGRAM_HANDLE}/`,
  instagramHandle: `@${INSTAGRAM_HANDLE}`,
  // Live address of the site, used for canonical links, the sitemap and robots.txt.
  url: 'https://ankit-sivach.vercel.app',
  tagline: 'Arbitration. Civil. Criminal. Writs.',
  values: [
    ['Integrity', 'Advice that is candid about risk, and conduct that holds up to scrutiny at every stage of a matter.'],
    ['Trust', 'A client should never have to wonder what is happening in their case. Every date and every step is explained.'],
    ['Discretion', 'What a client shares stays in the chambers. Confidentiality is the starting point of every brief.'],
  ],
  courts: [
    ['Supreme Court', 'Special leave petitions and appeals before the Supreme Court of India.'],
    ['Delhi High Court', 'Writ petitions, criminal and civil petitions, and arbitration petitions under the Arbitration and Conciliation Act, 1996.'],
    ['District Courts', 'Complaint cases and criminal proceedings before the Chief Metropolitan Magistrate.'],
  ],
  education: { degree: 'B.A. LL.B.', school: 'Symbiosis Law School, Noida', years: '2017 – 2022' },
};

export const journey = [
  {
    when: '2017 – 2022',
    title: 'Symbiosis Law School, Noida',
    role: 'B.A. LL.B. (Integrated)',
    text: 'Five years of legal education covering the core of Indian law, from the Constitution and contract to criminal and procedural law, which became the foundation for a litigation practice.',
  },
  {
    when: 'Internship',
    title: 'Chambers of Advocate Satbir Singh Tanwar',
    role: 'Legal Intern',
    text: 'Assisted with drafting and case management in writ petitions and civil litigation, supporting hearings and the documentation behind them.',
  },
  {
    when: 'Internship',
    title: 'Naginder Benipal',
    role: 'Intern',
    text: 'Legal research and case preparation across civil and criminal litigation and arbitration, with early exposure to procedure and court appearances.',
  },
  {
    when: 'Associate',
    title: 'Naginder Benipal',
    role: 'Associate',
    text: 'Litigation support and appearances in Civil, Criminal and Arbitration matters, from preparation through to representation before the courts.',
  },
  {
    when: 'Today',
    title: 'Chambers of Ankit Siwach',
    role: 'Advocate, Delhi High Court',
    text: 'An independent practice appearing in writ petitions, criminal and civil litigation and arbitration matters before the Delhi High Court and the courts of Delhi.',
  },
];

export const practices = [
  {
    slug: 'writ-constitutional',
    n: '01',
    title: 'Writ & Constitutional',
    tag: 'Civil and Criminal Writs',
    image: 'constitution',
    short: 'Writ petitions before the Delhi High Court on fundamental rights and the legality of action taken by public authorities.',
    intro: [
      'When a public authority acts without jurisdiction, ignores natural justice or simply fails to act, Article 226 of the Constitution of India allows the High Court to step in. Ankit Siwach appears in writ petitions before the Delhi High Court in both civil and criminal contexts.',
      'Writ practice rewards precision. The petition has to show the right that is affected, the action or inaction that offends it and the exact relief that will put it right, and it has to do so before delay becomes a ground to refuse relief.',
    ],
    covers: ['Writ petitions (civil)', 'Writ petitions (criminal)', 'Challenges to administrative orders', 'Fundamental rights questions', 'Counter-affidavits and rejoinders', 'Intra-court appeals'],
    statutes: ['Constitution of India, Articles 14, 21, 226 and 227', 'Delhi High Court Rules', 'Rules and notifications of the authority concerned'],
    steps: [
      ['Maintainability', 'Is the respondent a public authority? Is there an equally effective alternative remedy? Has there been delay? These questions are answered before anything else.'],
      ['The petition', 'Facts, grounds and relief set out so a bench can see the illegality in the first reading.'],
      ['Notice and interim relief', 'Notice to the respondents, and interim protection where the urgency justifies it.'],
      ['Pleadings', 'Counter-affidavits and rejoinders that keep the record complete and focused.'],
      ['Final hearing', 'Arguments, judgment, and advice on compliance or appeal.'],
    ],
    bring: ['The order, notice or action being challenged', 'Representations made to the authority', 'Rules, circulars or notifications relied on', 'Correspondence with the department', 'A short chronology with dates'],
    faqs: [
      ['When can I file a writ petition?', 'Generally where a public authority has acted unlawfully or failed to perform a legal duty and there is no equally effective alternative remedy. Delay can be fatal, so it helps to act early.'],
      ['Can a writ be filed against a private company?', 'Only in limited situations, where the body performs a public function or public duty. Most private disputes belong in the civil courts.'],
      ['What if an alternative remedy exists?', 'The High Court usually expects it to be used first, but it can still hear a writ where fundamental rights are being enforced, natural justice has been violated, the order is wholly without jurisdiction or the validity of a law is challenged.'],
    ],
  },
  {
    slug: 'criminal-litigation',
    n: '02',
    title: 'Criminal Litigation',
    tag: 'Petitions, complaints, quashing',
    image: 'justice-statue',
    short: 'Criminal miscellaneous matters, quashing and review petitions before the Delhi High Court, and complaint cases before the District Courts.',
    intro: [
      'A criminal case affects liberty, reputation and livelihood at the same time, and the early steps often decide the course of everything that follows. Ankit Siwach handles criminal miscellaneous matters, review petitions and quashing applications before the Delhi High Court, and complaint cases before the Chief Metropolitan Magistrate in the District Courts.',
      'The work engages the new criminal codes, the Bharatiya Nyaya Sanhita, 2023, the Bharatiya Nagarik Suraksha Sanhita, 2023 and the Bharatiya Sakshya Adhiniyam, 2023, read alongside the older codes that continue to govern matters begun before they came into force.',
    ],
    covers: ['Quashing petitions in the High Court', 'Criminal miscellaneous applications', 'Review petitions', 'Complaint cases', 'Bail and protection from arrest', 'Revisions and appeals'],
    statutes: ['Bharatiya Nyaya Sanhita, 2023', 'Bharatiya Nagarik Suraksha Sanhita, 2023', 'Bharatiya Sakshya Adhiniyam, 2023', 'Code of Criminal Procedure, 1973 (earlier matters)'],
    steps: [
      ['Read the record', 'The FIR, complaint or summons, read with you line by line, to identify the immediate exposure.'],
      ['Urgent protection', 'Bail or protection applications where liberty is at stake.'],
      ['Choose the remedy', 'Quashing, discharge or trial defence, decided on the strength of the record rather than habit.'],
      ['Hearings', 'Notice to the State or complainant, status reports, arguments.'],
      ['Orders and next steps', 'The order explained plainly, with advice on revision or appeal where it is warranted.'],
    ],
    bring: ['FIR, complaint or summons', 'Any notice received from the police', 'Your own timeline of events', 'Documents and messages you rely on', 'Details of earlier proceedings'],
    faqs: [
      ['When can the High Court quash a criminal case?', 'In limited situations: for example where the allegations, even if accepted, disclose no offence, where the proceedings are an abuse of process, or where a largely private dispute has been genuinely settled. Each case turns on its own record.'],
      ['Do the new criminal laws apply to my case?', 'The new codes took effect on 1 July 2024. Investigations and proceedings that began earlier can continue under the older codes in many respects, so which law governs is checked at the start.'],
      ['Should I reply to a police notice?', 'Yes, with advice. A notice usually has a deadline, and what is said in reply can matter later.'],
    ],
  },
  {
    slug: 'civil-litigation',
    n: '03',
    title: 'Civil Litigation',
    tag: 'Suits, appeals, applications',
    image: 'law-library',
    short: 'Original suits, first appeals and civil petitions before the District Courts and the Delhi High Court.',
    intro: [
      'Civil disputes are usually decided long before final arguments, by the pleadings, by limitation and by what the documents can prove. Ankit Siwach appears in original suits, first appeals and original applications before the District Courts and the Delhi High Court, and in miscellaneous civil petitions before the High Court.',
      'The work draws on the Code of Civil Procedure, 1908, the Limitation Act, 1963 and the Indian Contract Act, 1872, the framework within which most contractual and civil disputes are resolved.',
    ],
    covers: ['Original suits and written statements', 'First appeals', 'Civil miscellaneous petitions', 'Injunctions and interim relief', 'Contract disputes', 'Limitation and maintainability'],
    statutes: ['Code of Civil Procedure, 1908', 'Limitation Act, 1963', 'Indian Contract Act, 1872', 'Specific Relief Act, 1963'],
    steps: [
      ['Assess', 'Documents, limitation and the correct court, checked before anything is filed.'],
      ['Plead', 'A plaint, written statement or appeal that frames the dispute on your terms.'],
      ['Protect', 'Interim relief sought or opposed where the situation calls for it.'],
      ['Prove', 'Evidence, witnesses and final arguments.'],
      ['Enforce', 'Execution of a decree, or appeal where the law allows it.'],
    ],
    bring: ['Agreements, correspondence and invoices', 'Any legal notice sent or received', 'Earlier pleadings and orders', 'A short chronology of the dispute', 'Title documents in property matters'],
    faqs: [
      ['How long do I have to file a civil suit?', 'It depends on the claim. The Limitation Act, 1963 sets different periods, commonly three years for many contract and money claims, so checking limitation early is essential.'],
      ['What is a first appeal?', 'An appeal against a decree of a trial court, in which the appellate court can look again at both the facts and the law.'],
      ['Can I get an injunction quickly?', 'Courts can grant urgent interim relief where there is a prima facie case, the balance of convenience favours it and irreparable harm would otherwise follow.'],
    ],
  },
  {
    slug: 'arbitration',
    n: '04',
    title: 'Arbitration',
    tag: 'Petitions and applications',
    image: 'as-library',
    short: 'Arbitration petitions and original miscellaneous petitions before the Delhi High Court under the Arbitration and Conciliation Act, 1996.',
    intro: [
      'Arbitration is meant to be faster and more private than a suit, but it still depends on the courts at critical points: to appoint an arbitrator, to protect assets before or during the reference, and to enforce or set aside the award. Ankit Siwach represents parties in arbitration cases, petitions and original miscellaneous petitions before the Delhi High Court.',
      'Most of these applications run on strict statutory timelines under the Arbitration and Conciliation Act, 1996, and some of those deadlines cannot be extended at all.',
    ],
    covers: ['Appointment of arbitrators (Section 11)', 'Interim measures (Section 9)', 'Challenges to awards (Section 34)', 'Enforcement of awards (Section 36)', 'Appeals (Section 37)', 'Original miscellaneous petitions'],
    statutes: ['Arbitration and Conciliation Act, 1996', 'Code of Civil Procedure, 1908', 'Limitation Act, 1963'],
    steps: [
      ['The clause', 'Reading the arbitration agreement: seat, venue, the procedure for appointment and any pre-arbitration steps.'],
      ['Protect early', 'Interim measures under Section 9 where assets or evidence are at risk.'],
      ['Constitute the tribunal', 'Appointment by agreement, or by the High Court under Section 11.'],
      ['The award', 'Enforcement under Section 36, or a challenge under Section 34 within the statutory limit.'],
      ['Appeal', 'Appeals under Section 37 where the Act allows them.'],
    ],
    bring: ['The contract with the arbitration clause', 'Notices exchanged between the parties', 'The award, if one has been made, and the date you received it', 'Correspondence on the dispute', 'Any orders already passed'],
    faqs: [
      ['How long do I have to challenge an award?', 'Three months from receiving the award, extendable by up to 30 days for sufficient cause, but not beyond that. Section 5 of the Limitation Act does not apply to stretch it further.'],
      ['Does filing a challenge stop enforcement?', 'Not automatically. Since the 2015 amendment, enforcement is stayed only if the court grants a stay on a separate application, usually on conditions.'],
      ['Can the court help before the arbitration starts?', 'Yes. Interim measures can be sought under Section 9 before, during or after the arbitral proceedings, subject to the conditions in the Act.'],
    ],
  },
];

export const homeFaqs = [
  ['Which courts does Ankit Siwach appear before?', 'Primarily the Delhi High Court, along with the District Courts, where he handles complaint cases before the Chief Metropolitan Magistrate. The chambers also handles matters before the Supreme Court.'],
  ['What kind of matters does the chambers take on?', 'Writ petitions, criminal litigation including quashing petitions, civil suits and appeals, and arbitration petitions under the Arbitration and Conciliation Act, 1996.'],
  ['I have received a police notice. What should I do first?', 'Keep the notice, note its deadline and seek advice before responding. Bring any FIR, complaint or earlier correspondence to the first conversation.'],
  ['Can you challenge an arbitral award for me?', 'A challenge under Section 34 has a strict time limit: three months from receipt of the award, plus at most 30 days for sufficient cause. Reach out as soon as the award is received.'],
  ['Is my first conversation confidential?', 'Yes. Communications made to seek legal advice are protected, and every enquiry is treated in strict confidence.'],
  ['How do I book a consultation?', 'Use the enquiry form on the contact page, or reach out on LinkedIn, with a short description of the matter and any urgent dates.'],
];

// Blog posts live in BLOG/*.md and are read by scripts/blog.mjs.
export const blogMeta = {
  'quashing-after-settlement-section-528-bnss': {
    order: 1,
    tags: ['Delhi High Court', 'Bharatiya Nagarik Suraksha Sanhita', 'Section 528', 'Quashing'],
    image: 'justice-statue',
    areas: ['criminal-litigation'],
  },
  'challenging-an-arbitral-award-the-section-34-clock': {
    order: 2,
    tags: ['Supreme Court of India', 'Arbitration and Conciliation Act', 'Section 34', 'Limitation'],
    image: 'as-library',
    areas: ['arbitration', 'civil-litigation'],
  },
  'writs-and-the-alternative-remedy-rule': {
    order: 3,
    tags: ['Supreme Court of India', 'Constitution of India', 'Article 226', 'Alternative Remedy'],
    image: 'constitution',
    areas: ['writ-constitutional'],
  },
};

// Third-party images that need a credit (shown in the footer of every page).
export const credits = [
  ['Lady Justice statue', 'DP Singh Bhullar', 'https://commons.wikimedia.org/wiki/File:Close-up_of_Lady_Justice_statue_holding_scales,_symbolizing_justice_and_fairness.jpg', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
];
