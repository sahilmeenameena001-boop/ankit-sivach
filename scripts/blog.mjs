// Reads the blog posts in BLOG/*.md (exported from the dashboard) and turns them into the
// article structure used by the Insights pages. Run as part of `npm run pages`.
//
// Expected Markdown shape (one file per post):
//   # Title
//   _Short summary_
//   > Pull quote
//   ## Section heading            -> section (appears in "On this page")
//   paragraphs, "- " lists, "| a | b |" tables, "**Sub heading**" lines, "> quote" (ratio box)
//   ## Frequently Asked Questions -> "**Question**" followed by the answer paragraph
//   ## Key Takeaways              -> "- **Title**: text"
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const inline = (s) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])_(.+?)_(?=[\s.,;:)]|$)/g, '$1<em>$2</em>');

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const isSub = (l) => /^\*\*[^*]+\*\*$/.test(l);
const subText = (l) => l.replace(/^\*\*|\*\*$/g, '');

function parse(md) {
  const lines = md.replace(/\r/g, '').split('\n').map((l) => l.trim());
  const post = { title: '', excerpt: '', quote: '', sections: [] };
  let cur = null;
  for (const line of lines) {
    if (!line) continue;
    if (line.startsWith('# ')) post.title = line.slice(2).trim();
    else if (line.startsWith('## ')) post.sections.push((cur = { h: line.slice(3).trim(), lines: [] }));
    else if (!cur && /^_.*_$/.test(line) && !post.excerpt) post.excerpt = line.slice(1, -1).trim();
    else if (!cur && line.startsWith('>') && !post.quote) post.quote = line.replace(/^>\s*/, '').replace(/^"|"$/g, '');
    else if (cur) cur.lines.push(line);
  }
  return post;
}

function blocks(lines) {
  // Group raw lines into typed blocks.
  const out = [];
  for (const line of lines) {
    const last = out[out.length - 1];
    if (line.startsWith('|')) {
      if (/^\|\s*-{3,}/.test(line)) continue;
      const cells = line.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      if (last && last.type === 'table') last.rows.push(cells);
      else out.push({ type: 'table', head: cells, rows: [] });
    } else if (line.startsWith('- ')) {
      if (last && last.type === 'list') last.items.push(line.slice(2));
      else out.push({ type: 'list', items: [line.slice(2)] });
    } else if (line.startsWith('>')) out.push({ type: 'quote', text: line.replace(/^>\s*/, '').replace(/^"|"$/g, '') });
    else if (isSub(line)) out.push({ type: 'sub', text: subText(line) });
    else out.push({ type: 'p', text: line });
  }
  return out;
}

function renderBlocks(list, heading) {
  // "The Court's Analysis" lists its stages out of order in some exports: sort "Stage N" pairs.
  if (/court.?s analysis/i.test(heading)) {
    const pairs = [];
    for (let i = 0; i < list.length; i++) {
      if (list[i].type === 'sub') pairs.push([list[i], list[i + 1] && list[i + 1].type === 'p' ? list[++i] : null]);
      else pairs.push([list[i], null]);
    }
    const n = (b) => (/stage\s*(\d+)/i.exec(b.text || '') || [0, 99])[1] * 1;
    pairs.sort((a, b) => n(a[0]) - n(b[0]));
    list = pairs.flat().filter(Boolean);
  }
  return list
    .map((b) => {
      if (b.type === 'p') {
        // Obiter dicta come as "Tier 1: …, Tier 2: …" in one line: show them as a list.
        if (/Tier 1:/.test(b.text) && /Tier 2:/.test(b.text)) {
          const items = b.text.split(/[,;.]?\s*(?=Tier \d:)/).filter(Boolean);
          return `<ul class="art-list">${items.map((t) => `<li>${inline(t.trim().replace(/[,;]$/, ''))}</li>`).join('')}</ul>`;
        }
        return `<p>${inline(b.text)}</p>`;
      }
      if (b.type === 'sub') return `<h3>${inline(b.text)}</h3>`;
      if (b.type === 'quote') return `<div class="ratio-box"><span>Ratio · Settled precedent</span><p>${inline(b.text)}</p></div>`;
      if (b.type === 'list') return `<ul class="art-list">${b.items.map((t) => `<li>${inline(t)}</li>`).join('')}</ul>`;
      if (b.type === 'table')
        return `<div class="table-wrap"><table><thead><tr>${b.head.map((x) => `<th>${inline(x)}</th>`).join('')}</tr></thead><tbody>${b.rows
          .map((r) => `<tr>${r.map((x) => `<td>${inline(x)}</td>`).join('')}</tr>`)
          .join('')}</tbody></table></div>`;
      return '';
    })
    .join('');
}

export function loadArticles(dir, meta) {
  const files = readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.md'));
  const articles = files.map((file) => {
    const slug = file.replace(/\s*\(\d+\)/, '').replace(/\.md$/i, '');
    const md = readFileSync(join(dir, file), 'utf-8');
    const post = parse(md);
    const m = meta[slug] || {};
    const faqs = [];
    const takeaways = [];
    const sections = [];
    const years = [];
    for (const s of post.sections) {
      const b = blocks(s.lines);
      if (/^frequently asked questions$/i.test(s.h)) {
        for (let i = 0; i < b.length; i++) if (b[i].type === 'sub' && b[i + 1]) faqs.push([inline(b[i].text), inline(b[++i].text)]);
        continue;
      }
      if (/^key takeaways$/i.test(s.h)) {
        b.filter((x) => x.type === 'list').forEach((l) =>
          l.items.forEach((it) => {
            const mm = /^\*\*(.+?)\*\*:?\s*(.*)$/.exec(it);
            takeaways.push(mm ? [inline(mm[1]), inline(mm[2])] : ['', inline(it)]);
          })
        );
        continue;
      }
      b.filter((x) => x.type === 'table').forEach((t) => t.rows.forEach((r) => /^\d{4}$/.test(r[0]) && years.push(+r[0])));
      sections.push({ id: slugify(s.h), h: inline(s.h), html: renderBlocks(b, s.h) });
    }
    const words = md.split(/\s+/).length;
    years.sort((a, b) => a - b);
    return {
      slug,
      title: post.title,
      excerpt: inline(post.excerpt),
      quote: inline(post.quote),
      sections,
      faqs,
      takeaways,
      tags: m.tags || ['Legal insight', '', 'Law', ''],
      image: m.image || 'law-library',
      areas: m.areas || [],
      order: m.order ?? 99,
      years: years.length ? (years[0] === years[years.length - 1] ? `${years[0]}` : `${years[0]} · ${years[years.length - 1]}`) : '',
      read: `${Math.max(3, Math.round(words / 220))} min read`,
    };
  });
  return articles.sort((a, b) => a.order - b.order);
}
