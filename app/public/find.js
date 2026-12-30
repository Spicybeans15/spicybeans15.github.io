// Search over everything in Cairn: the button in the sidebar, or Ctrl+K.
import { TOPICS } from './workout.js';
import { PATHS } from './paths.js';
import { LABS } from './labs.js';
export function finder({ h, api, icon, desk, openBoard }) {
  let box, n = 0, wait;
  const close = () => box?.close();
  async function look(q, out) {
    const mine = ++n; if (!q) { out.replaceChildren(h('p', { class: 'soft' }, 'Find any lesson, note, flashcard, key word, whiteboard, formula or tool.')); return; }
    let got; try { got = await api('GET', `/search?q=${encodeURIComponent(q)}`); } catch (e) { got = null; if (mine === n) out.replaceChildren(h('p', {}, e.message)); }
    if (mine !== n || !got) return;
    const words = q.toLowerCase().split(/\s+/); got.push(...desk.find().concat(TOPICS.map((t) => ({ id: `../practice/${t.id}`, title: `${t.title} practice`, about: t.group })), PATHS.map((p) => ({ id: `../paths/${p.id}`, title: `${p.title} path`, about: p.blurb })), LABS.map((l) => ({ id: `../lab/${l.id}`, title: l.title, about: `Lab experiment. ${l.about}` }))).filter((t) => words.every((w) => `${t.title} ${t.about}`.toLowerCase().includes(w))).map((t) => ({ group: 'Reference desk', title: t.title, note: t.about, to: t.id.startsWith('../') ? `#/${t.id.slice(3)}` : `#/desk/${t.id}` })));
    const groups = [...new Set(got.map((x) => x.group))];
    const row = (x) => { const kids = [h('strong', {}, x.title), x.note && h('small', {}, x.note)]; return h('li', {}, x.to.startsWith('board:') ? h('button', { type: 'button', class: 'hit', onclick: () => { close(); openBoard(Number(x.to.slice(6))); } }, kids) : h('a', { class: 'hit', href: x.to, onclick: close }, kids)); };
    out.replaceChildren(...(groups.length ? groups.map((g) => h('section', {}, h('h3', {}, g), h('ul', {}, got.filter((x) => x.group === g).map(row)))) : [h('p', {}, `Nothing found for “${q}”. Try fewer or shorter words.`)])); out.scrollTop = 0;
  }
  function open() {
    if (box?.open || document.querySelector('dialog[open]')) return;
    const out = h('div', { class: 'hits', 'aria-live': 'polite' }), field = h('input', { type: 'text', placeholder: 'Search everything', 'aria-label': 'Search everything', oninput: () => { clearTimeout(wait); wait = setTimeout(() => look(field.value.trim(), out), 160); } });
    box = h('dialog', { class: 'finder', 'aria-label': 'Search' }, h('div', { class: 'finder-top' }, icon('search'), field, h('button', { class: 'link', type: 'button', onclick: close }, 'Close')), out);
    box.addEventListener('close', () => { n++; box.remove(); }); box.addEventListener('click', (e) => { if (e.target === box) close(); });
    box.addEventListener('keydown', (e) => { const step = { ArrowDown: 1, ArrowUp: -1 }[e.key], all = [...out.querySelectorAll('.hit')]; if (e.key === 'Enter' && e.target === field && all[0]) { e.preventDefault(); all[0].click(); } if (!step || !all.length) return; e.preventDefault(); const i = all.indexOf(document.activeElement) + step; (i < 0 ? field : all[Math.min(i, all.length - 1)]).focus(); });
    document.body.append(box); box.showModal(); look('', out); field.focus();
  }
  addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); } });
  return { open };
}
