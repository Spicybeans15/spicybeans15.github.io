// The daily mix and the milestones. Both versions of Cairn use this file, and the server uses its rules, so nothing here touches the page until it is asked to draw.
// Same day, same questions: the day is the seed.
function dice(seed) { let n = [...seed].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261); return () => { n = (n + 0x6d2b79f5) >>> 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const shuffled = (list, roll) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(roll() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Ten questions a day. Most come from the books the student has started and the rest from other shelves, one book at a time so no subject takes over.
// books: [{ id, title, deck, mine }]
export function dailyMix(books, day, size = 10) {
  const roll = dice(`cairn ${day}`), out = [];
  const deal = (list, room) => {
    const piles = shuffled(list, roll).map((b) => ({ b, cards: shuffled(b.deck, roll) }));
    for (let left = room, i = 0; left > 0 && piles.some((p) => p.cards.length); i++) { const p = piles[i % piles.length], c = p.cards.pop(); if (c && !out.some((x) => x.f === c.f)) { out.push({ f: c.f, b: c.b, w: c.w, from: p.b.title, book: p.b.id }); left--; } }
  };
  const mine = books.filter((b) => b.mine);
  deal(mine, Math.round(size * 0.7)); deal(books.filter((b) => !b.mine), size - out.length); if (out.length < size) deal(mine, size - out.length);
  return shuffled(out, roll);
}

const FLAG = 'M13 28V10l12 4.500-12 4.500', PEAK = 'M5 28 15 12l5 7 3-4 8 13z', FIRE = 'M18 7c2 6 8 8 8 15a8 8 0 0 1-16 0c0-4 3-5 3-9 3 1 3 3 3 5 2-2 3-6 2-11z', CLOCK = 'M18 8a10 10 0 1 0 .1 0M18 12v7l5 3', TICK = 'M9 19l6 6 12-13', STAR = 'M18 7l3.500 7.200 7.800 1-5.700 5.500 1.400 7.900-7-3.800-7 3.800 1.400-7.900L6.700 15.200l7.800-1z', CARDS = 'M13 8h14v16H13zM9 12v16h14', BOOK = 'M7 10c4-1 8-1 11 2 3-3 7-3 11-2v16c-4-1-8-1-11 2-3-3-7-3-11-2zM18 12v16', PEN = 'M8 28l2-7L23 8l5 5-13 13zM20 11l5 5', DICE = 'M9 9h18v18H9zM14 14h.1M22 14h.1M18 18h.1M14 22h.1M22 22h.1';
// id, name, what it takes, which count, how many, color, drawing
export const MEDALS = [
  ['lessons-1', 'First step', 'Finish a lesson', 'lessons', 1, '#2f7d68', FLAG], ['lessons-10', 'Trail walker', 'Finish 10 lessons', 'lessons', 10, '#1f7f8f', FLAG], ['lessons-50', 'Ridge runner', 'Finish 50 lessons', 'lessons', 50, '#5a3f9e', PEAK], ['lessons-150', 'Summit', 'Finish 150 lessons', 'lessons', 150, '#b8860b', PEAK],
  ['streak-3', 'Warm coals', 'Reach your goal 3 days in a row', 'streak', 3, '#e8641f', FIRE], ['streak-7', 'Campfire', 'Reach your goal 7 days in a row', 'streak', 7, '#c8440f', FIRE], ['streak-30', 'Beacon', 'Reach your goal 30 days in a row', 'streak', 30, '#b8860b', FIRE],
  ['minutes-60', 'First hour', 'Study for 1 hour in all', 'minutes', 60, '#2c7a4b', CLOCK], ['minutes-600', 'Ten hours', 'Study for 10 hours in all', 'minutes', 600, '#1a7fa8', CLOCK], ['minutes-3000', 'Fifty hours', 'Study for 50 hours in all', 'minutes', 3000, '#b8860b', CLOCK],
  ['quizzes-5', 'Quiz taker', 'Take 5 quizzes', 'quizzes', 5, '#a83d6b', TICK], ['quizzes-30', 'Test ready', 'Take 30 quizzes', 'quizzes', 30, '#5a3f9e', TICK], ['perfect-1', 'Clean sheet', 'Get every question right in a quiz', 'perfect', 1, '#b8860b', STAR],
  ['cards-25', 'Card carrier', 'Get 25 flashcards to stick', 'cards', 25, '#1a7fa8', CARDS], ['cards-200', 'Long memory', 'Get 200 flashcards to stick', 'cards', 200, '#5a3f9e', CARDS],
  ['subjects-3', 'Explorer', 'Start 3 textbooks', 'subjects', 3, '#2f7d68', BOOK], ['books-1', 'Cover to cover', 'Finish every lesson in a textbook', 'books', 1, '#b8860b', BOOK],
  ['finals-1', 'Top marks', 'Pass the final test of a textbook', 'finals', 1, '#2c7a4b', STAR], ['finals-5', 'Scholar', 'Pass 5 final tests', 'finals', 5, '#b8860b', STAR],
  ['boards-1', 'At the board', 'Save a whiteboard', 'boards', 1, '#7d5a1c', PEN], ['mixes-1', 'Mixed bag', 'Finish a daily mix', 'mixes', 1, '#a83d6b', DICE], ['mixes-10', 'Good mixer', 'Finish 10 daily mixes', 'mixes', 10, '#c8440f', DICE],
].map(([id, title, about, count, need, color, d]) => ({ id, title, about, count, need, color, d }));

// got: { id: when }. Adds what the counts now earn and returns the new ones. A medal is never taken back.
export function earn(got, counts, t) { const fresh = MEDALS.filter((m) => !got[m.id] && (counts[m.count] ?? 0) >= m.need); for (const m of fresh) got[m.id] = t; return fresh; }
// The unearned medal that is closest, among counts the student has begun.
export const nextMedal = (got, counts) => MEDALS.filter((m) => !got[m.id] && counts[m.count] > 0).sort((a, b) => counts[b.count] / b.need - counts[a.count] / a.need)[0] ?? MEDALS.find((m) => !got[m.id]) ?? null;
// The longest run of days in a list of YYYY-MM-DD.
export function longestRun(days) { let best = 0, run = 0, last = null; for (const d of [...days].sort()) { const n = Math.round(Date.parse(`${d}T12:00Z`) / 864e5); run = last !== null && n === last + 1 ? run + 1 : n === last ? run : 1; last = n; best = Math.max(best, run); } return best; }

export function medal(m, on = true) {
  const s = document.createElement('span'); s.className = `medal${on ? '' : ' off'}`; s.style.setProperty('--medal', m.color); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<svg viewBox="0 0 36 48"><path class="ribbon" d="M9 28l-4 17 7-4 6 6 6-6 7 4-4-17z"/><circle cx="18" cy="18" r="17"/><circle class="rim" cx="18" cy="18" r="14"/><path class="mark" d="${m.d}"/></svg>`; return s;
}
export function medalWall(h, got, counts) {
  const day = (t) => new Date(t).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' });
  const part = (m) => { const n = Math.min(m.need, Math.floor(counts[m.count] ?? 0)), i = h('i'); i.style.width = `${n / m.need * 100}%`; return [h('span', { class: 'medal-bar' }, i), h('small', {}, `${n} of ${m.need}`)]; };
  return h('ul', { class: 'medals' }, MEDALS.map((m) => h('li', { class: got[m.id] ? 'got' : '' }, medal(m, Boolean(got[m.id])), h('strong', {}, m.title), h('small', {}, m.about), got[m.id] ? h('small', { class: 'when' }, `Earned ${day(got[m.id])}`) : part(m))));
}

// Dollar signs also mark math. "$20 a day and spends $7" is money: a closing sign has no space before it and no digit after it.
export const money = { extensions: [{
  name: 'money', level: 'inline', start: (s) => { const i = s.search(/\$\d/); return i < 0 ? undefined : i; },
  tokenizer: (s) => (/^\$\d/.test(s) && !/^\$(?:\\.|[^\\\n$])*?(?:\\.|[^\s\\$])\$(?!\d)/.test(s) ? { type: 'money', raw: '$', text: '$' } : undefined), renderer: () => '$',
}] };

// A formula wider than its page shrinks until it fits, so nobody has to slide it sideways.
let fitter;
const fit = (e) => { if (!e.clientWidth || e.dataset.wide === String(e.clientWidth)) return; e.dataset.wide = e.clientWidth; e.style.fontSize = ''; for (let i = 0, size = 1; i < 3 && e.scrollWidth > e.clientWidth + 1 && size > 0.55; i++) { size = Math.max(0.55, size * e.clientWidth / e.scrollWidth * 0.98); e.style.fontSize = `${size}em`; } };
export const fitMath = (root) => { fitter ??= new ResizeObserver((list) => list.forEach((x) => fit(x.target))); for (const e of root.querySelectorAll('.katex-display')) fitter.observe(e); return root; };
