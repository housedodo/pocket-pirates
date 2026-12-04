// Builds game-bible/HOIST_Game_Bible.html: the six bible files in one interactive page
// (chapters, sidebar, search, ID cross-references, screenshots, pre-rendered Mermaid diagrams).
//
// Steps: python3 game-bible/make_bible_images.py /tmp/images.json (Pillow), then npm install marked@12.0.2 mermaid@10.9.1 in any
// folder, then run this with that folder as BIBLE_DEPS (the pre-installed Playwright renders the diagrams):
//   BIBLE_DEPS=/path/with/node_modules BIBLE_IMAGES=/path/images.json node game-bible/build_bible_html.cjs
const fs = require('fs'), path = require('path');
const { createRequire } = require('module');
const deps = createRequire(path.join(process.env.BIBLE_DEPS || __dirname, 'x.js'));
const { marked } = deps('marked');
const MERMAID = deps.resolve('mermaid/dist/mermaid.min.js');
const { chromium } = require('playwright');

const DIR = __dirname;
const IMG = JSON.parse(fs.readFileSync(process.env.BIBLE_IMAGES || path.join(DIR, 'images.json'), 'utf8'));
const CH = [
  { n: 0, file: '00_MASTER_INDEX.md', title: 'Master index', blurb: 'The overview, where to look for any answer, the shared IDs, the consistency audit and every open question.' },
  { n: 1, file: '01_mechanics_and_systems.md', title: 'Mechanics & systems', blurb: 'Every system with its constants: sailing, dread, low water, the economy, combat, the hut, the 21 goals and the Table.' },
  { n: 2, file: '02_art_audio_ui_and_tech.md', title: 'Art, audio, UI & tech', blurb: 'The PS1 look in numbers, palettes, music by dread, the cue table, screens and wireframes, and how the code fits together.' },
  { n: 3, file: '03_lore_world_and_characters.md', title: 'Lore, world & characters', blurb: 'What is true underneath, what the player is told, the regions as cultures, the mysteries and the cast.' },
  { n: 4, file: '04_world_map_and_regions.md', title: 'World map & regions', blurb: 'Seed 1337 in coordinates: strata, regions, ASCII maps, gate diagrams, 43 harbours and every hand-made place.' },
  { n: 5, file: '05_player_guide_and_walkthrough.md', title: 'Player guide & walkthrough', blurb: 'How to play well, then every step from a new game to each ending at the Table.' },
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const mermaids = [];
let cur, used, toc;
const slug = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/g, '').replace(/\{#[^}]+\}/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'section';

marked.use({
  gfm: true,
  renderer: {
    heading(text, level, raw) {
      if (level === 1) return '';
      text = text.replace(/\s*\{#[\w-]+\}\s*$/, '');
      let id = `c${cur.n}-${slug(raw)}`; while (used.has(id)) id += '-x'; used.add(id);
      if (level === 2) toc.push({ id, text: text.replace(/<[^>]+>/g, '') });
      const tag = level === 2 ? 'h2' : level === 3 ? 'h3' : 'h4';
      return `${level === 2 ? '\u0000SEC' : ''}<${tag} id="${id}"><a class="anchor" href="#${id}" aria-label="Link to this section">#</a>${text}</${tag}>\n`;
    },
    code(code, lang) {
      if ((lang || '').trim() === 'mermaid') { mermaids.push(code); return `<figure class="dia" data-m="${mermaids.length - 1}"></figure>`; }
      return `<div class="pre"><button class="copy" type="button">Copy</button><pre><code>${esc(code)}</code></pre></div>`;
    },
    html(raw) { return /^<\/?(br|sub|sup|kbd)\b/i.test(String(raw).trim()) ? raw : esc(raw); },
    table(header, body) { return `<div class="scroll"><table><thead>${header}</thead><tbody>${body}</tbody></table></div>`; },
    link(href, title, text) {
      const m = /^(?:\.\/)?0(\d)_[^#]*\.md(#.*)?$/.exec(href || '');
      if (m) return `<a href="#ch-${m[1]}">${text}</a>`;
      if (/^(https?:|#)/.test(href || '')) return `<a href="${esc(href)}">${text}</a>`;
      return `<span class="ref">${text}</span>`;
    },
  },
});

const chapters = CH.map((c) => {
  cur = c; used = new Set(); toc = [];
  const md = fs.readFileSync(path.join(DIR, c.file), 'utf8');
  let html = marked.parse(md);
  const parts = html.split('\u0000SEC');
  html = parts[0] + parts.slice(1).map((p) => `<div class="sec">${p}</div>`).join('');
  return { ...c, html, toc, lines: md.split('\n').length };
});

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent('<!DOCTYPE html><html><body style="font-family:Atkinson Hyperlegible,Arial,sans-serif"></body></html>');
  await page.addScriptTag({ path: MERMAID });
  const svgs = await page.evaluate(async (list) => {
    mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: 'base', fontFamily: 'Arial, sans-serif',
      themeVariables: { background: '#f4ead0', primaryColor: '#fff7e0', primaryBorderColor: '#7a5622', primaryTextColor: '#2a1608',
        lineColor: '#5a3a1a', secondaryColor: '#ecdcb0', tertiaryColor: '#f8f0dc', fontSize: '15px', noteBkgColor: '#ffe9a8' } });
    const out = [];
    for (let i = 0; i < list.length; i++) {
      try { const { svg } = await mermaid.render('mmd' + i, list[i]); out.push({ ok: 1, svg }); }
      catch (e) { out.push({ ok: 0, err: String(e.message || e).slice(0, 300) }); document.querySelectorAll('[id^="dmmd"]').forEach((n) => n.remove()); }
    }
    return out;
  }, mermaids);
  await browser.close();
  const bad = svgs.map((s, i) => (s.ok ? null : `#${i}: ${s.err}`)).filter(Boolean);
  console.log(`diagrams: ${svgs.length - bad.length}/${svgs.length} rendered`); bad.forEach((b) => console.log('  failed', b));

  const fig = (im, ch, k) => `<figure class="shot"><button type="button" class="zoom" data-g="${ch}" data-k="${k}"><img src="${im.src}" alt="${esc(im.cap)}" width="${im.w}" height="${im.h}" loading="lazy"></button><figcaption>${esc(im.cap)}</figcaption></figure>`;
  const dia = (i) => svgs[i].ok
    ? `<figure class="dia"><button type="button" class="zoom dz" aria-label="Open diagram full size">${svgs[i].svg}</button><figcaption>Diagram: open it to see it full size</figcaption></figure>`
    : `<figure class="dia bad"><figcaption>This diagram's Mermaid source did not render (${esc(svgs[i].err)}). The source:</figcaption><pre><code>${esc(mermaids[i])}</code></pre></figure>`;

  const body = chapters.map((c) => {
    const imgs = IMG[String(c.n).padStart(2, '0')] || [];
    const hero = imgs[0];
    const html = c.html.replace(/<figure class="dia" data-m="(\d+)"><\/figure>/g, (_, i) => dia(+i));
    return `<section class="chapter" id="ch-${c.n}" data-n="${c.n}">
<header class="chead"><img src="${hero.src}" alt="${esc(hero.cap)}" width="${hero.w}" height="${hero.h}"><div class="ctitle"><p class="cnum">Chapter ${c.n}</p><h1>${esc(c.title)}</h1><p>${esc(c.blurb)}</p></div></header>
${imgs.length > 1 ? `<div class="gallery" aria-label="Screenshots">${imgs.slice(1).map((im, k) => fig(im, c.n, k + 1)).join('')}</div>` : ''}
<article class="md">${html}</article></section>`;
  }).join('\n');

  const nav = chapters.map((c) => `<details class="navch" data-n="${c.n}"${c.n === 0 ? ' open' : ''}><summary><a href="#ch-${c.n}"><b>${c.n}</b> ${esc(c.title)}</a></summary><ol>${c.toc.map((t) => `<li><a href="#${t.id}">${esc(t.text)}</a></li>`).join('')}</ol></details>`).join('');
  const cards = chapters.map((c) => { const im = (IMG[String(c.n).padStart(2, '0')] || [])[0]; return `<a class="card" href="#ch-${c.n}"><img src="${im.src}" alt="" width="${im.w}" height="${im.h}" loading="lazy"><span class="cn">Chapter ${c.n}</span><b>${esc(c.title)}</b><span>${esc(c.blurb)}</span></a>`; }).join('');
  const gallery = {}; for (const k of Object.keys(IMG)) if (k !== 'cover') gallery[+k] = IMG[k].map((im) => ({ cap: im.cap, file: im.file }));
  const totalLines = chapters.reduce((a, c) => a + c.lines, 0);

  const tpl = fs.readFileSync(path.join(DIR, 'bible_template.html'), 'utf8');
  const out = tpl
    .replace('%%NAV%%', () => nav).replace('%%CARDS%%', () => cards).replace('%%BODY%%', () => body)
    .replace('%%BANNER%%', () => IMG['00'][0].src).replace('%%COVER%%', () => IMG.cover[0].src)
    .replace('%%LINES%%', totalLines.toLocaleString('en-GB')).replace('%%DIAS%%', String(svgs.length - bad.length))
    .replace('%%SHOTS%%', String(Object.values(IMG).flat().length));
  fs.writeFileSync(path.join(DIR, 'HOIST_Game_Bible.html'), out);
  console.log(`wrote HOIST_Game_Bible.html: ${(out.length / 1048576).toFixed(1)} MB, ${totalLines} source lines`);
})();
