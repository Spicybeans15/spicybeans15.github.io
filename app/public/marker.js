// Select text in a lesson or in your notes to highlight it, have it revised, or add more about it.
const words = (el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, (n) => (n.parentElement.closest('.cite, .katex-mathml, annotation') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)), out = []; let at = 0; while (w.nextNode()) { out.push({ node: w.currentNode, at }); at += w.currentNode.data.length; } return out; };
const textOf = (el) => words(el).map((x) => x.node.data).join('');

function paintMark(el, start, end, id) {
  for (const { node, at } of words(el)) {
    const a = Math.max(0, start - at), b = Math.min(node.data.length, end - at);
    if (a >= b || !node.data.slice(a, b).trim()) continue;
    const math = node.parentElement.closest('.katex');
    if (math) { math.classList.add('marked'); math.dataset.mark = id; continue; }
    const part = a ? node.splitText(a) : node; if (b - a < part.data.length) part.splitText(b - a);
    const m = document.createElement('mark'); m.dataset.mark = id; part.replaceWith(m); m.append(part);
  }
}
// Matches each rendered block to the Markdown it came from. If they do not line up, editing is left out and highlighting still works.
function blocksOf(md, text, el) {
  let at = 0; const out = [];
  for (const t of md.lexer(text)) { if (text.slice(at, at + t.raw.length) !== t.raw) return null; if (!['space', 'def'].includes(t.type)) out.push({ at, raw: t.raw }); at += t.raw.length; }
  return out.length === el.children.length ? out : null;
}

let menu = null;
const shut = () => { menu?.remove(); menu = null; };
addEventListener('hashchange', shut); addEventListener('resize', shut); addEventListener('scroll', shut, { passive: true });
addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); });
addEventListener('pointerdown', (e) => { if (menu && !menu.contains(e.target)) shut(); });

export function readable({ h, api, toast, icon, busy, prose, md, nb, text, section, save }) {
  const box = h('div', { class: 'readable' });
  let el;
  const mine = () => nb.highlights.filter((x) => x.section_id === section);
  function draw() {
    el = prose(text()); const all = textOf(el);
    for (const m of mine()) {
      // The text may have been edited since: find the words again, nearest to where they were.
      let at = all.startsWith(m.quote, m.start) ? m.start : -1;
      if (at < 0) for (let i = all.indexOf(m.quote); i >= 0; i = all.indexOf(m.quote, i + 1)) if (at < 0 || Math.abs(i - m.start) < Math.abs(at - m.start)) at = i;
      if (at >= 0) paintMark(el, at, at + m.quote.length, m.id);
    }
    box.replaceChildren(h('p', { class: 'soft small tip' }, icon('marker'), 'Select any text to highlight it, revise it or add more.'), el);
  }
  function picked() {
    const s = getSelection(); if (!s.rangeCount || s.isCollapsed) return null;
    const r = s.getRangeAt(0); if (!el.contains(r.commonAncestorContainer)) return null;
    let start = -1, end = -1;
    for (const { node, at } of words(el)) {
      if (!r.intersectsNode(node)) continue;
      const a = node === r.startContainer ? r.startOffset : 0, b = node === r.endContainer ? r.endOffset : node.data.length;
      if (a >= b) continue;
      if (start < 0) start = at + a; end = at + b;
    }
    if (start < 0) return null;
    const all = textOf(el); while (/\s/.test(all[start]) && start < end) start++; while (/\s/.test(all[end - 1]) && end > start) end--;
    const quote = all.slice(start, end); if (!quote) return null;
    const top = (n) => { let x = n.nodeType === 1 ? n : n.parentElement; while (x && x.parentElement !== el) x = x.parentElement; return [...el.children].indexOf(x); };
    const first = words(el).find((x) => x.at + x.node.data.length > start), last = words(el).findLast((x) => x.at < end);
    return { start, quote, from: top(first.node), to: top(last.node), rect: r.getBoundingClientRect(), marks: [...new Set([...el.querySelectorAll('[data-mark]')].filter((m) => r.intersectsNode(m)).map((m) => Number(m.dataset.mark)))] };
  }
  async function mark(p) {
    try { nb.highlights.push(await api('POST', `/notebooks/${nb.id}/highlights`, { section, start: p.start, quote: p.quote })); getSelection().removeAllRanges(); draw(); } catch (e) { toast(e.message); }
  }
  async function unmark(ids) {
    try { for (const id of ids) { await api('DELETE', `/notebooks/${nb.id}/highlights/${id}`); nb.highlights = nb.highlights.filter((x) => x.id !== id); } getSelection().removeAllRanges(); draw(); } catch (e) { toast(e.message); }
  }
  function change(p, how) {
    const src = text(), blocks = blocksOf(md, src, el);
    if (!blocks) return toast('This part can only be highlighted. Use Edit to change it.');
    const a = blocks[p.from], b = blocks[p.to], end = b.at + b.raw.trimEnd().length, block = src.slice(a.at, end), last = b.raw.trimEnd();
    const result = h('div', { class: 'sheet' }), use = h('button', { class: 'btn go', type: 'button', disabled: true }, how === 'more' ? 'Add it' : 'Use this'), again = h('button', { class: 'btn', type: 'button', onclick: (e) => busy(e.target, 'Writing', write) }, 'Try again');
    let got = '';
    async function write() {
      use.disabled = true;
      try { got = (await api('POST', `/notebooks/${nb.id}/revise`, { block, picked: p.quote.slice(0, 2000), how })).text; result.replaceChildren(prose(got)); use.disabled = false; } catch (e) { result.replaceChildren(h('p', { role: 'alert' }, e.message)); }
    }
    use.onclick = () => busy(use, 'Saving', async () => {
      if (text() !== src) throw new Error('The text changed in the meantime. Close this and select it again.');
      await save(how === 'more' ? `${src.slice(0, a.at)}${block}\n\n${got}${src.slice(end) || '\n'}` : src.slice(0, a.at) + got + src.slice(end));
      d.close(); draw(); toast(how === 'more' ? 'Added.' : 'Revised.');
    });
    const d = h('dialog', { class: 'goal', 'aria-label': how === 'more' ? 'Add more' : 'Revise' }, h('h2', {}, how === 'more' ? 'Add more about this' : 'Revise this'), h('blockquote', { class: 'picked' }, p.quote.length > 220 ? `${p.quote.slice(0, 220)}…` : p.quote), result, h('div', { class: 'row' }, use, again, h('button', { class: 'btn', type: 'button', onclick: () => d.close() }, 'Cancel')));
    void last; d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal();
    result.append(h('p', { class: 'busy', role: 'status' }, 'Writing')); busy(again, 'Writing', write);
  }
  function offer() {
    const p = picked(); shut(); if (!p) return;
    const item = (name, label, run) => h('button', { type: 'button', onclick: () => { shut(); run(); } }, icon(name), label);
    menu = h('div', { class: 'mark-menu', role: 'toolbar', 'aria-label': 'Selected text' }, p.marks.length ? item('marker', 'Remove highlight', () => unmark(p.marks)) : item('marker', 'Highlight', () => mark(p)), item('spark', 'Revise', () => change(p, 'revise')), item('more_', 'Add more', () => change(p, 'more')));
    menu.addEventListener('pointerdown', (e) => e.preventDefault());
    document.body.append(menu);
    const w = menu.offsetWidth, t = menu.offsetHeight, touch = matchMedia('(pointer: coarse)').matches, above = p.rect.top - t - 10;
    menu.style.left = `${Math.max(8, Math.min(p.rect.left + p.rect.width / 2 - w / 2, innerWidth - w - 8))}px`;
    // Phones show their own menu above a selection, so ours goes below.
    menu.style.top = `${Math.min(innerHeight - t - 8, Math.max(8, touch || above < 8 ? p.rect.bottom + 12 : above))}px`;
  }
  box.addEventListener('pointerup', () => setTimeout(offer, 10));
  box.addEventListener('keyup', (e) => { if (e.shiftKey || e.key === 'Shift') offer(); });
  draw();
  return box;
}
