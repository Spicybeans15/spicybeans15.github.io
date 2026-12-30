// The homework planner. Shared by both apps: each passes its own h() and says how a change is kept.
// A task is { id, title, about, due: 'YYYY-MM-DD' | '', done: when | 0 }.
const noon = (day) => Date.parse(`${day}T12:00Z`);
export const goodDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(noon(s)) && new Date(noon(s)).toISOString().slice(0, 10) === s;
export const daysTo = (due, today) => Math.round((noon(due) - noon(today)) / 864e5);
const GROUPS = [['Late', (n) => n < 0], ['Today', (n) => n === 0], ['Tomorrow', (n) => n === 1], ['Next 7 days', (n) => n <= 7], ['Later', (n) => n > 7], ['No date', () => true]];
// [name, tasks] for everything still to do, soonest first.
export function sorted(tasks, today) {
  const open = tasks.filter((t) => !t.done).sort((a, b) => (a.due || '9').localeCompare(b.due || '9') || String(a.title).localeCompare(b.title)), out = new Map();
  for (const t of open) { const n = t.due ? daysTo(t.due, today) : NaN, [name] = GROUPS.find(([, fits]) => fits(n)); out.set(name, [...(out.get(name) ?? []), t]); }
  return [...out];
}
export function dueText(due, today) {
  if (!due) return '';
  const n = daysTo(due, today), date = new Date(noon(due));
  if (n < -1) return `${-n} days late`; if (n === -1) return 'Due yesterday'; if (n === 0) return 'Due today'; if (n === 1) return 'Due tomorrow';
  return `Due ${date.toLocaleDateString('en', n < 7 ? { weekday: 'long', timeZone: 'UTC' } : { month: 'short', day: 'numeric', timeZone: 'UTC' })}`;
}
// What Home shows: late work and the next few days.
export const soon = (tasks, today, most = 4) => tasks.filter((t) => !t.done && t.due && daysTo(t.due, today) <= 7).sort((a, b) => a.due.localeCompare(b.due)).slice(0, most);

// keep: { add(task), change(id, what), remove(id) }, each giving back the new list of tasks.
export function planner(h, tasks, today, keep, { subjects = [], remind = () => {}, trouble = () => {} } = {}) {
  const list = h('div', { class: 'plan-list' }), box = h('div', { class: 'planner' });
  const run = async (work, focus) => { try { tasks = await work(); draw(); if (focus) focus(); remind(tasks); } catch (e) { trouble(e); } };
  const tick = (t) => {
    const c = h('input', { type: 'checkbox', 'aria-label': `${t.title}: done` }); c.checked = Boolean(t.done);
    c.onchange = () => run(() => keep.change(t.id, { done: c.checked })); return c;
  };
  const row = (t) => {
    const li = h('li', { class: t.done ? 'done' : t.due && t.due < today ? 'late' : '' }, h('label', {}, tick(t), h('span', {}, h('strong', {}, t.title), h('small', {}, [t.about, !t.done && dueText(t.due, today)].filter(Boolean).join(' · ')))),
      h('button', { class: 'plan-act', type: 'button', 'aria-label': `Change ${t.title}`, onclick: () => { li.replaceChildren(form(t, li)); li.querySelector('input').focus(); } }, 'Change'),
      h('button', { class: 'plan-act', type: 'button', 'aria-label': `Remove ${t.title}`, onclick: () => run(() => keep.remove(t.id), () => box.querySelector('input')?.focus()) }, 'Remove'));
    return li;
  };
  const field = (label, input) => h('label', { class: 'plan-field' }, label, input);
  function form(t) {
    const title = h('input', { type: 'text', maxlength: 200, required: '', placeholder: 'Read chapter 4' }), about = h('input', { type: 'text', maxlength: 80, list: 'plan-subjects', placeholder: 'Biology' }), due = h('input', { type: 'date' });
    title.value = t?.title ?? ''; about.value = t?.about ?? ''; due.value = t?.due ?? '';
    const f = h('form', { class: 'plan-form' }, field('What to do', title), field('Class (optional)', about), field('Due (optional)', due),
      h('div', { class: 'plan-buttons' }, h('button', { class: 'btn go', type: 'submit' }, t ? 'Save' : 'Add'), t && h('button', { class: 'btn', type: 'button', onclick: () => draw() }, 'Cancel')));
    f.onsubmit = (e) => { e.preventDefault(); const what = { title: title.value.trim(), about: about.value.trim(), due: due.value }; if (!what.title) { title.focus(); return; }
      run(async () => { const all = t ? await keep.change(t.id, what) : await keep.add(what); if (!t) { title.value = ''; due.value = ''; } return all; }, () => title.isConnected && title.focus()); };
    return f;
  }
  function draw() {
    const groups = sorted(tasks, today), done = tasks.filter((t) => t.done).sort((a, b) => b.done - a.done).slice(0, 30);
    list.replaceChildren(...(groups.length ? groups.map(([name, some]) => h('section', { class: 'plan-group' }, h('h2', {}, name), h('ul', {}, some.map(row)))) : [h('p', { class: 'plan-empty' }, done.length ? 'All done. Nothing left to do.' : 'Nothing here yet. Add your first assignment above.')]),
      ...(done.length ? [h('details', { class: 'plan-group' }, h('summary', {}, `Done (${done.length})`), h('ul', {}, done.map(row)))] : []));
  }
  draw();
  box.append(form(), h('datalist', { id: 'plan-subjects' }, subjects.map((s) => h('option', { value: s }))), list); return box;
}
