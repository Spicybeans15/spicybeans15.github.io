import assert from 'node:assert/strict';
import { test } from 'node:test';
import { half, schedule, usual, weakest, wordQuestions } from '../public/prep.js';
import { loadCourses } from '../server/courses.js';
const books = [...loadCourses().values()];
test('every textbook can make a midterm and a final with questions from each unit', () => {
  for (const c of books) {
    const chapters = c.chapters.map((x) => ({ title: x.title, lessons: x.sections.map((s) => ({ title: s.title, text: s.text })) })), extra = wordQuestions(c.words, chapters), all = [...c.deck, ...c.asks, ...extra], book = { chapters, midterm: c.midterm };
    for (const u of usual('finals', book)) assert.ok(all.filter((q) => q.ch === u).length >= 3, `${c.id} unit ${u + 1}`);
    const mid = usual('midterm', book).flatMap((u) => all.filter((q) => q.ch === u)); assert.ok(mid.length >= 10, c.id); assert.ok(half(book) < c.chapters.length, c.id);
    assert.equal(new Set(all.map((q) => q.f)).size, all.length, c.id);
    for (const q of extra) { assert.equal(new Set([q.b, ...q.w]).size, 4, q.f); const [ch, l] = q.L.split('-').map(Number); assert.equal(ch, q.ch); assert.ok(chapters[ch].lessons[l]); }
    // Every lesson has its own question, honors lessons included.
    c.chapters.forEach((x, i) => x.sections.forEach((s, j) => assert.ok(c.asks.some((q) => q.L === `${i}-${j}`), `${c.id} ${i}-${j}`)));
  }
  assert.equal(half(books.find((b) => b.id === 'biology-honors')), 4); assert.equal(half(books.find((b) => b.id === 'human-geography')), 4);
});
test('the study plan puts weak units first and the practice exam last', () => {
  assert.deepEqual(weakest([0, 1, 2], { 0: [2, 2], 2: [0, 2] }), [2, 1, 0]);
  assert.deepEqual(schedule([0, 1], 1), [[0, [0, 1, 'exam']]]);
  assert.deepEqual(schedule([0, 1], 0), []); assert.deepEqual(schedule([0, 1], -3), []);
  for (let days = 2; days < 60; days++) for (const n of [1, 2, 4, 7]) {
    const us = [...Array(n).keys()], p = schedule(us, days), flat = p.flatMap((x) => x[1]);
    assert.deepEqual(flat, [...us, 'exam']); assert.ok(p.every(([d]) => d >= 0 && d < days)); assert.equal(p.at(-1)[0], days - 1);
  }
});
