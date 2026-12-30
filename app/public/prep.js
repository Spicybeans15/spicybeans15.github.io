// Midterm and finals prep for a textbook: pick the units, find weak spots, review, then take a practice exam.
// Both versions of Cairn use this file.
import { drill } from './desk.js';
import { finalTest, passed } from './final.js';
import { daysTo, goodDay } from './planner.js';

export const KINDS = { midterm: 'Midterm prep', finals: 'Finals prep' };
// The units before the midterm: the first half, unless the textbook says otherwise.
export const half = (book) => Math.min(book.chapters.length, Number(book.midterm) || Math.ceil(book.chapters.length / 2));
export const usual = (kind, book) => book.chapters.map((_, i) => i).slice(0, kind === 'midterm' ? half(book) : undefined);
const spread = (us) => (us.length > 1 && us.at(-1) - us[0] === us.length - 1 ? `Units ${us[0] + 1} to ${us.at(-1) + 1}` : `Unit${us.length > 1 ? 's' : ''} ${us.map((u) => u + 1).join(', ')}`);
const mix = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

// Each key word becomes a question of the first lesson that uses it.
export function wordQuestions(words, chapters) {
  const out = [], names = words.map((w) => w[0]);
  for (const [i, [word, means]] of words.entries()) {
    const at = new RegExp(`(?<![\\p{L}\\p{N}])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'iu');
    if (at.test(means) || names.length < 4) continue;
    const place = chapters.flatMap((c, ch) => c.lessons.map((l, li) => ({ ch, L: `${ch}-${li}`, text: `${l.title} ${l.text ?? ''}` }))).find((x) => at.test(x.text)); if (!place) continue;
    out.push({ f: `Which key word fits? ${means}`, b: word, w: [5, 9, 3].map((k) => names[(i + k) % names.length]).filter((x, k, all) => x !== word && all.indexOf(x) === k).slice(0, 3), ch: place.ch, L: place.L });
  }
  return out.filter((q) => q.w.length === 3);
}
// Weakest first. A unit with no answers yet counts as half known.
export const weakest = (us, check = {}) => { const know = (u) => (check[u]?.[1] ? check[u][0] / check[u][1] : 0.5); return [...us].sort((a, b) => know(a) - know(b) || a - b); };
// [days from today, what to do] from today to the day before the exam.
export function schedule(us, days, check) {
  if (!(days > 0) || !us.length) return [];
  const order = weakest(us, check), slots = new Map(), put = (d, x) => slots.set(d, [...(slots.get(d) ?? []), x]);
  if (days === 1) { order.forEach((u) => put(0, u)); put(0, 'exam'); return [...slots]; }
  const free = Math.min(days - 1, 21), step = Math.max(1, Math.floor(free / us.length));
  order.forEach((u, i) => put(us.length > free ? Math.floor(i * free / us.length) : i * step, u)); put(days - 1, 'exam');
  return [...slots].sort((a, b) => a[0] - b[0]);
}

// about: { kind, title, midterm, chapters: [{ title, summary, lessons: [{ title, goal, text }] }], words, questions, state, today, lesson(key), back, keep(state), taken(right, total, set, said) }
export function prep(kit, about) {
  const { h, inline } = kit, all = [...about.questions, ...wordQuestions(about.words ?? [], about.chapters)], name = about.kind === 'midterm' ? 'midterm' : 'final exam';
  const s = { units: usual(about.kind, about), date: '', check: {}, best: null, ...about.state }; s.units = s.units.filter((u) => about.chapters[u]); if (!s.units.length) s.units = usual(about.kind, about);
  const save = () => about.keep(s), from = (u) => all.filter((q) => q.ch === u), title = (u) => `Unit ${u + 1}: ${about.chapters[u].title}`, box = h('div', { class: 'prep' });
  const score = (q, ok) => { const c = s.check[q.ch] ??= [0, 0]; c[1]++; if (ok) c[0]++; };
  const step = (n, words, ...kids) => h('section', { class: 'sheet stack' }, h('h2', {}, h('span', { class: 'prep-n', 'aria-hidden': 'true' }, String(n)), words), ...kids);
  const jump = () => box.scrollIntoView({ block: 'start' });

  function exam() {
    const qs = s.units.flatMap(from), test = finalTest(kit, { title: about.title, chapters: about.chapters.map((c, i) => ({ title: `Unit ${i + 1}: ${c.title}`, lessons: c.lessons.map((l) => l.title) })), questions: qs, best: s.best, lesson: about.lesson, back: about.back, plain: true, covers: `${qs.length} questions from ${spread(s.units).toLowerCase()}.`,
      save: (right, total, set, said) => { s.check = {}; set.forEach((q, i) => score(q, said[i] === q.b)); if (!s.best || right / total > s.best[0] / s.best[1]) s.best = [right, total, Date.now()]; save(); about.taken?.(right, total, set, said); } });
    box.replaceChildren(h('div', {}, h('button', { class: 'btn small', type: 'button', onclick: () => { draw(); jump(); } }, `Back to ${about.kind === 'midterm' ? 'midterm' : 'finals'} prep`)), test); jump();
  }
  function draw() {
    const order = weakest(s.units, s.check), tried = s.units.some((u) => s.check[u]?.[1]), left = s.date ? daysTo(s.date, about.today) : null;
    const picks = about.chapters.map((c, i) => h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: s.units.includes(i), onchange: (e) => {
      const next = e.target.checked ? [...s.units, i].sort((a, b) => a - b) : s.units.filter((u) => u !== i); if (!next.length) { e.target.checked = true; return; }
      s.units = next; s.best = null; save(); draw(); box.querySelectorAll('.prep-units input')[i].focus({ preventScroll: true });
    } }), h('span', {}, title(i))));
    const date = h('input', { type: 'date', value: s.date, min: about.today, onchange: (e) => { s.date = goodDay(e.target.value) ? e.target.value : ''; save(); draw(); } });
    const day = (n) => (n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : new Date(Date.parse(`${about.today}T12:00Z`) + n * 864e5).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }));
    const plan = left > 0 ? h('ul', { class: 'prep-plan' }, schedule(s.units, left, s.check).map(([d, x]) => h('li', {}, h('strong', {}, day(d)), h('span', {}, x.map((u) => (u === 'exam' ? 'Take the practice exam' : `Review ${title(u)}`)).join('. '))))) : left !== null && h('p', {}, left === 0 ? 'It’s today. Skim the unit goals below, then trust what you know. Good luck!' : 'That date has passed. Pick a new one when you have it.');
    const spot = h('div'), quick = h('button', { class: tried ? 'btn' : 'btn go', type: 'button', onclick: () => {
      const got = {}; quick.hidden = true;
      spot.replaceChildren(drill(kit, () => mix(s.units.flatMap((u) => mix(from(u)).slice(0, 2).map((q) => ({ ...q, from: `Unit ${u + 1}` })))), { heard: (q, ok) => { const c = got[q.ch] ??= [0, 0]; c[1]++; if (ok) c[0]++; }, done: () => { s.check = { ...s.check, ...got }; save(); draw(); box.querySelector('.prep-found')?.scrollIntoView({ block: 'center' }); } })); spot.querySelector('button')?.focus({ preventScroll: true });
    } }, tried ? 'Check again' : 'Find my weak spots');
    const review = order.map((u) => {
      const c = about.chapters[u], got = s.check[u], area = h('div'), go = h('button', { class: 'btn small', type: 'button', onclick: () => { go.hidden = true; area.replaceChildren(drill(kit, () => mix(from(u)))); area.querySelector('button').focus({ preventScroll: true }); } }, `Practice Unit ${u + 1}`);
      return h('details', { class: 'prep-unit' }, h('summary', {}, title(u), got?.[1] > 0 && h('small', { class: got[0] / got[1] < 0.7 ? 'weak' : '' }, `${got[0]} of ${got[1]} right`)), h('div', { class: 'stack' }, h('p', { class: 'soft' }, 'Say each one out loud. Open the lesson if you get stuck.'),
        h('ul', {}, c.lessons.map((l, i) => h('li', {}, `Can you ${String(l.goal ?? '').replace(/^After this you can /, '').replace(/\.$/, '')}? `, h('a', { href: about.lesson(`${u}-${i}`) }, l.title)))), from(u).length > 0 && h('div', {}, go), area));
    });
    box.replaceChildren(...[h('section', { class: 'sheet stack' }, h('fieldset', { class: 'prep-units' }, h('legend', {}, `Units on your ${name}`), picks), h('p', { class: 'soft small' }, about.kind === 'midterm' ? 'These are the usual units for a midterm. Change them to match what your teacher says.' : 'A final usually covers everything. Take out anything your teacher says to skip.'), h('label', { class: 'field prep-date' }, `When is it? (optional)`, date), plan),
      step(1, 'Find your weak spots', h('p', {}, `Two quick questions from each unit.`), tried && h('p', { class: 'prep-found', role: 'status' }, `Start with ${title(order[0])}.`), h('div', {}, quick), spot),
      step(2, 'Review', h('p', { class: 'soft' }, tried ? 'Weakest unit first.' : 'Every unit, with what you should be able to do.'), review),
      step(3, 'Take the practice exam', h('p', {}, `${s.units.flatMap(from).length} questions from ${spread(s.units).toLowerCase()}. Nothing is marked until you hand it in.`), s.best && h('p', {}, `Your best: ${s.best[0]} of ${s.best[1]}${passed(s.best[0], s.best[1]) ? '. You’re ready.' : '.'}`), h('div', {}, h('button', { class: 'btn go', type: 'button', onclick: exam }, 'Open the practice exam'))),
      h('p', { class: 'soft small' }, 'These questions come from the Cairn textbook. Your real exam may cover other things, so check your teacher’s study guide too.')].filter(Boolean));
  }
  draw(); return box;
}
// Two buttons for a textbook's page.
export const prepLinks = (h, link, book, states = {}) => h('div', { class: 'prep-links' }, Object.entries(KINDS).map(([k, words]) => { const best = states?.[k]?.best; return h('a', { href: link(k) }, h('strong', {}, words), h('small', {}, `${spread(states?.[k]?.units ?? usual(k, book))}${best ? ` · best ${best[0]} of ${best[1]}` : ''}`)); }));
