/* Presentation deck: five sections, a speaker script that follows the slides and the live tour, and an in-page docs reader. No data leaves the browser. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const slides = [...document.querySelectorAll('.slide')];
  const STORE = 'stillhere.deck.v1', SCRIPT = 'docs/demo-script.md';
  const DOCS = [
    ['PRD.md', 'Product requirements (PRD)'], ['CONTEXT.md', 'Current state'], ['docs/player-guide.md', 'Player guide'],
    ['docs/story.md', 'Story bible (spoilers)'], ['docs/journeys.md', 'Intended journeys'], ['docs/product-design.md', 'Design specification'],
    ['docs/research.md', 'Research'], ['docs/qa.md', 'QA record'], ['docs/art-direction.md', 'Art direction'],
    ['docs/demo-script.md', 'Presentation script'], ['README.md', 'README'], ['AGENTS.md', 'How we work']
  ];
  const params = new URLSearchParams(location.search);
  const channel = 'BroadcastChannel' in window ? new BroadcastChannel('stillhere-deck') : null;
  let index = 0, option = 0, cue = 0, options = [], scriptLoaded = false, poll = 0, applying = false;

  function readStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (_) { return {}; } }
  function writeStore(key, value) { try { const s = readStore(); s[key] = value; localStorage.setItem(STORE, JSON.stringify(s)); } catch (_) { /* editing still works for this visit */ } }

  // Keep only simple formatting from saved edits.
  function clean(html) {
    const t = document.createElement('template'); t.innerHTML = html;
    const allowed = new Set(['LI', 'UL', 'STRONG', 'EM', 'B', 'I', 'P', 'BR', 'BLOCKQUOTE']);
    (function walk(node) {
      for (const child of [...node.childNodes]) {
        if (child.nodeType === 3) continue;
        if (child.nodeType !== 1) { child.remove(); continue; }
        if (!allowed.has(child.tagName)) { child.replaceWith(document.createTextNode(child.textContent)); continue; }
        for (const a of [...child.attributes]) if (a.name !== 'class' || child.tagName !== 'P' || child.className !== 'sub') child.removeAttribute(a.name);
        walk(child);
      }
    })(t.content);
    return t.innerHTML;
  }
  const defaults = {};
  for (const node of document.querySelectorAll('[data-edit]')) {
    defaults[node.dataset.edit] = node.innerHTML;
    const saved = readStore()[node.dataset.edit];
    if (typeof saved === 'string') node.innerHTML = clean(saved);
    node.addEventListener('input', () => writeStore(node.dataset.edit, node.innerHTML));
  }
  $('reset-text').addEventListener('click', () => {
    for (const node of document.querySelectorAll('[data-edit]')) { node.innerHTML = defaults[node.dataset.edit]; }
    try { localStorage.removeItem(STORE); } catch (_) { /* nothing saved */ }
    $('count').textContent = 'Your edits are cleared.';
  });

  // Navigation
  const steps = $('steps');
  slides.forEach((slide, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = slide.dataset.short; b.setAttribute('aria-label', i ? 'Section ' + i + ': ' + slide.dataset.title : 'Cover'); b.title = slide.dataset.title;
    b.addEventListener('click', () => go(i)); steps.append(b);
  });
  function go(i, fromRemote) {
    index = Math.max(0, Math.min(slides.length - 1, i));
    slides.forEach((s, n) => s.dataset.state = n === index ? 'current' : n < index ? 'past' : 'future');
    [...steps.children].forEach((b, n) => n === index ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
    $('prev').disabled = index === 0; $('next').disabled = index === slides.length - 1;
    $('count').textContent = index ? 'Section ' + index + ' of ' + (slides.length - 1) + ': ' + slides[index].dataset.title : 'Cover';
    history.replaceState(null, '', index ? '#' + index : location.pathname + location.search);
    clearInterval(poll); poll = 0;
    if (index === 2 && !document.body.classList.contains('script-only')) poll = setInterval(watchTour, 700);
    renderScript(); if (!fromRemote) broadcast();
  }
  $('prev').addEventListener('click', () => go(index - 1)); $('next').addEventListener('click', () => go(index + 1));

  // The product tour, running in a frame on the same origin.
  const frame = $('product');
  function frameDoc() { try { return frame.contentDocument; } catch (_) { return null; } }
  function startTour() {
    const d = frameDoc(); if (!d) return;
    const find = () => [...d.querySelectorAll('button')].find(b => /start the demo tour/i.test(b.textContent));
    let b = find();
    if (!b && d.getElementById('demo-tour')?.hidden !== false) { d.getElementById('demo-open')?.click(); b = find(); }
    if (b) { b.click(); frame.focus(); } else $('now').textContent = 'The tour is already running, or the product is still loading. Try Restart.';
  }
  $('demo-start').addEventListener('click', startTour);
  $('demo-reload').addEventListener('click', () => { frame.src = './?demo=1'; cue = 0; $('now').textContent = 'Press “Start the tour”. The product tour walks through eight moments by itself.'; renderCues(); });
  function watchTour() {
    const d = frameDoc(); if (!d || document.hidden) return;
    const tour = d.getElementById('demo-tour'); if (!tour || tour.hidden) return;
    const title = d.getElementById('demo-title')?.textContent || '', n = Number((d.getElementById('demo-count')?.textContent.match(/(\d+)\s*\//) || [])[1]) || 0;
    if (title) $('now').textContent = n + ' of 8 · ' + title;
    if (n !== cue) { cue = n; renderCues(); broadcast(); }
  }

  // Speaker script
  function parseScript(src) {
    const out = []; let o = null, sec = null, m;
    for (const line of src.split('\n')) {
      if ((m = line.match(/^## (.+)/))) { o = { title: m[1], sections: {} }; out.push(o); sec = null; continue; }
      if (!o) continue;
      if ((m = line.match(/^### (?:(\d) · )?(.+)/))) { sec = o.sections[m[1] ? +m[1] : 0] = { heading: m[2], lines: [], cues: [] }; continue; }
      if (!sec || !line.trim()) continue;
      if ((m = line.match(/^- Demo (\d): (.+)/))) sec.cues.push({ n: +m[1], text: m[2] }); else sec.lines.push(line.trim());
    }
    return out;
  }
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
  function renderOptions() {
    const box = $('script-options'); box.replaceChildren();
    options.forEach((o, i) => {
      const label = el('label'), input = document.createElement('input');
      input.type = 'radio'; input.name = 'script'; input.checked = i === option;
      input.addEventListener('change', () => { option = i; renderScript(); broadcast(); });
      label.append(input, document.createTextNode(o.title)); box.append(label);
    });
  }
  function section(sec, current) {
    const wrap = document.createElement('section'); wrap.dataset.on = String(!!current);
    wrap.append(el('h3', sec.heading));
    sec.lines.forEach(l => wrap.append(el('p', l)));
    sec.cues.forEach(c => { const d = el('div', '', 'cue'); d.dataset.n = c.n; const b = el('b', 'Demo ' + c.n + ' '); d.append(b, document.createTextNode(c.text)); wrap.append(d); });
    return wrap;
  }
  function renderScript() {
    const body = $('script-body'); if (!scriptLoaded) return;
    body.replaceChildren();
    const o = options[option]; if (!o) return;
    if (o.sections[index]) body.append(section(o.sections[index], true));
    const all = document.createElement('details'); all.append(el('summary', 'Whole script'));
    Object.keys(o.sections).sort().forEach(k => all.append(section(o.sections[k], +k === index)));
    body.append(all); renderCues();
  }
  function renderCues() { document.querySelectorAll('#script-body .cue').forEach(c => c.classList.toggle('on', Number(c.dataset.n) === cue)); }
  async function loadScript() {
    if (scriptLoaded) return;
    try { const r = await fetch(SCRIPT); if (!r.ok) throw new Error(); options = parseScript(await r.text()); scriptLoaded = true; renderOptions(); renderScript(); }
    catch (_) { $('script-body').replaceChildren(el('p', 'The script could not load here. Open docs/demo-script.md directly.')); }
  }
  function toggleScript(open) {
    const panel = $('script-panel'); open = open ?? panel.hidden; panel.hidden = !open;
    $('script-toggle').setAttribute('aria-expanded', String(open)); if (open) { loadScript(); $('script-close').focus(); }
  }
  $('script-toggle').addEventListener('click', () => toggleScript()); $('script-close').addEventListener('click', () => { toggleScript(false); $('script-toggle').focus(); });
  $('pop-out').addEventListener('click', () => { window.open('demo.html?script=1', 'stillhere-script', 'popup,width=520,height=820'); toggleScript(false); });
  function broadcast() { if (channel && !applying) channel.postMessage({ index, option, cue }); }
  if (channel) channel.onmessage = e => {
    const d = e.data || {}; applying = true;
    if (Number.isInteger(d.option) && d.option !== option) { option = d.option; renderOptions(); }
    if (Number.isInteger(d.cue)) cue = d.cue;
    if (Number.isInteger(d.index)) go(d.index, true); else renderScript();
    applying = false;
  };

  // Documents
  const cache = new Map();
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  const slug = s => s.replace(/[*`]/g, '').toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');
  function link(text, url) {
    if (/^\s*(javascript|data|vbscript):/i.test(url)) return text;
    url = url.replace(/"/g, '&quot;');
    if (/^https?:/.test(url)) return '<a href="' + url + '" target="_blank" rel="noopener">' + text + '</a>';
    if (url[0] === '#') return '<a href="' + url + '" data-anchor="' + url.slice(1) + '">' + text + '</a>';
    const file = url.split('#')[0];
    if (DOCS.some(d => d[0] === file)) return '<a href="' + url + '" data-doc="' + url + '">' + text + '</a>';
    return '<a href="' + url + '" target="_blank" rel="noopener">' + text + '</a>';
  }
  function inline(s) {
    return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*\w])\*([^*]+)\*(?!\w)/g, '$1<em>$2</em>').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => link(t, u));
  }
  function md(src) {
    const lines = src.split('\n'), out = []; let para = [], list = null;
    const flush = () => { if (para.length) { out.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; } };
    const end = () => { if (list) { out.push('</' + list + '>'); list = null; } };
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i]; let m;
      if (/^```/.test(l)) { flush(); end(); const code = []; for (i++; i < lines.length && !/^```/.test(lines[i]); i++) code.push(lines[i]); out.push('<pre><code>' + esc(code.join('\n')) + '</code></pre>'); continue; }
      if ((m = l.match(/^(#{1,4})\s+(.*)/))) { flush(); end(); out.push('<h' + m[1].length + ' id="' + slug(m[2]) + '">' + inline(m[2]) + '</h' + m[1].length + '>'); continue; }
      if (/^\|.*\|\s*$/.test(l)) {
        flush(); end(); const rows = [];
        for (; i < lines.length && /^\|.*\|\s*$/.test(lines[i]); i++) rows.push(lines[i]); i--;
        const cells = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
        const body = rows.filter(r => !/^[\s:|-]+$/.test(r)).map((r, n) => '<tr>' + cells(r).map(c => '<' + (n ? 'td' : 'th') + '>' + inline(c) + '</' + (n ? 'td' : 'th') + '>').join('') + '</tr>');
        out.push('<table>' + body.join('') + '</table>'); continue;
      }
      if ((m = l.match(/^\s*([-*]|\d+\.)\s+(.*)/))) { flush(); const t = /\d/.test(m[1]) ? 'ol' : 'ul'; if (list !== t) { end(); out.push('<' + t + '>'); list = t; } out.push('<li>' + inline(m[2]) + '</li>'); continue; }
      if ((m = l.match(/^>\s?(.*)/))) { flush(); end(); out.push('<blockquote><p>' + inline(m[1]) + '</p></blockquote>'); continue; }
      if (/^---+\s*$/.test(l)) { flush(); end(); out.push('<hr>'); continue; }
      if (!l.trim()) { flush(); end(); continue; }
      para.push(l.trim());
    }
    flush(); end(); return out.join('\n');
  }
  async function showDoc(target) {
    const [file, anchor] = target.split('#'), view = $('docs-view');
    [...$('docs-list').querySelectorAll('button')].forEach(b => b.dataset.file === file ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    try {
      if (!cache.has(file)) { const r = await fetch(file); if (!r.ok) throw new Error(); cache.set(file, await r.text()); }
      view.innerHTML = md(cache.get(file));
    } catch (_) { view.replaceChildren(el('p', 'This document could not load here. '), Object.assign(el('a', 'Open ' + file), { href: file, target: '_blank', rel: 'noopener' })); }
    view.scrollTop = 0; if (anchor) view.querySelector('#' + CSS.escape(anchor))?.scrollIntoView();
  }
  const list = $('docs-list');
  for (const [file, title] of DOCS) { const b = el('button', title); b.type = 'button'; b.dataset.file = file; b.addEventListener('click', () => showDoc(file)); list.append(b); }
  for (const [href, label] of [['product.html', 'Story guide and design ↗'], ['./', 'Play the game ↗']]) { const a = el('a', label); a.href = href; a.target = '_blank'; a.rel = 'noopener'; list.append(a); }
  $('docs-view').addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    if (a.dataset.doc) { e.preventDefault(); showDoc(a.dataset.doc); }
    else if (a.dataset.anchor) { e.preventDefault(); $('docs-view').querySelector('#' + CSS.escape(a.dataset.anchor))?.scrollIntoView(); }
  });
  $('script-panel').addEventListener('click', e => { const a = e.target.closest('a[data-doc]'); if (a) { e.preventDefault(); openDocs(a.dataset.doc); } });
  function openDocs(file = 'PRD.md') { if (!$('docs').open) $('docs').showModal(); showDoc(file); $('docs-title').focus(); }
  $('docs-open').addEventListener('click', () => openDocs()); $('docs-close').addEventListener('click', () => $('docs').close());

  $('full').addEventListener('click', async () => {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch (_) { $('count').textContent = 'Full screen is unavailable here.'; }
  });

  document.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || $('docs').open) return;
    const t = e.target; if (t.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === 'arrowright' || k === 'pagedown') { if (t.tagName === 'BUTTON' && t.closest('#steps,#script-panel')) return; e.preventDefault(); go(index + 1); }
    else if (k === 'arrowleft' || k === 'pageup') { if (t.tagName === 'BUTTON' && t.closest('#steps,#script-panel')) return; e.preventDefault(); go(index - 1); }
    else if (/^[0-5]$/.test(k)) { e.preventDefault(); go(Number(k)); }
    else if (k === 's') toggleScript(); else if (k === 'd') openDocs(); else if (k === 'f') $('full').click();
    else if (k === 'escape' && !$('script-panel').hidden) { toggleScript(false); $('script-toggle').focus(); }
  });

  if (params.get('script') === '1') { document.body.classList.add('script-only'); frame.src = 'about:blank'; $('script-panel').hidden = false; loadScript(); index = 0; }
  else { const start = Number(location.hash.slice(1)); go(start >= 0 && start < slides.length ? start : 0); }
  window.addEventListener('pagehide', () => { clearInterval(poll); channel?.close(); });
}());
