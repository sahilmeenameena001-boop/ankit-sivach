// Generates every HTML page from src/content.mjs and BLOG/*.md. Run: npm run pages (runs before dev/build).
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, journey, practices, homeFaqs, blogMeta, credits } from '../src/content.mjs';
import { AS, AS_CUTS, DISPLAY, DISPLAY_VIEWBOX, WORDMARK, WORDMARK_VIEWBOX, CHAMBERS, CHAMBERS_VIEWBOX } from '../src/marks.js';
import { loadArticles } from './blog.mjs';
import { loadInstagram } from './instagram.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const articles = loadArticles(join(root, 'BLOG'), blogMeta);
// Instagram posts for the Blogs page, from BLOG/instagram-embeds.txt, in file order.
const instaPosts = loadInstagram(join(root, 'BLOG', 'instagram-embeds.txt'));
const SITE_URL = site.url.replace(/\/$/, '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------- Marks & lettering ----------
let maskId = 0;
const mark = (cls = '') => {
  const id = `ascut${++maskId}`;
  return `<svg class="mark ${cls}" viewBox="0 0 60 60" aria-hidden="true"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="100" height="100"><rect x="-20" y="-20" width="100" height="100" fill="#fff"/><path class="mark-cuts" fill="#000" d="${AS_CUTS}"/></mask></defs><path class="mark-path" mask="url(#${id})" d="${AS}"/></svg>`;
};
const glyphSvg = (cls, vb, glyphs, label) =>
  `<svg class="${cls}" viewBox="${vb}" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}>${glyphs.map((d) => `<path class="gl" d="${d}"/>`).join('')}</svg>`;
const wordmark = () => glyphSvg('wm-name', WORDMARK_VIEWBOX, WORDMARK, site.name);
const chambers = () => glyphSvg('wm-chambers', CHAMBERS_VIEWBOX, CHAMBERS, 'Chambers of');
const lockup = () => `<span class="lockup">${mark('lk-mark')}<span class="lk-text">${chambers()}${wordmark()}</span></span>`;
const display = (cls = '') => glyphSvg(`display ${cls}`, DISPLAY_VIEWBOX, DISPLAY, site.name);

const img = (name, alt, cls = '', eager = false) =>
  `<img class="${cls}" src="/images/${name}.webp" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
const arrow = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>`;
const arrowUp = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>`;
const icons = {
  linkedin: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3 7l9 6 9-6"/></svg>',
  instagram: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5v.01"/></svg>',
  seal: '<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/></svg>',
};

// ---------- Chrome ----------
const nav = [
  ['Home', '/'],
  ['The Advocate', '/about/'],
  ['Practice', '/practice-areas/'],
  ['Insights', '/insights/'],
  ['Blogs', '/blogs/'],
  ['Contact', '/contact/'],
];

const header = (active) => `
<header class="site-header" data-header>
  <a class="brand" href="/" data-logo aria-label="${esc(site.firm)}, home">${lockup()}</a>
  <nav class="nav" aria-label="Primary">
    <ul>${nav.map(([l, h]) => `<li><a href="${h}"${active === h ? ' aria-current="page"' : ''} data-scramble-hover>${l}</a></li>`).join('')}</ul>
  </nav>
  <a class="btn btn-copper btn-sm header-cta magnetic" href="/contact/"><span>Consult</span>${arrowUp}</a>
  <button class="menu-btn" data-menu-btn aria-label="Open menu" aria-expanded="false"><span></span><span></span></button>
</header>
<div class="menu" data-menu aria-hidden="true">
  <div class="menu-bg"></div>
  <nav class="menu-inner">
    <ol>${nav.map(([l, h], i) => `<li><a href="${h}"><small>0${i + 1}</small><span>${l}</span></a></li>`).join('')}</ol>
    <div class="menu-foot">
      <p>${esc(site.firm)} · ${site.city}</p>
      <a href="${site.linkedin}" target="_blank" rel="noopener">LinkedIn ${arrowUp}</a>
    </div>
  </nav>
</div>`;

const contactLines = () =>
  [
    `<li>${icons.pin}<span>${site.address ? esc(site.address) : `${site.city} · Delhi High Court`}</span></li>`,
    site.phone && `<li>${icons.phone}<a href="tel:${site.phone.replace(/\s/g, '')}">${esc(site.phone)}</a></li>`,
    site.email && `<li>${icons.mail}<a href="mailto:${site.email}">${esc(site.email)}</a></li>`,
    `<li>${icons.linkedin}<a href="${site.linkedin}" target="_blank" rel="noopener">LinkedIn profile</a></li>`,
    `<li>${icons.instagram}<a href="${site.instagram}" target="_blank" rel="noopener">Instagram profile</a></li>`,
  ]
    .filter(Boolean)
    .join('');

const footer = () => `
<section class="cta" data-dark>
  <div class="wrap cta-inner">
    <span class="eyebrow eyebrow-light" data-scramble>Begin here</span>
    <h2 class="cta-title" data-words>Begin with a <em>conversation.</em></h2>
    <p class="cta-text" data-reveal>Tell us briefly what you are facing and any dates that cannot be missed. Every enquiry is read personally and kept in confidence.</p>
    <a class="orbit magnetic" href="/contact/" aria-label="Contact the chambers">
      <svg class="orbit-ring" viewBox="0 0 200 200" aria-hidden="true"><defs><path id="orbit-c" d="M100 100 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0"/></defs><text><textPath href="#orbit-c">CONTACT THE CHAMBERS · CONTACT THE CHAMBERS · </textPath></text></svg>
      <span class="orbit-core">${arrowUp}</span>
    </a>
  </div>
</section>
<footer class="footer">
  <div class="wrap">
    <div class="footer-top">
      <a class="footer-mark" href="/" data-logo aria-label="${esc(site.firm)}">${mark()}</a>
      <div class="footer-cols">
        <div><h4>Navigate</h4><ul>${nav.map(([l, h]) => `<li><a href="${h}">${l}</a></li>`).join('')}</ul></div>
        <div><h4>Practice</h4><ul>${practices.map((p) => `<li><a href="/practice-areas/${p.slug}/">${p.title}</a></li>`).join('')}</ul></div>
        <div><h4>Reach</h4><ul class="footer-contact">${contactLines()}</ul></div>
      </div>
    </div>
    <div class="footer-lockup">${lockup()}</div>
    <div class="disclaimer-note">
      <span>${icons.seal}</span>
      <p><strong>Bar Council of India rules:</strong> advocates may not solicit work or advertise. This website provides information about ${esc(site.name)} and the areas of practice at the visitor's own request. Nothing here is legal advice, and visiting it does not create an advocate–client relationship.</p>
    </div>
    <div class="footer-bottom">
      <span>© ${new Date().getFullYear()} ${esc(site.firm)}</span>
      <span class="credits">${[...credits.map(([what, who, src, lic, licUrl]) => `${what}: <a href="${src}" target="_blank" rel="noopener">${who}</a>, <a href="${licUrl}" target="_blank" rel="noopener">${lic}</a>`), 'Constitution of India image: public domain'].join(' · ')}</span>
    </div>
  </div>
</footer>`;

const chrome = () => `
<div class="loader" data-loader aria-hidden="true">
  <div class="loader-cols">${'<span></span>'.repeat(6)}</div>
  <div class="loader-center">
    <svg class="loader-mark" viewBox="0 0 60 60"><path data-loader-path d="${AS}"/></svg>
    <div class="loader-lockup">${chambers()}${wordmark()}</div>
    <span class="loader-count" data-loader-count>000</span>
  </div>
</div>
<div class="shutters" data-shutters aria-hidden="true">${'<span></span>'.repeat(6)}<div class="shutters-mark">${mark()}</div></div>
<div class="cursor" data-cursor aria-hidden="true"><span class="cursor-ring"></span><span class="cursor-dot"></span><span class="cursor-label" data-cursor-label></span></div>
<div class="disclaimer" data-disclaimer role="dialog" aria-modal="true" aria-labelledby="disc-h" hidden>
  <div class="disclaimer-card">
    ${mark('disc-mark')}
    <span class="eyebrow">Before you continue</span>
    <h2 id="disc-h">Disclaimer</h2>
    <p>The Bar Council of India does not permit advocates to solicit work or advertise. By choosing “I agree”, you confirm that:</p>
    <ul>
      <li>you are seeking information about ${esc(site.name)} of your own accord, without any solicitation, advertisement or inducement;</li>
      <li>the content of this website is for information only and is not legal advice;</li>
      <li>using this website, or contacting the chambers through it, does not create an advocate–client relationship.</li>
    </ul>
    <div class="disclaimer-actions">
      <button class="btn btn-teal" data-disclaimer-agree><span>I agree</span>${arrow}</button>
      <a class="btn-text" href="https://www.google.com">Leave site</a>
    </div>
  </div>
</div>`;

// ---------- Sentence case with capitalised legal names ----------
// Body text stays in sentence case; names of practice areas, courts and Acts start with capitals.
const LEGAL_NAMES = [
  // practice areas (combined phrases first so both halves are capitalised)
  'criminal and civil litigation', 'civil and criminal litigation', 'criminal and civil petitions', 'civil and criminal petitions',
  'civil and criminal writs', 'criminal and civil writs', 'civil and criminal writ petitions',
  'arbitration and alternative dispute resolution', 'alternative dispute resolution', 'arbitration petitions', 'arbitration',
  'criminal litigation', 'criminal law', 'criminal justice', 'criminal petitions', 'criminal writs', 'quashing petitions', 'quashing applications',
  'civil litigation', 'civil and miscellaneous litigation', 'civil petitions', 'civil writs', 'civil disputes', 'civil suits', 'original suits', 'first appeals',
  'writ and constitutional matters', 'writ and constitutional', 'writ petitions', 'writ petition', 'writs', 'constitutional law', 'public law', 'contract law',
  // courts and Acts (proper names)
  'arbitration and conciliation act', 'supreme court', 'high court', 'district and sessions judge', 'district and sessions courts', 'district courts',
  'chief metropolitan magistrate', 'tis hazari courts', 'tis hazari court', 'arbitral tribunal',
];
const SMALL = new Set(['and', 'of', 'the']);
const canonical = (phrase) => phrase.split(' ').map((w, i) => (i && SMALL.has(w) ? w : w[0].toUpperCase() + w.slice(1))).join(' ');
const NAME_RE = new RegExp(
  String.raw`\b(` + [...LEGAL_NAMES].sort((a, b) => b.length - a.length).map((t) => t.replace(/ /g, String.raw`\s+`)).join('|') + String.raw`)\b`,
  'gi'
);
const capitaliseLegalNames = (html) =>
  html.replace(/<(p|li|td|blockquote)(\s[^>]*)?>([\s\S]*?)<\/\1>/g, (all, tag, attrs = '', inner) =>
    `<${tag}${attrs}>${inner
      .split(/(<[^>]+>)/)
      .map((part) => (part.startsWith('<') ? part : part.replace(NAME_RE, (m) => canonical(m.toLowerCase().replace(/\s+/g, ' ')))))
      .join('')}</${tag}>`
  );

function layout({ title, description, active, body, bodyClass = '' }) {
  return capitaliseLegalNames(`<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#20282b">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:image" content="${SITE_URL}/images/as-robes.webp">
<!--seo-url-->
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<script>(function(d,s){d.classList.add('js');try{if(!s.getItem('as-loaded'))d.classList.add('first-visit');if(s.getItem('as-leave'))d.classList.add('arriving');}catch(e){}})(document.documentElement,sessionStorage)</script>
<script type="module" src="/src/main.js"></script>
</head>
<body class="${bodyClass}">
${chrome()}
${header(active)}
<div id="smooth-wrapper"><div id="smooth-content">
<main id="main">
${body}
</main>
${footer()}
</div></div>
</body>
</html>
`);
}

// ---------- Blocks ----------
const eyebrow = (t, light = false) => `<span class="eyebrow${light ? ' eyebrow-light' : ''}" data-scramble>${t}</span>`;

const pageHero = ({ kicker, title, text, image, crumbs }) => `
<section class="page-hero" data-dark>
  <div class="page-hero-media"><div class="ph-img" data-speed="0.82">${img(image, '', '', true)}</div></div>
  <div class="page-hero-shade"></div>
  <div class="wrap page-hero-inner">
    <nav class="crumbs" aria-label="Breadcrumb" data-reveal>${crumbs.map(([l, h]) => (h ? `<a href="${h}">${l}</a>` : `<span>${l}</span>`)).join('<i>/</i>')}</nav>
    ${eyebrow(kicker, true)}
    <h1 class="ph-title" data-chars>${title}</h1>
    ${text ? `<p class="ph-text" data-reveal>${text}</p>` : ''}
  </div>
</section>`;

const faqList = (faqs) =>
  `<div class="faq-list" data-accordion>${faqs
    .map(
      ([q, a], i) => `
    <div class="faq-item">
      <button class="faq-q" aria-expanded="false"><span class="faq-n">${String(i + 1).padStart(2, '0')}</span><span>${q}</span><i aria-hidden="true"></i></button>
      <div class="faq-a"><div><p>${a}</p></div></div>
    </div>`
    )
    .join('')}</div>`;

const insightCard = (a) => `
  <a class="post-card" href="/insights/${a.slug}/" data-cursor="Read">
    <div class="post-media"><div class="post-img">${img(a.image, '')}</div></div>
    <div class="post-meta"><span>§ ${a.tags[2]}</span>${a.years ? `<span>${a.years}</span>` : ''}</div>
    <h3>${esc(a.title)}</h3>
    <p>${a.excerpt}</p>
    <span class="link-arrow">Read ${arrow}</span>
  </a>`;

const enquiryForm = () => `
<form class="enquiry" data-enquiry ${site.formEndpoint ? `action="${site.formEndpoint}" method="POST"` : ''} novalidate>
  <div class="field-row">
    <label class="field"><input name="name" required placeholder=" " autocomplete="name"><span>Full name</span></label>
    <label class="field"><input name="phone" type="tel" required placeholder=" " autocomplete="tel"><span>Mobile number</span></label>
  </div>
  <label class="field"><input name="email" type="email" placeholder=" " autocomplete="email"><span>Email address</span></label>
  <fieldset class="chips-field">
    <legend>Nature of the matter</legend>
    <div class="chips">${[...practices.map((p) => p.title), 'Something else']
      .map((t, i) => `<label class="chip"><input type="radio" name="matter" value="${esc(t)}"${i === 0 ? ' required' : ''}><span>${t}</span></label>`)
      .join('')}</div>
  </fieldset>
  <label class="field"><textarea name="message" rows="4" placeholder=" "></textarea><span>A few lines about the matter</span></label>
  <label class="consent"><input type="checkbox" required><span>I understand that sending this enquiry does not create an advocate–client relationship.</span></label>
  <button class="btn btn-teal magnetic" type="submit"><span>Send enquiry</span>${arrow}</button>
  <p class="form-status" data-form-status role="status"></p>
</form>`;

// ---------- Pages ----------
function home() {
  const body = `
<section class="hero" data-dark data-hero>
  <div class="hero-sticky">
    <canvas class="hero-ink" data-ink aria-hidden="true"></canvas>
    <div class="hero-grain" aria-hidden="true"></div>
    <div class="hero-content">
      <p class="hero-kicker" data-hero-in><span data-scramble-loop='["Advocate · Delhi High Court","Writs · Criminal · Civil · Arbitration","New Delhi"]'>Advocate · Delhi High Court</span></p>
      <h1 class="hero-name" data-hero-name>${display()}</h1>
      <div class="hero-foot" data-hero-in>
        <p class="hero-line">A litigation practice before the Delhi High Court and the courts of Delhi, in <em>Writs</em>, <em>Criminal</em> and <em>Civil</em> matters, and <em>Arbitration</em>.</p>
        <a class="btn btn-copper magnetic" href="/contact/"><span>Begin a consultation</span>${arrowUp}</a>
      </div>
    </div>
    <div class="hero-window" data-hero-window>
      <div class="hw-img">${img('as-chamber', 'Ankit Siwach at his desk in chambers', '', true)}</div>
      <div class="hw-caption" data-hero-caption>
        <span class="eyebrow eyebrow-light">Inside the chambers</span>
        <p>Every brief begins the same way: read everything, choose the right remedy, and keep the client informed at each step.</p>
      </div>
    </div>
    <div class="hero-scroll" data-hero-in aria-hidden="true"><span>Scroll</span><i></i></div>
  </div>
</section>

<section class="section statement">
  <div class="wrap statement-grid">
    <div class="statement-side">
      ${eyebrow('The chambers')}
      <div class="statement-photo"><div class="img-frame" data-color-reveal>${img('as-meeting', 'Ankit Siwach in a meeting')}</div></div>
    </div>
    <div>
      <p class="statement-text" data-scrub-words>${esc(site.name)} appears before the Delhi High Court in writ petitions, criminal and civil litigation and arbitration. The chambers work on a simple discipline: understand the facts completely, choose the remedy that fits the outcome the client needs, and explain every step in plain language.</p>
      <div class="statement-foot" data-reveal>
        <a class="link-arrow" href="/about/">Meet the advocate ${arrow}</a>
        <span class="statement-note">${site.education.degree} · ${site.education.school}</span>
      </div>
    </div>
  </div>
</section>

<section class="section practice-stack-section">
  <div class="wrap">
    <div class="head-split">
      <div>${eyebrow('Areas of practice')}<h2 data-words>Four areas. <em>One standard</em> of preparation.</h2></div>
      <p class="muted" data-reveal>Each area has its own procedure, deadlines and pitfalls. What stays the same is the care taken over the record.</p>
    </div>
    <div class="stack" data-stack>
      ${practices
        .map(
          (p, i) => `
      <article class="stack-card tone-${i % 4}" data-stack-card style="--i:${i}">
        <div class="sc-text">
          <span class="sc-n">${p.n}</span>
          <span class="sc-tag">${p.tag}</span>
          <h3>${p.title}</h3>
          <p>${p.short}</p>
          <ul>${p.covers.slice(0, 4).map((c) => `<li>${c}</li>`).join('')}</ul>
          <a class="btn btn-outline" href="/practice-areas/${p.slug}/"><span>Explore ${p.title}</span>${arrow}</a>
        </div>
        <div class="sc-media"><div class="sc-img" data-color-reveal>${img(p.image, '')}</div></div>
        <span class="sc-shade" aria-hidden="true"></span>
      </article>`
        )
        .join('')}
    </div>
  </div>
</section>

<section class="section values" data-dark>
  <div class="wrap">
    ${eyebrow('What the chambers stand on', true)}
    <div class="values-list">
      ${site.values
        .map(
          ([w, d], i) => `
      <div class="value-row">
        <span class="value-n">0${i + 1}</span>
        <h3 class="value-word" data-fill-text>${w}</h3>
        <p class="value-desc" data-reveal>${d}</p>
      </div>`
        )
        .join('')}
    </div>
  </div>
</section>

<section class="section courts">
  <div class="wrap courts-grid">
    <div class="courts-head">
      ${eyebrow('Where he appears')}
      <h2 data-words>The courts of <em>Delhi.</em></h2>
      <p class="muted" data-reveal>From the Supreme Court to the Delhi High Court, each forum has its own practice. Knowing it matters as much as knowing the law.</p>
    </div>
    <ol class="court-list">
      ${site.courts
        .map(
          ([c, d], i) => `
      <li class="court-row" data-reveal>
        <span class="court-n">0${i + 1}</span>
        <div><h3 data-scramble-hover>${c}</h3><p>${d}</p></div>
        ${arrow}
      </li>`
        )
        .join('')}
    </ol>
  </div>
</section>

<section class="portrait-band" data-dark>
  <div class="pb-img" data-speed="0.75">${img('as-railing', 'Ankit Siwach')}</div>
  <div class="pb-shade"></div>
  <div class="wrap pb-inner">
    <p class="pb-quote" data-words><span>Candid advice.</span> <span><em>Careful</em> preparation.</span> <span>Complete confidentiality.</span></p>
    <a class="link-arrow light" href="/about/" data-reveal>The advocate ${arrow}</a>
  </div>
</section>

<section class="section insights-rail">
  <div class="wrap">
    <div class="head-split">
      <div>${eyebrow('Insights')}<h2 data-words>Notes from the <em>chambers</em></h2></div>
      <a class="link-arrow" href="/insights/" data-reveal>All insights ${arrow}</a>
    </div>
  </div>
  <div class="rail" data-rail data-cursor="Drag">
    <div class="rail-track" data-rail-track>${articles.map(insightCard).join('')}</div>
  </div>
</section>

<section class="section faq">
  <div class="wrap faq-grid">
    <div>${eyebrow('Questions')}<h2 data-words>Often <em>asked</em></h2><p class="muted" data-reveal>Short answers to start with. Every matter is different, so treat these as general information.</p></div>
    ${faqList(homeFaqs)}
  </div>
</section>`;
  return layout({
    title: `${site.firm} | Advocate, Delhi High Court`,
    description: `${site.firm}: writ petitions, criminal and civil litigation and arbitration before the Delhi High Court and the courts of Delhi.`,
    active: '/',
    body,
    bodyClass: 'page-home',
  });
}

function about() {
  const body = `
<section class="about-hero" data-dark>
  <div class="wrap about-hero-grid">
    <div class="ah-copy">
      <nav class="crumbs" aria-label="Breadcrumb" data-reveal><a href="/">Home</a><i>/</i><span>The Advocate</span></nav>
      ${eyebrow('The advocate', true)}
      <h1 class="ph-title" data-chars>${esc(site.name)}</h1>
      <p class="ph-text" data-reveal>An advocate practising before the Delhi High Court and the courts of Delhi, in writ petitions, criminal and civil litigation and arbitration. Trained at Symbiosis Law School, Noida.</p>
      <div class="ah-tags" data-reveal>${['Arbitration', 'Civil', 'Criminal', 'Writs'].map((t) => `<span>${t}</span>`).join('')}</div>
    </div>
    <div class="ah-photo"><div class="img-frame tall" data-color-reveal>${img('as-railing', 'Portrait of Ankit Siwach', '', true)}</div></div>
  </div>
</section>

<section class="section profile">
  <div class="wrap profile-grid">
    <div>${eyebrow('Profile')}<h2 data-words>Arbitration. Civil. <em>Criminal. Writs.</em></h2></div>
    <div class="profile-text">
      <p data-reveal>${esc(site.name)} practises across arbitration and alternative dispute resolution, civil litigation, criminal law, and writ and constitutional matters. The practice covers contentious and non-contentious work, with appearances primarily before the Delhi High Court.</p>
      <p data-reveal>In the High Court, the work spans civil and criminal writ petitions, criminal petitions including quashing applications, civil miscellaneous petitions, and arbitration petitions under the Arbitration and Conciliation Act, 1996. In the District Courts, it includes original suits, first appeals and applications, and complaint cases before the Chief Metropolitan Magistrate.</p>
      <p data-reveal>Whatever the forum, a matter moves through the same stages: filing, notice, pleadings, arguments and orders. Clients are kept informed at each one, in plain language, so that every decision they take is an informed one.</p>
    </div>
  </div>
</section>

<section class="section gallery">
  <div class="wrap gallery-grid">
    <div class="g-a"><div class="img-frame" data-color-reveal>${img('as-robes', 'Ankit Siwach in court robes')}</div></div>
    <div class="g-b">
      ${eyebrow('Approach')}
      <h2 data-words>How a brief is <em>handled</em></h2>
      <ol class="approach">
        ${[
          ['Read everything', 'The answer is often in a document nobody looked at twice: a date, a clause, a line in an FIR.'],
          ['Choose the remedy deliberately', 'Writ, suit, quashing petition or arbitration: the right route saves years.'],
          ['Explain, then advise', 'Clients get the reasoning, not just the conclusion.'],
          ['Respect the bench', 'Short notes, clean compilations and precise arguments.'],
        ]
          .map(([t, d], i) => `<li data-reveal><span>0${i + 1}</span><div><h3>${t}</h3><p>${d}</p></div></li>`)
          .join('')}
      </ol>
    </div>
    <div class="g-c"><div class="img-frame" data-color-reveal>${img('as-library', 'Ankit Siwach working in a library')}</div></div>
  </div>
</section>

<section class="section values" data-dark>
  <div class="wrap">
    ${eyebrow('Values', true)}
    <div class="values-list">
      ${site.values.map(([w, d], i) => `<div class="value-row"><span class="value-n">0${i + 1}</span><h3 class="value-word" data-fill-text>${w}</h3><p class="value-desc" data-reveal>${d}</p></div>`).join('')}
    </div>
  </div>
</section>`;
  return layout({
    title: `The Advocate | ${site.firm}`,
    description: `About ${site.name}, advocate practising before the Delhi High Court: education and approach.`,
    active: '/about/',
    body,
  });
}

function practiceIndex() {
  const body = `
${pageHero({
  kicker: 'Practice',
  title: 'Areas of <em>practice</em>',
  text: 'Writ petitions, criminal and civil litigation and arbitration, before the Delhi High Court and the courts of Delhi.',
  image: 'law-library',
  crumbs: [['Home', '/'], ['Practice']],
})}
<section class="section">
  <div class="wrap">
    <div class="view-bar" data-reveal>
      <span class="muted">${practices.length} areas</span>
      <div class="view-toggle" role="group" aria-label="Layout">
        <button class="is-active" data-view="grid">Grid</button><button data-view="list">List</button>
      </div>
    </div>
    <div class="pgrid" data-flip-grid>
      ${practices
        .map(
          (p) => `
      <a class="pcard" href="/practice-areas/${p.slug}/" data-flip-item data-cursor="View">
        <div class="pcard-media"><div class="pcard-img">${img(p.image, '')}</div></div>
        <div class="pcard-body">
          <span class="pcard-n">${p.n}</span>
          <h3>${p.title}</h3>
          <span class="pcard-tag">${p.tag}</span>
          <p>${p.short}</p>
        </div>
        <span class="pcard-arrow">${arrowUp}</span>
      </a>`
        )
        .join('')}
    </div>
  </div>
</section>
<section class="section stages" data-dark>
  <div class="wrap">
    <div class="head-center">${eyebrow('How a matter moves', true)}<h2 data-words>Five stages, <em>every time</em></h2></div>
    <ol class="stage-row">
      ${[
        ['Filing', 'The matter is assessed, drafted and filed, with limitation and the right court checked at the outset.'],
        ['Notice', 'Notice to the State, complainant or respondents, with interim relief sought where urgent.'],
        ['Pleadings', 'Replies, counter-affidavits and status reports that build the record.'],
        ['Arguments', 'The matter is argued on facts and law, supported by precedent and the record.'],
        ['Orders', 'The order explained plainly, followed by compliance, execution or appeal.'],
      ]
        .map(([t, d], i) => `<li data-reveal><span class="stage-n">0${i + 1}</span><h3>${t}</h3><p>${d}</p></li>`)
        .join('')}
    </ol>
  </div>
</section>`;
  return layout({
    title: `Practice | ${site.firm}`,
    description: 'Writ and constitutional matters, criminal litigation, civil litigation and arbitration before the Delhi High Court.',
    active: '/practice-areas/',
    body,
  });
}

function practicePage(p, idx) {
  const next = practices[(idx + 1) % practices.length];
  const related = articles.filter((a) => a.areas.includes(p.slug));
  const body = `
${pageHero({ kicker: `Practice ${p.n}`, title: p.title, text: p.short, image: p.image, crumbs: [['Home', '/'], ['Practice', '/practice-areas/'], [p.title]] })}
<section class="section">
  <div class="wrap detail-grid">
    <div class="detail-main">
      ${eyebrow('Overview')}
      <h2 data-words>${p.tag}</h2>
      ${p.intro.map((t) => `<p data-reveal>${t}</p>`).join('')}
      <h3 class="sub-h" data-reveal>What the work covers</h3>
      <ul class="cover-list">${p.covers.map((c, i) => `<li data-reveal><span>${String(i + 1).padStart(2, '0')}</span>${c}</li>`).join('')}</ul>
    </div>
    <aside class="detail-aside">
      <div class="aside-card" data-reveal><h3>The law involved</h3><ul>${p.statutes.map((s) => `<li>${s}</li>`).join('')}</ul></div>
      <div class="aside-card dark" data-reveal><h3>What to bring</h3><ul>${p.bring.map((s) => `<li>${s}</li>`).join('')}</ul><a class="btn btn-copper btn-sm" href="/contact/"><span>Book a consultation</span>${arrow}</a></div>
    </aside>
  </div>
</section>
<section class="section steps" data-dark>
  <div class="wrap steps-grid">
    <div class="steps-head">${eyebrow('The process', true)}<h2 data-words>How it is <em>approached</em></h2><div class="steps-progress"><span data-steps-bar></span></div></div>
    <ol class="steps-list" data-steps>
      ${p.steps.map(([t, d], i) => `<li class="step" data-step><span class="step-n">0${i + 1}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}
    </ol>
  </div>
</section>
<section class="section faq">
  <div class="wrap faq-grid">
    <div>${eyebrow('Questions')}<h2 data-words>${p.title}: <em>FAQs</em></h2><p class="muted" data-reveal>General information only. Your facts may change the answer.</p></div>
    ${faqList(p.faqs)}
  </div>
</section>
${related.length ? `<section class="section"><div class="wrap"><div class="head-split"><div>${eyebrow('Related insights')}<h2 data-words>Further <em>reading</em></h2></div></div><div class="post-grid">${related.map(insightCard).join('')}</div></div></section>` : ''}
<section class="next-practice">
  <a class="wrap np-link" href="/practice-areas/${next.slug}/" data-cursor="Next">
    <span class="eyebrow">Next practice</span>
    <span class="np-title">${next.title} ${arrow}</span>
    <span class="np-img">${img(next.image, '')}</span>
  </a>
</section>`;
  return layout({ title: `${p.title} | ${site.firm}`, description: p.short, active: '/practice-areas/', body });
}

function insightsIndex() {
  const [first, ...rest] = articles;
  const body = `
${pageHero({
  kicker: 'Insights',
  title: 'Notes from the <em>chambers</em>',
  text: 'Plain-language notes on questions that come up in practice: quashing, arbitral awards and writ petitions.',
  image: 'constitution',
  crumbs: [['Home', '/'], ['Insights']],
})}
<section class="section">
  <div class="wrap">
    <a class="feature" href="/insights/${first.slug}/" data-reveal data-cursor="Read">
      <div class="feature-media"><div class="post-img">${img(first.image, '')}</div></div>
      <div class="feature-body">
        <div class="post-meta"><span>§ ${first.tags[2]}</span>${first.years ? `<span>${first.years}</span>` : ''}<span>${first.read}</span></div>
        <h2>${esc(first.title)}</h2>
        <p>${first.excerpt}</p>
        <span class="link-arrow light">Read ${arrow}</span>
      </div>
    </a>
    <div class="post-grid">${rest.map(insightCard).join('')}</div>
  </div>
</section>`;
  return layout({ title: `Insights | ${site.firm}`, description: 'Notes on quashing, arbitral awards and writ petitions.', active: '/insights/', body });
}

function articlePage(a) {
  const others = articles.filter((o) => o.slug !== a.slug).slice(0, 3);
  const toc = [...a.sections.map((s) => [s.id, s.h]), ...(a.faqs.length ? [['faqs', 'Frequently Asked Questions']] : []), ...(a.takeaways.length ? [['key-takeaways', 'Key Takeaways']] : [])];
  const body = `
<section class="article-hero" data-dark>
  <div class="wrap article-hero-inner">
    <nav class="crumbs" aria-label="Breadcrumb" data-reveal><a href="/">Home</a><i>/</i><a href="/insights/">Insights</a><i>/</i><span>Article</span></nav>
    <div class="tag-row" data-reveal>${a.tags.map((t) => `<span>${t}</span>`).join('')}</div>
    <h1 data-words>${esc(a.title)}</h1>
    <p class="ph-text" data-reveal>${a.excerpt}</p>
    <div class="byline" data-reveal>${img('as-face', '')}<div><strong>${esc(site.name)}</strong><span>Advocate · ${a.read}</span></div></div>
  </div>
</section>
<div class="article-cover wrap"><div class="img-frame wide" data-color-reveal>${img(a.image, '')}</div></div>
<section class="section article-section">
  <div class="wrap article-grid">
    <aside class="toc" data-toc><span class="toc-title">On this page</span><ol>${toc.map(([id, h]) => `<li><a href="#${id}">${h}</a></li>`).join('')}</ol></aside>
    <article class="prose">
      ${a.quote ? `<blockquote class="art-quote">${a.quote}</blockquote>` : ''}
      ${a.sections.map((s) => `<section class="art-sec" id="${s.id}"><h2>${s.h}</h2>${s.html}</section>`).join('')}
      ${a.faqs.length ? `<section class="art-sec" id="faqs"><h2>Frequently Asked Questions</h2>${faqList(a.faqs)}</section>` : ''}
      ${a.takeaways.length ? `<section class="art-sec" id="key-takeaways"><h2>Key Takeaways</h2><div class="takeaways">${a.takeaways.map(([t, d], i) => `<div class="takeaway"><span>0${i + 1}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</div></section>` : ''}
      <p class="art-note">This article is general information, not legal advice. It reflects the law as understood when written; check the current position before acting. It is not advertising or solicitation of work, and reading it does not create an advocate–client relationship.</p>
      <a class="link-arrow" href="/insights/">${arrow} Back to insights</a>
    </article>
  </div>
</section>
${others.length ? `<section class="section"><div class="wrap"><div class="head-split"><div>${eyebrow('Keep reading')}<h2 data-words>More <em>insights</em></h2></div></div><div class="post-grid">${others.map(insightCard).join('')}</div></div></section>` : ''}`;
  return layout({ title: `${a.title} | ${site.firm}`, description: a.excerpt.replace(/<[^>]+>/g, ''), active: '/insights/', body, bodyClass: 'page-article' });
}

function contact() {
  const body = `
${pageHero({
  kicker: 'Contact',
  title: 'Begin with a <em>conversation</em>',
  text: 'Tell us briefly what you are facing and any urgent dates. Every enquiry is read personally and kept in strict confidence.',
  image: 'as-chamber',
  crumbs: [['Home', '/'], ['Contact']],
})}
<section class="section contact">
  <div class="wrap contact-grid">
    <div class="contact-info">
      ${eyebrow('Reach the chambers')}
      <h2 data-words>Write to <em>us</em></h2>
      <p class="muted" data-reveal>Share the nature of the matter, the court involved if any, and the next date or deadline. Please do not send original documents.</p>
      <ul class="contact-list" data-reveal>${contactLines()}</ul>
      <div class="contact-courts" data-reveal>${site.courts.map(([c]) => `<span>${c}</span>`).join('')}</div>
    </div>
    <div class="contact-form" data-reveal>${enquiryForm()}</div>
  </div>
</section>
<section class="section faq">
  <div class="wrap faq-grid">
    <div>${eyebrow('Before you write')}<h2 data-words>Good to <em>know</em></h2></div>
    ${faqList([
      ['Does contacting the chambers create an advocate–client relationship?', 'No. A relationship begins only once the chambers agree to act for you and confirm it in writing.'],
      ['Are urgent matters taken up?', 'Urgent matters such as protection from arrest, interim relief and approaching limitation dates are prioritised. Mention the urgency and the date clearly.'],
      ['Is my information kept confidential?', 'Yes. Enquiries are used only to respond to you and to assess the matter.'],
    ])}
  </div>
</section>`;
  return layout({ title: `Contact | ${site.firm}`, description: `Contact ${site.firm}, New Delhi.`, active: '/contact/', body });
}

function blogsIndex() {
  // Horizontal rail: one sideways-scrolling row of equal cards, with arrows, a counter, a
  // progress line and mouse drag. A click pops a card to the front; a second click opens it on Instagram.
  const reels = instaPosts.filter((p) => p.kind === 'reel').length;
  const chip = (k, label, count, on = false) =>
    `<button class="blog-chip${on ? ' is-on' : ''}" type="button" data-blog-filter="${k}" aria-pressed="${on}">${label}<sup>${count}</sup></button>`;
  const card = (p) => `
      <article class="blog-card" data-blog-card data-kind="${p.kind}" data-url="${p.url}" data-embed="${p.embed}" tabindex="0" role="button" aria-label="${p.kind === 'reel' ? 'Reel' : 'Post'} No. ${p.n}: bring to front" data-cursor="View">
        <div class="blog-card-top"><span class="blog-n">No. ${p.n}</span><span class="blog-kind">${p.kind === 'reel' ? 'Reel' : 'Post'}</span></div>
        <div class="blog-embed"><iframe src="${p.embed}" title="Instagram ${p.kind} No. ${p.n}" loading="lazy" scrolling="no" tabindex="-1"></iframe></div>
      </article>`;
  const body = `
${pageHero({
  kicker: 'Blogs',
  title: 'Notes from <em>the bar</em>',
  text: `Short explainers, updates from court and practical legal pointers from the ${esc(site.firm)}, as shared on our social handle.`,
  image: 'law-library',
  crumbs: [['Home', '/'], ['Blogs']],
})}
<section class="section blogs" data-blogs>
  <div class="wrap">
    <div class="head-split blogs-head">
      <div>${eyebrow('On Instagram')}<h2 data-words>From our <em>feed</em></h2></div>
      <div class="blog-controls" data-reveal>
        <div class="blog-chips" role="group" aria-label="Filter posts">${chip('all', 'All', instaPosts.length, true)}${chip('post', 'Posts', instaPosts.length - reels)}${reels ? chip('reel', 'Reels', reels) : ''}</div>
        <div class="blog-nav">
          <span class="blog-count" aria-live="polite"><b data-blog-current>01</b> / <span data-blog-total>${String(instaPosts.length).padStart(2, '0')}</span></span>
          <button class="blog-arrow" type="button" data-blog-prev aria-label="Previous posts">${arrow}</button>
          <button class="blog-arrow" type="button" data-blog-next aria-label="Next posts">${arrow}</button>
        </div>
      </div>
    </div>
  </div>
  <div class="blog-rail" data-blog-rail tabindex="0" aria-label="Instagram posts, scroll sideways">
    <div class="blog-track" data-blog-track>${instaPosts.map(card).join('')}
    </div>
  </div>
  <div class="wrap"><div class="blog-bar" aria-hidden="true"><span data-blog-bar></span></div></div>
</section>
<section class="section blogs-more">
  <div class="wrap head-split">
    <div>${eyebrow('Further reading')}<h2 data-words>Longer <em>notes</em></h2></div>
    <div>
      <p class="muted" data-reveal>The posts above are short. For a fuller treatment of questions that come up in practice, read the insights: ${articles.map((a) => `<a href="/insights/${a.slug}/">${esc(a.title)}</a>`).join(', ')}.</p>
      <a class="link-arrow" href="/insights/" data-reveal>All insights ${arrow}</a>
    </div>
  </div>
</section>
<div class="blog-pop" data-blog-pop hidden>
  <div class="blog-pop-shade" data-blog-close></div>
  <div class="blog-pop-card" data-blog-pop-card role="dialog" aria-modal="true" aria-label="Instagram post">
    <div class="blog-card-top"><span class="blog-n" data-blog-pop-n></span><span class="blog-kind" data-blog-pop-kind></span></div>
    <a class="blog-pop-link" data-blog-pop-link data-cursor="Open" href="#" target="_blank" rel="noopener" aria-label="Open this post on Instagram">
      <div class="blog-embed"><iframe data-blog-pop-frame title="Instagram post" scrolling="no" tabindex="-1"></iframe></div>
      <span class="blog-pop-cta">Click again to open on Instagram ${arrowUp}</span>
    </a>
  </div>
  <button class="blog-pop-close" type="button" data-blog-close aria-label="Close"><span></span><span></span></button>
</div>`;
  return layout({
    title: `Blogs | ${site.firm}`,
    description: `Blogs and legal explainers by the ${site.firm}, Advocate, Delhi High Court: short notes on writs, criminal and civil litigation and arbitration, as shared on Instagram.`,
    active: '/blogs/',
    body,
    bodyClass: 'page-blogs',
  });
}

function notFound() {
  return layout({
    title: `Page not found | ${site.firm}`,
    description: 'Page not found.',
    active: '',
    body: `<section class="page-hero nf" data-dark><div class="wrap page-hero-inner">${eyebrow('404', true)}<h1 class="ph-title" data-chars>Out of <em>order</em></h1><p class="ph-text">This page does not exist. Perhaps it was never listed.</p><a class="btn btn-copper" href="/"><span>Return home</span>${arrow}</a></div></section>`,
  });
}

// ---------- Write ----------
const pages = {
  'index.html': home(),
  'about/index.html': about(),
  'practice-areas/index.html': practiceIndex(),
  'insights/index.html': insightsIndex(),
  'blogs/index.html': blogsIndex(),
  'contact/index.html': contact(),
  '404.html': notFound(),
};
practices.forEach((p, i) => (pages[`practice-areas/${p.slug}/index.html`] = practicePage(p, i)));
articles.forEach((a) => (pages[`insights/${a.slug}/index.html`] = articlePage(a)));
// Public URL for a generated file: about/index.html -> /about/
const urlFor = (file) => `${SITE_URL}/${file.replace(/index\.html$/, '')}`;
for (const [file, html] of Object.entries(pages)) {
  const out = join(root, file);
  mkdirSync(dirname(out), { recursive: true });
  // 404 gets noindex; every other page gets its canonical address.
  const seo = file === '404.html'
    ? '<meta name="robots" content="noindex">'
    : `<link rel="canonical" href="${urlFor(file)}">\n<meta property="og:url" content="${urlFor(file)}">`;
  writeFileSync(out, html.replace('<!--seo-url-->', seo));
}
// Sitemap and robots.txt go in public/ so Vite copies them to the site root.
const today = new Date().toISOString().slice(0, 10);
const indexed = Object.keys(pages).filter((f) => f !== '404.html');
writeFileSync(join(root, 'public/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexed.map((f) => `  <url><loc>${urlFor(f)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
writeFileSync(join(root, 'public/robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
writeFileSync(join(root, 'pages.json'), JSON.stringify(Object.keys(pages), null, 2));
console.log(`Generated ${Object.keys(pages).length} pages`);
