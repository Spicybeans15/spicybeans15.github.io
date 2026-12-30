// The Textbooks shelf, each textbook's contents page and its key words.
import { suits } from './workout.js';
import { pebble } from './mascot.js';
import { cover, hasCover } from './covers.js';
import { drill, studySheet, wordList } from './desk.js';
import { icon } from './icons.js';
import { LATEST, PATHS, paths, pathsWith } from './paths.js';
import { labsFor } from './labs.js';
import { finalTest, passed } from './final.js';
import { KINDS, prep, prepLinks } from './prep.js';

const seed = (s) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
export const PACES = [[1, '1 lesson a day (slow and steady)'], [2, '2 lessons a day'], [3, '3 lessons a day'], [0, 'No limit']];
export const paceSelect = (h, value, onchange) => h('select', { onchange }, PACES.map(([v, l]) => h('option', { value: v, selected: v === value }, l)));
export const GROUPS = ['Science', 'Math', 'History and society', 'English and languages', 'Computers', 'Arts', 'Life skills'];
// Free pages on other sites that cover the same chapter.
export const readMore = (h, refs) => h('ul', { class: 'more-reading' }, refs.map((r) => h('li', {}, h('a', { href: r.url, target: '_blank', rel: 'noopener noreferrer' }, r.title), h('small', { class: 'soft' }, ` ${r.by}`))));

export function library({ h, api, busy, go, prose, inline, terrain, plural, cheer, name }) {
  // A new course file without a drawing still gets the contour pattern.
  const picture = (c) => (hasCover(c.id) ? cover(c.id) : terrain(h('canvas', { 'aria-hidden': 'true' }), seed(c.id)));
  let only = null;
  async function shelf() {
    const list = await api('GET', '/courses'), groups = [...new Set([...GROUPS, ...list.map((c) => c.group)])].filter((g) => list.some((c) => c.group === g));
    const card = (c) => h('a', { class: 'book', href: `#/textbooks/${c.id}` }, picture(c), h('strong', {}, c.title), h('small', {}, c.blurb), h('small', { class: c.notebook ? 'begun' : undefined }, c.notebook ? 'You have started this' : plural(c.lessons, 'lesson')));
    // An honors book follows the book it builds on.
    const order = (g) => list.filter((c) => c.group === g && !c.base).flatMap((c) => [c, ...list.filter((x) => x.base === c.id)]);
    const seek = h('input', { type: 'text', placeholder: 'Find a textbook', 'aria-label': 'Find a textbook', oninput: () => draw() }), body = h('div', { class: 'stack wide' });
    const tabs = [null, 'New', ...groups], chips = tabs.map((g) => h('button', { type: 'button', class: 'pill-btn', onclick: () => { only = g; draw(); } }, g ?? 'All'));
    const draw = () => {
      chips.forEach((b, i) => b.setAttribute('aria-pressed', String(tabs[i] === only)));
      const q = seek.value.trim().toLowerCase(), shown = (only === 'New' ? ['New'] : groups.filter((g) => !only || g === only)).map((g) => [g, (g === 'New' ? LATEST.map((id) => list.find((c) => c.id === id)).filter(Boolean) : order(g)).filter((c) => !q || `${c.title} ${c.blurb}`.toLowerCase().includes(q))]).filter(([, x]) => x.length);
      body.replaceChildren(...(shown.length ? shown.map(([g, x]) => h('section', { class: 'group wide' }, h('h2', {}, g, h('small', { class: 'soft count' }, String(x.length))), h('div', { class: 'books' }, x.map(card)))) : [h('p', { class: 'soft' }, 'No textbook like that here. You can start a notebook from any topic instead.'), h('a', { class: 'btn', href: '#/new' }, 'New notebook')]));
    };
    if (only && !tabs.includes(only)) only = null; draw();
    return h('div', { class: 'page' }, h('header', { class: 'hero low sky' }, terrain(h('canvas', { 'aria-hidden': 'true' }), 23, true), h('h1', {}, 'Textbooks'), h('p', {}, `${list.length} courses, ready to start. Each has lessons, quizzes, cards, games, podcasts and the tutor.`)),
      h('a', { class: 'pointer', href: '#/paths' }, icon('route'), h('span', {}, h('strong', {}, 'Not sure where to start? Follow a path'), h('small', {}, `${PATHS.length} paths, from medicine to software, that line textbooks up in order.`))),
      h('div', { class: 'shelf-tools' }, seek, h('div', { class: 'pills', role: 'group', 'aria-label': 'Subject' }, chips)), body,
      h('p', { class: 'soft' }, 'These were written by Claude for this app at high school level. They have not been checked by a teacher, so use your class textbook if the two disagree.'));
  }
  // Learning paths: every path, or one of them step by step.
  async function trails(id) {
    const list = new Map((await api('GET', '/courses')).map((c) => [c.id, c])), kit = paths({ h, link: (x) => `#/paths/${x}`, book: (x) => `#/textbooks/${x}` }, (x) => list.get(x)), p = id && kit.page(id);
    return p ? h('div', { class: 'page' }, h('a', { class: 'back-link', href: '#/paths' }, '‹ All paths'), h('div', {}, h('h1', {}, p.title), h('p', { class: 'soft' }, p.blurb)), p.body)
      : h('div', { class: 'page' }, h('a', { class: 'back-link', href: '#/textbooks' }, '‹ Textbooks'), h('header', { class: 'hero low sky' }, terrain(h('canvas', { 'aria-hidden': 'true' }), 41, true), h('h1', {}, 'Learning paths'), h('p', {}, 'Textbooks lined up toward a goal, each one ready for the next.')), kit.index());
  }
  async function book(id, part) {
    const c = await api('GET', `/courses/${encodeURIComponent(id)}`), lessons = c.chapters.reduce((n, x) => n + x.sections.length, 0);
    if (part === 'words') return h('div', { class: 'page' }, h('a', { class: 'back-link', href: `#/textbooks/${c.id}` }, `‹ ${c.title}`), h('div', {}, h('h1', {}, 'Key words'), h('p', { class: 'soft' }, `${c.words.length} words worth knowing in ${c.title}.`)), wordList({ h, inline }, c.words, c.notebook ? h('button', { class: 'btn', type: 'button', onclick: (e) => { const b = e.target; busy(b, 'Adding', async () => { const x = await api('POST', `/courses/${c.id}/words`); b.replaceWith(h('a', { class: 'btn', href: `#/n/${x.notebook}/cards` }, x.added ? `${plural(x.added, 'flashcard')} added. See them` : 'Already in your flashcards. See them')); }); } }, icon('cards'), 'Add to my flashcards') : h('small', { class: 'soft' }, 'Start this course to save these as flashcards.')));
    if (part === 'sheet') return h('div', { class: 'page' }, h('a', { class: 'back-link', href: `#/textbooks/${c.id}` }, `‹ ${c.title}`), h('div', {}, h('h1', {}, `${c.title}: study sheet`), h('p', { class: 'soft no-print' }, 'The whole textbook at a glance, to read on screen or on paper.')), studySheet({ h, inline }, { chapters: c.chapters.map((x) => ({ title: x.title, summary: x.summary, lessons: x.sections.map((s) => ({ title: s.title, goal: s.objective })) })), words: c.words, questions: [...c.deck, ...c.asks], print: true }));
    if (part === 'final') return h('div', { class: 'page' }, h('a', { class: 'back-link', href: `#/textbooks/${c.id}` }, `‹ ${c.title}`), h('div', {}, h('h1', {}, 'Final test'), h('p', { class: 'soft' }, c.title)), h('div', { class: 'wide' }, finalTest({ h, inline, pebble, cheer }, { title: c.title, chapters: c.chapters.map((x) => ({ title: x.title, lessons: x.sections.map((s) => s.title) })), questions: [...c.deck, ...c.asks], best: c.final, name: name(), lesson: (k) => (c.notebook ? `#/n/${c.notebook}/route` : `#/textbooks/${c.id}/${k}`), back: `#/textbooks/${c.id}`, print: true, save: (right, total) => api('POST', `/courses/${c.id}/final`, { right, total }).catch(() => {}) })));
    if (Object.hasOwn(KINDS, part ?? '')) return h('div', { class: 'page' }, h('a', { class: 'back-link', href: `#/textbooks/${c.id}` }, `‹ ${c.title}`), h('div', {}, h('h1', {}, KINDS[part]), h('p', { class: 'soft' }, c.title)), h('div', { class: 'wide' }, prep({ h, inline, pebble, cheer }, { kind: part, title: c.title, midterm: c.midterm, chapters: c.chapters.map((x) => ({ title: x.title, lessons: x.sections.map((s) => ({ title: s.title, goal: s.objective, text: s.text })) })), words: c.words, questions: [...c.deck, ...c.asks], state: c.prep?.[part], today: new Date().toLocaleDateString('en-CA'), lesson: (k) => `#/textbooks/${c.id}/${k}`, back: `#/textbooks/${c.id}`, keep: (state) => api('PUT', `/courses/${c.id}/prep`, { kind: part, ...state }).catch(() => {}) })));
    const pace = paceSelect(h, 1);
    const start = h('div', { class: 'notice stack' }, c.notebook ? h('div', { class: 'row' }, h('strong', {}, 'You have started this course.'), h('a', { class: 'btn go', href: `#/n/${c.notebook}/route` }, 'Continue')) : [
      h('label', { class: 'field' }, 'How many new lessons a day?', pace), h('p', { class: 'soft' }, 'After that, new lessons rest until tomorrow so what you learned can settle. Review, games and the tutor stay open. You can change this later.'),
      h('button', { class: 'btn go', onclick: (e) => busy(e.target, 'Setting up', async () => { const r = await api('POST', `/courses/${c.id}/start`, { pace: Number(pace.value) }); go(`#/n/${r.id}/route`); }) }, 'Start this course')]);
    const check = (i) => { const set = c.deck.filter((q) => q.ch === i), box = h('div', { class: 'wide' }); if (!set.length) return false; const b = h('button', { class: 'btn small', type: 'button', onclick: () => { b.hidden = true; box.replaceChildren(drill({ h, inline }, () => set)); box.querySelector('button').focus({ preventScroll: true }); } }, icon('quiz'), 'Quick check'); return [h('div', { class: 'row' }, b), box]; };
    const watch = (v) => h('li', {}, h('a', { href: c.notebook ? `#/n/${c.notebook}/watch/${v.id}` : `https://www.youtube.com/watch?v=${v.id}`, target: c.notebook ? undefined : '_blank', rel: 'noopener noreferrer' }, v.title), h('small', { class: 'soft' }, ` ${v.by}`));
    const open = /^\d+-\d+$/.test(part ?? '') ? part : null;
    const chapters = c.chapters.map((x, i) => h('section', { class: 'chapter' }, h('h2', {}, `Unit ${i + 1}: ${x.title}`), h('p', { class: 'soft' }, x.summary),
      h('div', { class: 'lesson-list' }, x.sections.map((s, j) => h('details', { open: open === `${i}-${j}`, 'data-at': `${i}-${j}` }, h('summary', {}, s.title, s.honors && c.base ? h('span', { class: 'badge' }, 'Honors') : ''), prose(s.text)))),
      check(i), (x.videos.length > 0 || x.refs.length > 0) && h('div', { class: 'extras' }, x.videos.length > 0 && h('div', {}, h('h3', {}, icon('watch'), 'Watch'), h('ul', { class: 'more-reading' }, x.videos.map(watch))), x.refs.length > 0 && h('div', {}, h('h3', {}, icon('book'), 'Read more'), readMore(h, x.refs)))));
    if (open) setTimeout(() => document.querySelector(`[data-at="${open}"]`)?.scrollIntoView({ block: 'center' }), 60);
    return h('div', { class: 'page' }, h('a', { class: 'back-link', href: '#/textbooks' }, '‹ All textbooks'), h('header', { class: 'course-top' }, picture(c), h('div', {}, h('h1', {}, c.title), h('p', { class: 'soft' }, c.blurb), h('p', { class: 'facts' }, [c.level, plural(c.chapters.length, 'unit'), plural(lessons, 'lesson')].map((t) => h('span', {}, t))),
      c.words.length > 0 && h('a', { class: 'btn small', href: `#/textbooks/${c.id}/words` }, icon('notes'), `${c.words.length} key words`), h('a', { class: 'btn small', href: `#/textbooks/${c.id}/sheet` }, icon('file'), 'Study sheet'), c.asks.length > 0 && h('a', { class: 'btn small', href: `#/textbooks/${c.id}/final` }, icon('medal'), c.final ? (passed(...c.final) ? 'Final test: passed' : `Final test: best ${c.final[0]} of ${c.final[1]}`) : 'Final test'), suits(c.id).length > 0 && h('a', { class: 'btn small', href: `#/practice/for-${c.id}` }, icon('target'), 'Practice problems'), labsFor(c.id).map((l) => h('a', { class: 'btn small', href: `#/lab/${l.id}` }, icon('lab'), l.title)), pathsWith(c.id).length > 0 && h('div', { class: 'path-links' }, h('span', { class: 'soft' }, 'Part of'), pathsWith(c.id).map((p) => h('a', { class: 'pill-btn', href: `#/paths/${p.id}` }, p.title))))), start, c.asks.length > 0 && h('section', { class: 'group wide' }, h('h2', {}, 'Get ready for exams'), prepLinks(h, (k) => `#/textbooks/${c.id}/${k}`, c, c.prep)), chapters);
  }
  return { shelf, book, trails };
}
export function restCard({ h, nb, clockWords }) {
  const left = h('strong', { class: 'time' }), show = () => { left.textContent = clockWords(nb.nextAt - Date.now()); };
  const box = h('div', { class: 'sheet rest' }, pebble('sleep'), h('div', { class: 'stack' }, h('h2', {}, 'Today’s lessons are done'), left, h('p', {}, 'until the next one opens. Coming back after a break is what makes it stick, so today’s questions return as cards tomorrow.'),
    h('div', { class: 'row' }, h('a', { class: 'btn go', href: `#/n/${nb.id}/games` }, 'Play a game'), h('a', { class: 'btn', href: `#/n/${nb.id}/quiz` }, 'Take a quiz'), h('a', { class: 'btn', href: `#/n/${nb.id}/tutor/explain` }, 'Explain it back'))));
  show(); const t = setInterval(() => { if (!box.isConnected) return clearInterval(t); if (Date.now() >= nb.nextAt) { clearInterval(t); dispatchEvent(new Event('lessonopen')); } else show(); }, 1000);
  return box;
}
