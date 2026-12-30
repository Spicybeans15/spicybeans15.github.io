// Where a notebook lives (folder and tags), sharing it, and its test date.
function sheet(h, label, ...kids) {
  const d = h('dialog', { class: 'goal', 'aria-label': label }, ...kids);
  d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal();
  return d;
}

export function organise({ h, api, toast, icon, book, folders, known, fresh, done }) {
  const tags = [...(book.tags ?? [])];
  const name = h('input', { type: 'text', value: book.title, maxlength: 200 });
  const pick = h('select', {}, h('option', { value: '' }, 'No folder'), folders.map((f) => h('option', { value: f.id, selected: f.id === book.folder_id }, f.name)), h('option', { value: 'new' }, 'Create a new folder…'));
  const made = h('input', { type: 'text', maxlength: 80, placeholder: 'For example, Biology' }), madeField = h('label', { class: 'field' }, 'New folder name', made);
  const showNew = () => { madeField.hidden = pick.value !== 'new'; }; pick.onchange = () => { showNew(); if (!madeField.hidden) made.focus(); };
  const box = h('input', { type: 'text', maxlength: 30, placeholder: 'For example, Unit 3' }), chips = h('div', { class: 'tags' }), ideas = h('div', { class: 'tags' });
  const has = (t) => tags.some((x) => x.toLowerCase() === t.toLowerCase());
  const add = (raw) => { for (const t of raw.split(',').map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean)) if (!has(t)) { if (tags.length >= 8) { toast('A notebook can have up to 8 tags.'); break; } tags.push(t); } box.value = ''; draw(); };
  const draw = () => {
    chips.replaceChildren(...tags.map((t) => h('button', { type: 'button', class: 'tag', 'aria-label': `Remove the tag ${t}`, onclick: () => { tags.splice(tags.indexOf(t), 1); draw(); box.focus(); } }, t, h('span', { 'aria-hidden': 'true' }, '×'))));
    ideas.replaceChildren(...known.filter((t) => !has(t)).slice(0, 8).map((t) => h('button', { type: 'button', class: 'tag', onclick: () => add(t) }, `+ ${t}`)));
  };
  box.onkeydown = (e) => { if ((e.key === 'Enter' && box.value.trim()) || e.key === ',') { e.preventDefault(); add(box.value); } };
  const save = h('button', { class: 'btn go', type: 'submit' }, 'Save');
  const form = h('form', { class: 'stack', onsubmit: async (e) => {
    e.preventDefault(); if (box.value.trim()) add(box.value);
    save.disabled = true;
    try {
      let folder = pick.value && pick.value !== 'new' ? Number(pick.value) : null;
      if (pick.value === 'new' && made.value.trim()) {
        const wanted = made.value.trim(), old = folders.find((f) => f.name.toLowerCase() === wanted.toLowerCase());
        if (!old) folders.push(await api('POST', '/folders', { name: wanted }));
        folder = (old ?? folders.at(-1)).id;
      }
      const title = name.value.trim() || book.title;
      await api('PATCH', `/notebooks/${book.id}`, { title, folder, tags });
      d.close(); await done({ title, folder, tags });
    } catch (err) { toast(err.message); save.disabled = false; }
  } }, h('label', { class: 'field' }, 'Name', name), h('label', { class: 'field' }, 'Folder', pick), madeField,
    h('div', { class: 'tag-box' }, h('label', { class: 'field' }, 'Tags', box), chips, ideas, h('p', { class: 'soft small' }, 'Press Enter after each tag. You can add several.')),
    h('div', { class: 'row' }, save, h('button', { class: 'btn', type: 'button', onclick: () => d.close() }, fresh ? 'Not now' : 'Cancel')));
  // With no folders yet, go straight to naming the first one.
  if (fresh && !folders.length) pick.value = 'new';
  showNew(); draw();
  const d = sheet(h, 'Folder and tags', h('div', { class: 'stack' }, h('h2', {}, fresh ? 'Where should this notebook go?' : 'Folder and tags'), fresh && h('p', { class: 'soft' }, 'Put it in a folder and tag it, so it’s easy to find later. You can leave anything blank.')), form);
  (madeField.hidden ? name : made).focus();
}

export function shareBook({ h, book }) {
  const link = (as, title, text) => h('a', { href: `/api/notebooks/${book.id}/share?as=${as}`, download: '', onclick: async (e) => {
    e.preventDefault(); note.textContent = '';
    try {
      const r = await fetch(e.currentTarget.href); if (!r.ok) throw new Error((await r.json()).error);
      const file = decodeURIComponent(/filename\*=UTF-8''([^;]+)/.exec(r.headers.get('Content-Disposition'))?.[1] ?? /filename="([^"]+)"/.exec(r.headers.get('Content-Disposition'))?.[1] ?? 'notebook.cairn');
      const url = URL.createObjectURL(await r.blob()), a = h('a', { href: url, download: file }); a.click(); setTimeout(() => URL.revokeObjectURL(url), 10000);
      note.textContent = `Saved “${file}” to your downloads. Send it to your classmate like any other file.`;
    } catch (err) { note.textContent = err.message; }
  } }, h('strong', {}, title), h('small', {}, text));
  const note = h('p', { role: 'status', class: 'soft' });
  const d = sheet(h, 'Share', h('h2', {}, `Share “${book.title}”`), h('div', { class: 'share-list' },
    link('all', 'The whole notebook', 'Sources, notes, lessons and cards. They open it in Cairn with “New notebook”.'),
    link('cards', 'Just the flashcards', 'A smaller file, also for Cairn.'),
    link('text', 'Flashcards as plain text', 'For Quizlet, Anki or a spreadsheet: one card per line, with a tab between front and back.')),
  h('p', { class: 'soft small' }, 'Your progress, quiz results, tutor chats and recordings are not included. Only share material you’re allowed to pass on.'), note, h('button', { class: 'btn', type: 'button', onclick: () => d.close() }, 'Close'));
}

const REVIEW = { explain: ['Explain it back to the tutor', 'tutor/explain'], mock: ['Take a mock exam, then review what you missed', 'quiz'], light: ['Light review: your due cards, then rest', 'cards'] };
export function testCard({ h, api, toast, nb, plural, refresh }) {
  const set = async (v) => { try { await api('PATCH', `/notebooks/${nb.id}`, { testDate: v }); await refresh(); } catch (e) { toast(e.message); } };
  const p = nb.test, day = (k) => new Date(`${k}T12:00`).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' });
  const local = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const input = h('input', { type: 'date', 'aria-label': 'Test date', min: local(new Date()), value: p && p.days >= 0 ? p.date : '' });
  const save = h('button', { class: 'btn', type: 'button', onclick: () => (input.value ? set(input.value) : toast('Pick a date first.')) }, p ? 'Change' : 'Plan for it');
  if (!p) return h('section', { class: 'test' }, h('div', {}, h('strong', {}, 'Is there a test coming up?'), h('small', { class: 'soft' }, 'Give the date and your lessons and review are planned backward from it.')), h('div', { class: 'row' }, input, save));
  const clear = h('button', { class: 'link', type: 'button', onclick: () => set(null) }, 'Remove the date');
  if (p.days < 0) return h('section', { class: 'test' }, h('div', {}, h('strong', {}, `Your test was on ${day(p.date)}.`), h('small', { class: 'soft' }, 'Is there another one coming?')), h('div', { class: 'row' }, input, save, clear));
  const today = local(new Date()), now = p.plan.find((x) => x.day === today);
  const what = (x) => (x.lessons.length ? h('span', {}, x.lessons.join(', ')) : h('a', { href: `#/n/${nb.id}/${REVIEW[x.review][1]}` }, REVIEW[x.review][0]));
  const next = p.days === 0 ? 'It’s today. Look over your due cards, then trust what you know. Good luck!' : now ? (now.lessons.length ? `Today: ${plural(now.lessons.length, 'lesson')}, then any cards that are due.` : `Today: ${REVIEW[now.review][0].toLowerCase()}.`) : 'You’re on track. Review any cards that are due today.';
  return h('section', { class: 'test' }, h('b', {}, p.days ? String(p.days) : '!'), h('div', {}, h('strong', {}, p.days ? `${p.days === 1 ? 'day' : 'days'} until your test on ${day(p.date)}` : 'Test day'), h('small', { class: 'soft' }, next)),
    h('details', {}, h('summary', {}, 'See the plan, or change the date'), h('ol', {}, p.plan.map((x) => h('li', { class: x.day === today && 'now' }, h('span', {}, x.day === today ? 'Today' : day(x.day)), what(x))), h('li', {}, h('span', {}, day(p.date)), h('strong', {}, 'Test day'))), h('div', { class: 'row' }, input, save, clear)));
}
