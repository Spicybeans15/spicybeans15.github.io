import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import { COUNTRIES, ELEMENTS, FRENCH, PEOPLE, ROOTS, SHEETS, SOLVERS, STATES, TIMELINES, UNITS, VERBS, cite, conjugate, conjugateFrench, convert, formula } from '../public/deskdata.js';

test('every element has its own place in the table', () => {
  assert.equal(ELEMENTS.length, 118);
  assert.equal(new Set(ELEMENTS.map((e) => `${e.r}/${e.c}`)).size, 118);
  const at = (s) => { const e = ELEMENTS.find((x) => x.sym === s); return [e.r, e.c]; };
  for (const [s, r, c] of [['H', 1, 1], ['He', 1, 18], ['B', 2, 13], ['Al', 3, 13], ['Sc', 4, 3], ['Fe', 4, 8], ['I', 5, 17], ['Cs', 6, 1], ['La', 9, 3], ['Lu', 9, 17], ['Hf', 6, 4], ['Au', 6, 11], ['U', 10, 6], ['Rf', 7, 4], ['Og', 7, 18]]) assert.deepEqual(at(s), [r, c], s);
});
test('every formula on the sheets can be drawn', () => {
  for (const s of SHEETS) for (const [title, rows] of s.parts) for (const row of rows) { assert.ok(row[0] && row[1], `${s.id}/${title}`); if (!s.code) for (const m of row[1].matchAll(/\$([^$]+)\$/g)) katex.renderToString(m[1], { throwOnError: true }); }
});
test('timelines run forward', () => { for (const t of TIMELINES) t.rows.reduce((a, [y]) => { assert.ok(y >= a, `${t.id} ${y}`); return y; }, -Infinity); });
test('verbs have a form for each person', () => {
  for (const v of Object.keys(VERBS)) { const c = conjugate(v); assert.equal(c.now.length, PEOPLE.length, v); assert.equal(c.then.length, PEOPLE.length, v); }
  assert.deepEqual(conjugate('comer').now, ['como', 'comes', 'come', 'comemos', 'coméis', 'comen']);
  assert.deepEqual(conjugate('vivir').then, ['viví', 'viviste', 'vivió', 'vivimos', 'vivisteis', 'vivieron']);
});
test('units convert both ways', () => {
  assert.equal(convert('Temperature', 100, 'Celsius', 'Fahrenheit'), 212);
  assert.equal(convert('Temperature', 0, 'Kelvin', 'Celsius'), -273.15);
  assert.ok(Math.abs(convert('Length', 1, 'miles', 'feet') - 5280) < 1e-9);
  assert.ok(Math.abs(convert('Volume', 1, 'US gallons', 'US cups') - 16) < 1e-9);
  assert.ok(UNITS.Time.years);
});
test('formulas follow the usual order', () => {
  const at = (f, x) => formula(f)(x), near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
  near(at('y = 2x^2 - 3x + 1', 3), 10); near(at('-x^2', 3), -9); near(at('2^-1', 0), 0.5); near(at('2^3^2', 0), 512); near(at('sin(x)/2', Math.PI / 2), 0.5);
  near(at('1/2x', 4), 2); near(at('3sin(2x)', Math.PI / 4), 3); near(at('|x-5|', 2), 3); near(at('xsin(x)', Math.PI / 2), Math.PI / 2); near(at('2πx', 1), 2 * Math.PI); near(at('√(x)+x²', 4), 18); near(at('(x+1)(x-1)', 3), 8); near(at('e^x', 1), Math.E);
  for (const bad of ['', '2+', '(x', 'x)', 'foo(x)', '2 $ 3']) assert.throws(() => formula(bad), Error, bad);
});
test('sources are written the MLA and APA way', () => {
  const web = cite('website', { authors: 'Maria Lopez', title: 'Why Volcanoes Erupt', place: 'Earth Notes', date: '2024-03-05', url: 'https://example.org/volcano' });
  assert.equal(web.mla, 'Lopez, Maria. “Why Volcanoes Erupt.” _Earth Notes_, 5 Mar. 2024, example.org/volcano.');
  assert.equal(web.apa, 'Lopez, M. (2024, March 5). _Why Volcanoes Erupt._ Earth Notes. https://example.org/volcano');
  const book = cite('book', { authors: 'Ann Lee and Raj Patel', title: 'Rivers', place: 'North Press', date: '2019' });
  assert.equal(book.mla, 'Lee, Ann, and Raj Patel. _Rivers._ North Press, 2019.');
  assert.equal(book.apa, 'Lee, A., & Patel, R. (2019). _Rivers_. North Press.');
  const paper = cite('article', { authors: '', title: 'Sleep and Memory', place: 'Mind Journal', volume: '12', issue: '3', pages: '40-52', date: '2020' });
  assert.equal(paper.mla, '“Sleep and Memory.” _Mind Journal_, vol. 12, no. 3, 2020, pp. 40-52.');
  assert.equal(paper.apa, 'Sleep and Memory. (2020). _Mind Journal, 12_(3), 40-52.');
});
test('French verbs, lists and solvers hold together', () => {
  for (const v of Object.keys(FRENCH)) { const c = conjugateFrench(v); assert.equal(c.now.length, 6, v); assert.equal(c.then.length, 6, v); }
  assert.deepEqual(conjugateFrench('parler').now, ['parle', 'parles', 'parle', 'parlons', 'parlez', 'parlent']); assert.equal(conjugateFrench('aller').then[5], 'sont allés'); assert.equal(conjugateFrench('faire').then[0], 'ai fait');
  assert.equal(STATES.length, 50); assert.equal(COUNTRIES.length, 56);
  for (const l of [STATES, COUNTRIES, ROOTS]) { assert.ok(l.every((p) => p.length === 2 && p[0] && p[1])); assert.equal(new Set(l.map((p) => p[0])).size, l.length); assert.equal(new Set(l.map((p) => p[1])).size, l.length); }
  const s = (id, v) => SOLVERS.find((x) => x.id === id).solve(v);
  assert.equal(s('quadratic', { a: 1, b: -5, c: 6 })[0], 'Two answers: x = 2 and x = 3'); assert.equal(s('quadratic', { a: -1, b: 0, c: 4 })[0], 'Two answers: x = −2 and x = 2'); assert.match(s('quadratic', { a: 1, b: 2, c: 5 })[0], /−1 ± 2i/);
  assert.equal(s('line', { x1: 1, y1: 2, x2: 4, y2: 8 })[1], 'Equation: y = 2x'); assert.equal(s('line', { x1: 0, y1: 3, x2: 1, y2: 2 })[1], 'Equation: y = −x + 3'); assert.match(s('line', { x1: 1, y1: 2, x2: 1, y2: 8 })[0], /vertical/);
  assert.equal(s('right', { a: 3, b: 4 })[0], 'Longest side: 5'); assert.equal(s('percent', { from: 100, to: 80 })[0], '20% less');
  assert.deepEqual(s('data', { list: [2, 4, 4, 4, 5, 5, 7, 9] }).slice(1, 4), ['Mean: 5', 'Median: 4.5', 'Mode: 4']); assert.match(s('data', { list: [2, 4, 4, 4, 5, 5, 7, 9] })[5], /2 for a whole group/);
  assert.equal(s('final', { now: 84, want: 90, weight: 20 })[0], 'You would need 114%, so it takes extra credit.'); assert.equal(s('final', { now: 80, want: 82, weight: 25 })[0], 'You need 88% on the final.');
  assert.equal(s('interest', { start: 100, add: 0, rate: 12, years: 1 })[0], 'You would have 112.68');
});
