// Keeping whiteboards: the save dialog, the cards on the home page, and opening one to draw on it.
import { keepable, openEasel, preview } from './easel.js';

export function boards({ h, api, toast, icon, dots, draggable, redraw }) {
  let all = [], folders = [];
  const load = async (f) => { folders = f; all = await api('GET', '/boards'); return all; };
  const inside = (folder) => all.filter((b) => (b.folder_id ?? null) === folder);
  function folderPick(chosen) {
    const pick = h('select', { 'aria-label': 'Folder' }, h('option', { value: '' }, 'No folder'), folders.map((f) => h('option', { value: f.id, selected: f.id === chosen }, f.name)), h('option', { value: 'new' }, 'Create a new folder…'));
    const made = h('input', { type: 'text', maxlength: 80, placeholder: 'For example, Biology' }), field = h('label', { class: 'field' }, 'New folder name', made); field.hidden = true;
    pick.onchange = () => { field.hidden = pick.value !== 'new'; if (!field.hidden) made.focus(); };
    const value = async () => {
      if (pick.value !== 'new') return pick.value ? Number(pick.value) : null;
      const name = made.value.trim(); if (!name) { made.focus(); throw new Error('Give the new folder a name.'); }
      const old = folders.find((f) => f.name.toLowerCase() === name.toLowerCase()); if (old) return old.id;
      const f = await api('POST', '/folders', { name }); folders = [...folders, f]; return f.id;
    };
    return { pick, field, value };
  }
  // Asks for a name and a folder. With no drawings it starts an empty board; with `old` it moves one.
  function ask({ title, folder = null, old = null, draws = [], source = '' }) {
    const name = h('input', { type: 'text', value: title, maxlength: 80, required: true }), where = folderPick(folder), problem = h('p', { role: 'alert', class: 'wrong-note' }), blank = !old && !draws.length;
    const d = h('dialog', { class: 'goal', 'aria-label': 'Whiteboard' }), wait = (on) => d.querySelectorAll('button').forEach((b) => { b.disabled = on; });
    const send = async (then) => {
      if (!name.reportValidity()) return; wait(true); problem.textContent = '';
      try {
        const at = await where.value(), b = old ? (await api('PATCH', `/boards/${old.id}`, { title: name.value, folder: at }), old) : await api('POST', '/boards', { title: name.value, folder: at, draws: keepable(draws), source });
        d.close(); await redraw(); if (then) open(b.id); else toast(old ? 'Saved.' : `Saved in ${at ? `“${folders.find((f) => f.id === at)?.name}”` : 'Whiteboards'}. You can find it on the home page.`);
      } catch (e) { problem.textContent = e.message; wait(false); }
    };
    d.append(h('h2', {}, old ? 'Name and folder' : blank ? 'New whiteboard' : 'Save this whiteboard'), !old && !blank && h('p', { class: 'soft' }, 'Keep the drawings from this lesson, and add your own on top.') || '',
      h('form', { class: 'stack', onsubmit: (e) => { e.preventDefault(); send(blank || (!old && e.submitter?.value === 'draw')); } }, h('label', { class: 'field' }, 'Name', name), h('label', { class: 'field' }, 'Folder', where.pick), where.field, problem,
        h('div', { class: 'row' }, h('button', { class: 'btn go', type: 'submit', value: 'save' }, blank ? 'Start drawing' : 'Save'), !old && !blank && h('button', { class: 'btn', type: 'submit', value: 'draw' }, 'Save and draw on it'), h('button', { class: 'link', type: 'button', onclick: () => d.close() }, 'Cancel'))));
    d.addEventListener('close', () => d.remove()); d.addEventListener('cancel', (e) => e.stopPropagation()); document.body.append(d); d.showModal(); name.select();
  }
  async function open(id) {
    try {
      const b = await api('GET', `/boards/${id}`);
      openEasel({ h, title: b.title, draws: b.draws, ink: b.ink, save: (x) => api('PATCH', `/boards/${id}`, x), onClose: () => redraw() });
    } catch (e) { toast(e.message); }
  }
  async function remove(b) { if (!confirm(`Delete the whiteboard “${b.title}” and everything you drew on it? This cannot be undone.`)) return; try { await api('DELETE', `/boards/${b.id}`); await redraw(); } catch (e) { toast(e.message); } }
  const menu = (b) => dots(b.title, [['Open', () => open(b.id)], ['Name and folder', () => ask({ title: b.title, folder: b.folder_id, old: b })], ['Delete', () => remove(b), true]]);
  // Pictures are drawn only when a card comes into view.
  const seen = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { seen.unobserve(e.target); const box = e.target; api('GET', `/boards/${box.dataset.board}`).then((b) => box.isConnected && preview(box, b.draws, b.ink)).catch(() => {}); } }, { rootMargin: '200px' });
  const card = (b) => { const look = h('span', { class: 'look', 'data-board': b.id, 'aria-hidden': 'true' }); seen.observe(look); return h('div', { class: 'with-dots' }, menu(b), draggable(h('button', { class: 'kept-card', type: 'button', onclick: () => open(b.id) }, look, h('span', {}, h('strong', {}, b.title), h('small', {}, b.source ? `From ${b.source}` : 'Your own board'))), b, 'text/x-board')); };
  const cards = (list) => h('div', { class: 'boards' }, list.map(card));
  const shelfItem = (b) => h('li', { class: 'with-dots' }, menu(b), draggable(h('button', { class: 'shelf-board', type: 'button', onclick: () => open(b.id) }, icon('board'), h('span', {}, b.title)), b, 'text/x-board'));
  return { load, inside, ask, open, cards, shelfItem, move: async (id, folder) => { try { await api('PATCH', `/boards/${id}`, { folder }); await redraw(); } catch (e) { toast(e.message); } } };
}
