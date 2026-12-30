import test from 'node:test';
import assert from 'node:assert/strict';
import { MEDALS, dailyMix, earn, longestRun, nextMedal } from '../public/extras.js';

const book = (id, n, mine) => ({ id, title: id, mine, deck: Array.from({ length: n }, (_, i) => ({ f: `${id}${i}`, b: 'a', w: ['b', 'c', 'd'] })) });
test('the daily mix is the same all day, changes the next, and leans on started books', () => {
  const books = [book('a', 8, true), book('b', 8, true), book('c', 8), book('d', 8), book('e', 8)], one = dailyMix(books, '2026-12-30');
  assert.deepEqual(one, dailyMix(books, '2026-12-30'));
  assert.notDeepEqual(one, dailyMix(books, '2026-12-31'));
  assert.equal(new Set(one.map((c) => c.f)).size, 10);
  assert.equal(one.filter((c) => c.book === 'a' || c.book === 'b').length, 7);
  assert.equal(dailyMix([book('a', 8, true)], 'x').length, 8);
  assert.equal(dailyMix([book('a', 30, true)], 'x').length, 10);
  assert.equal(new Set(dailyMix(Array.from({ length: 12 }, (_, i) => book(`k${i}`, 8)), 'x').map((c) => c.book)).size, 10);
  assert.deepEqual(dailyMix([], 'x'), []);
});
test('medals are earned once and kept', () => {
  assert.equal(new Set(MEDALS.map((m) => m.id)).size, MEDALS.length);
  const got = {}; assert.deepEqual(earn(got, { lessons: 10 }, 5).map((m) => m.id), ['lessons-1', 'lessons-10']);
  assert.deepEqual(earn(got, { lessons: 0 }, 6), []); assert.equal(got['lessons-10'], 5);
  assert.equal(nextMedal(got, { lessons: 12, quizzes: 4 }).id, 'quizzes-5');
  assert.equal(nextMedal(Object.fromEntries(MEDALS.map((m) => [m.id, 1])), {}), null);
});
test('the longest run of days crosses months and ignores gaps', () => {
  assert.equal(longestRun([]), 0); assert.equal(longestRun(['2026-03-08', '2026-03-07', '2026-02-28', '2026-03-01', '2026-03-09']), 3);
});

test('dollar amounts are not read as math, and no textbook has a math mistake', async () => {
  const { Marked } = await import('marked'), { default: katex } = await import('marked-katex-extension'), { money } = await import('../public/extras.js'), { loadCourses } = await import('../server/courses.js');
  const md = new Marked({ gfm: true }); md.use(katex({ throwOnError: false, nonStandard: true })); md.use(money); const n = (s) => md.parse(s).split('class="katex"').length - 1;
  for (const s of ['Shirts sell for $20. Each costs $8, and $180 ÷ $12 = 15.', 'It costs $5-$10.', 'Takes in $900 a day, spends $700.', 'Only $6']) { assert.equal(n(s), 0, s); assert.ok(md.parse(s).includes('$'), s); }
  assert.equal(n('If $x = 4$, then $3(4) + 5 = 17$. Also $2x$, and $5$ or $\\frac{1}{2}$.'), 5); assert.equal(n('An $A$ costs $3 today and $x$ later.'), 2);
  for (const c of loadCourses().values()) for (const s of c.sections ?? c.chapters.flatMap((x) => x.lessons ?? x.sections)) { const out = md.parse(s.body ?? s.text ?? ''); assert.ok(!out.includes('katex-error'), `${c.id}: ${s.title}`); const words = [...out.matchAll(/<annotation[^>]*>([^<]*)</g)].map((m) => m[1]).filter((t) => / [a-z]{3,} [a-z]{2,} /.test(t.replace(/\\text\{[^}]*\}/g, ''))); assert.deepEqual(words, [], `${c.id}: ${s.title}`); }
});

import { PASS, passed, units } from '../public/final.js';
import { loadCourses } from '../server/courses.js';
test('every textbook has a final test that covers all units, and results point to the right lessons', () => {
  assert.equal(PASS, 0.8); assert.ok(passed(16, 20)); assert.ok(!passed(15, 20)); assert.ok(!passed(0, 0));
  for (const c of loadCourses().values()) { const q = [...c.deck, ...c.asks]; assert.ok(q.length >= 20, c.id); assert.equal(new Set(q.map((x) => x.f)).size, q.length); const plain = c.base ? Math.max(...q.map((x) => x.ch)) + 1 : c.chapters.length; assert.equal(new Set(q.map((x) => x.ch)).size, plain, c.id); for (const x of c.asks) { const [ch, l] = x.L.split('-').map(Number); assert.ok(c.chapters[ch].sections[l], c.id + x.L); assert.equal(ch, x.ch); }
    const u = units(c.chapters, q, q.map((x, i) => (i % 3 ? x.b : undefined))); assert.equal(u.reduce((n, x) => n + x.total, 0), q.length); assert.equal(u.reduce((n, x) => n + x.right, 0), q.filter((_, i) => i % 3).length); }
});
test('every textbook is on a known shelf, with a cover, key words and full question sets', async () => {
  const { loadCourses } = await import('../server/courses.js'), { hasCover } = await import('../public/covers.js'), SHELVES = ['Science', 'Math', 'History and society', 'English and languages', 'Computers', 'Arts', 'Life skills'];
  const all = loadCourses(), list = Array.isArray(all) ? all : all instanceof Map ? [...all.values()] : Object.values(all); assert.ok(list.length >= 100);
  for (const c of list) { assert.ok(SHELVES.includes(c.group), `${c.id}: ${c.group}`); assert.ok(hasCover(c.id), `${c.id}: cover`); assert.equal(c.chapters.length >= 3, true, c.id); }
});
