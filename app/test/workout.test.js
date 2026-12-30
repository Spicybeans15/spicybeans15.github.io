import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import fs from 'node:fs';
import { TOPICS, compound, question, round, suits } from '../public/workout.js';
import { CAPITALS, DE, ES, FR, MINUS, PLUS, ROOTS, STATES } from '../public/facts.js';
import { PATHS, pathsWith } from '../public/paths.js';
import { loadCourses } from '../server/courses.js';
import { COLORS, clean } from '../public/looks.js';

const seeded = (s) => (a, b) => { s = (s * 1103515245 + 12345) % 2147483648; return a + Math.floor(s / 2147483648 * (b - a + 1)); };
test('every kind of practice question has four different answers and math that can be drawn', () => {
  for (const t of TOPICS) { const r = seeded(7); for (let i = 0; i < 300; i++) { const q = question(t, r), all = [q.b, ...q.w]; assert.equal(new Set(all).size, 4, q.f); for (const s of [q.f, q.why, ...all]) { assert.ok(t.id === 'formulas' || !s.includes('NaN'), s); assert.ok(!/undefined|Infinity|\+ -|- -|--/.test(s), `${t.id}: ${s}`); for (const x of s.matchAll(/\$([^$\s][^$]*)\$(?!\d)/g)) if (/[\\^=(]/.test(x[1])) katex.renderToString(x[1], { throwOnError: true }); } } }
});
// Checks answers another way: by putting them back into the question.
const value = (tex, x) => Function('x', `return ${tex.replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '(($1)/($2))').replace(/\\times|\\cdot/g, '*').replace(/\^\{?(\d+)\}?/g, '**$1').replace(/(\d)\s*(?=[x(])/g, '$1*').replace(/\)\s*\(/g, ')*(')}`)(x);
const inside = (s) => /\$(.*?)\$/.exec(s)[1], topic = (id) => TOPICS.find((t) => t.id === id);
test('the answers are right', () => {
  const r = seeded(99), close = (a, b, why) => assert.ok(Math.abs(a - b) < 1e-9, why);
  for (let i = 0; i < 300; i++) {
    for (const id of ['signed', 'order', 'fractions']) { const q = question(topic(id), r); close(value(inside(q.f)), value(inside(q.b)), q.f); for (const w of q.w) assert.ok(Math.abs(value(inside(w)) - value(inside(q.b))) > 1e-9, `${q.f} ${w}`); }
    { const q = question(topic('equations'), r), x = Number(inside(q.b).split('=')[1]), [a, b] = inside(q.f).split('='); close(value(a, x), value(b, x), q.f); }
    { const q = question(topic('factoring'), r); for (const x of [2, 5, -3]) close(value(inside(q.f), x), value(inside(q.b), x), q.f); for (const w of q.w) assert.ok([2, 5, -3].some((x) => Math.abs(value(inside(w), x) - value(inside(q.f), x)) > 1e-9), `${q.f} ${w}`); }
    { const q = question(topic('derivatives'), r), f = inside(q.f), slope = (value(f, 2.00001) - value(f, 1.99999)) / 2e-5; assert.ok(Math.abs(slope - value(inside(q.b), 2)) < 1e-3, q.f); }
  }
});
test('the newer answers are right, worked out another way', () => {
  const r = seeded(41), nums = (s) => (s.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number), part = (s) => value(inside(s)), near = (a, b, why) => assert.ok(Math.abs(a - b) < 1e-9, why);
  for (let i = 0; i < 300; i++) {
    { const q = question(topic('systems'), r), [x, y] = nums(q.b), eq = [...q.f.matchAll(/\$(.*?)\$/g)].map((e) => e[1]); for (const e of eq) { const [l, right] = e.split('='); near(Function('x', 'y', `return ${l.replace(/(\d)x/, '$1*x')}`)(x, y), Number(right), q.f); } for (const w of q.w) { const [p, s] = nums(w); assert.ok(eq.some((e) => Function('x', 'y', `return ${e.split('=')[0].replace(/(\d)x/, '$1*x')}`)(p, s) !== Number(e.split('=')[1])), `${q.f} ${w}`); } }
    { const q = question(topic('logs'), r), [b, v] = nums(q.f); near(b ** Number(q.b), v, q.f); }
    { const q = question(topic('sequences'), r), n = /term (\d+)/.exec(q.f), s = nums(inside(q.f)); const seq = [...s], add = s[1] - s[0], mul = s[1] / s[0], arith = s[3] - s[2] === add; while (seq.length < 20) seq.push(arith ? seq.at(-1) + add : seq.at(-1) * mul); assert.equal(Number(q.b), seq[n ? n[1] - 1 : 4], q.f); }
    { const q = question(topic('distance'), r), [a, b] = [...q.f.matchAll(/\((-?\d+), (-?\d+)\)/g)].map((e) => [Number(e[1]), Number(e[2])]); if (/far/.test(q.f)) near(Number(q.b), Math.hypot(a[0] - b[0], a[1] - b[1]), q.f); else { const [x, y] = nums(q.b); near(Math.hypot(a[0] - x, a[1] - y), Math.hypot(b[0] - x, b[1] - y), q.f); near((a[0] - x) * (b[1] - y), (a[1] - y) * (b[0] - x), q.f); } }
    { const q = question(topic('probability'), r), [red, blue] = nums(q.f), bag = [...Array(red).fill(1), ...Array(blue).fill(0)]; let hit = 0, all = 0; if (/both/.test(q.f)) bag.forEach((a, j) => bag.forEach((b, k) => { if (j !== k) { all++; hit += a && b; } })); else { all = bag.length; hit = red; } near(part(q.b), hit / all, q.f); for (const w of q.w) assert.ok(Math.abs(part(w) - hit / all) > 1e-9, `${q.f} ${w}`); }
    { const q = question(topic('counting'), r), order = /runners/.test(q.f), [x, y] = nums(q.f), [n, k] = order ? [x, y] : [y, x]; let c = 0; const go = (at, left, used) => { if (!left) { c++; return; } for (let j = order ? 0 : at; j < n; j++) if (!used.includes(j)) go(j + 1, left - 1, [...used, j]); }; go(0, k, []); assert.equal(Number(q.b), c, q.f); }
    { const q = question(topic('half-life'), r), [g, t, d] = nums(q.f); near(parseFloat(q.b), g * 0.5 ** (d / t), q.f); }
    { const q = question(topic('waves'), r), [a, b] = nums(q.f); near(parseFloat(q.b), /How fast/.test(q.f) ? a * b : a / b, q.f); }
    { const q = question(topic('energy'), r), [a, b] = nums(q.f); near(parseFloat(q.b), /lift/.test(q.f) ? a * b * 10 : a * b * b / 2, q.f); }
    { const q = question(topic('punnett'), r), [, a, b] = /Parents (\w\w) and (\w\w)/.exec(q.f), kids = [...a].flatMap((x) => [...b].map((y) => x + y)), brown = kids.filter((k) => /B/.test(k)).length * 25; assert.equal(parseFloat(q.b), /be brown/.test(q.f) ? brown : 100 - brown, q.f); }
  }
});
test('learning paths name real textbooks, once each', () => { const books = loadCourses(); for (const p of PATHS) { const ids = p.steps.map(([b]) => b); assert.equal(new Set(ids).size, ids.length); for (const b of ids) assert.ok(books.has(b), `${p.id}: ${b}`); } assert.ok(pathsWith('biology').some((p) => p.id === 'medicine')); });
test('a round mixes its topics and repeats nothing', () => { const set = round(TOPICS.slice(0, 4), 10, seeded(3)); assert.equal(set.length, 10); assert.equal(new Set(set.map((q) => q.f)).size, 10); assert.equal(new Set(set.map((q) => q.from)).size, 4); });
test('textbooks that suit practice problems name real topics', () => { for (const b of ['algebra', 'algebra-honors', 'physics', 'chemistry', 'calculus', 'geometry', 'statistics', 'test-prep']) { const s = suits(b); assert.ok(s.length > 0 && s.every(Boolean), b); } assert.equal(suits('philosophy').length, 0); for (const id of loadCourses().keys()) assert.ok(suits(id).every(Boolean), id); });
test('saved looks from elsewhere are cleaned, and the text stays readable in every set of colors', () => {
  assert.deepEqual(clean({ color: 'x"', size: 'huge', roomy: 1 }), { color: '', size: '', roomy: true }); assert.deepEqual(clean(null), { color: '', size: '', roomy: false });
  const css = fs.readFileSync(new URL('../public/desk.css', import.meta.url), 'utf8');
  const lum = (x) => { const v = (x.length === 4 ? [...x.slice(1)].map((c) => c + c) : x.slice(1).match(/../g)).map((c) => { const n = parseInt(c, 16) / 255; return n <= 0.03928 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((i, j) => j - i); return (x + 0.05) / (y + 0.05); };
  for (const [id] of COLORS.slice(1)) { const rule = new RegExp(`data-look=${id}\\] \\{([^}]*)\\}`).exec(css)[1], at = (k, i) => new RegExp(`--${k}: light-dark\\((#\\w+), (#\\w+)\\)`).exec(rule)[i + 1];
    for (const i of [0, 1]) for (const [a, b] of [['ink', 'ground'], ['ink', 'paper'], ['soft', 'ground'], ['soft', 'tint'], ['go', 'paper'], ['go', 'ground'], ['go-ink', 'go']]) assert.ok(ratio(at(a, i), at(b, i)) >= 4.5, `${id} ${i ? 'dark' : 'light'} ${a} on ${b}: ${ratio(at(a, i), at(b, i)).toFixed(2)}`); }
});
test('language, map and word drills are right', () => {
  const r = seeded(5), ask = (id, want) => { for (let i = 0; i < 4000; i++) { const q = question(topic(id), r); if (q.f.startsWith(want)) return q.b; } throw new Error(want); };
  for (const [id, f, b] of [['es-present', 'hablar (to speak): nosotros', 'hablamos'], ['es-present', 'vivir (to live): nosotros', 'vivimos'], ['es-present', 'comer (to eat): tú', 'comes'], ['es-present', 'ir (to go): yo', 'voy'], ['es-past', 'Ayer (yesterday), yo ___. (comer', 'comí'], ['es-past', 'Ayer (yesterday), ella ___. (hablar', 'habló'], ['es-past', 'Ayer (yesterday), ellos ___. (escribir', 'escribieron'], ['fr-present', 'parler (to speak): nous', 'parlons'], ['fr-present', 'aimer (to like or love): j’', 'aime'], ['fr-present', 'être (to be): ils', 'sont'], ['de-present', 'spielen (to play): du', 'spielst'], ['de-present', 'sein (to be): ihr', 'seid'], ['elements', 'What is the symbol for sodium?', 'Na'], ['elements', 'Which element has the symbol Pb?', 'Lead'], ['formulas', 'What is the formula of calcium chloride?', 'CaCl₂'], ['formulas', 'What is the formula of aluminum oxide?', 'Al₂O₃'], ['formulas', 'What is the formula of ammonium sulfate?', '(NH₄)₂SO₄'], ['formulas', 'What is the formula of magnesium hydroxide?', 'Mg(OH)₂']]) assert.equal(ask(id, f), b);
  for (const [a, n] of [[ES.odd, 7], [FR.odd, 8], [DE.odd, 8]]) for (const v of a) assert.equal(v.length, n, v[0]);
  assert.equal(new Set(STATES.map((s) => s[0])).size, 50); for (const l of [STATES, CAPITALS]) { const caps = l.map((x) => x[1]); assert.equal(new Set(caps).size, l.length); for (const x of l) { assert.ok(x.length < 4 && x[0] && x[1]); if (x[2]) assert.ok(x[2] !== x[1]); } }
  for (const x of ROOTS) { assert.equal(x.length, 3); const stem = x[0].replace('-', ''); for (const w of x[2].split(', ')) assert.ok(w.includes(stem), `${w} has no ${stem}`); }
  for (const a of PLUS) for (const b of MINUS) { const q = { f: `What is the formula of ${a[0]} ${b[0]}?` }, right = ask('formulas', q.f), hit = []; for (let x = 1; x < 4; x++) for (let y = 1; y < 4; y++) if (compound(a, b, x, y) === right) hit.push([x, y]); assert.equal(hit.length, 1, right); const [x, y] = hit[0]; assert.equal(x * a[2], y * b[2], right); assert.ok(x === 1 || y === 1 || (x !== y && x % y && y % x), right); }
});
test('the newer drills are right when worked out another way', () => {
  const r = seeded(11), n = (s) => Number(s.replace(/[^\d.]/g, ''));
  for (let i = 0; i < 400; i++) {
    let q = question(topic('binary'), r), x = q.f.match(/binary (\d+)|write (\d+)/); assert.equal(x[1] ? parseInt(x[1], 2) : Number(x[2]), x[1] ? Number(q.b) : parseInt(q.b, 2));
    q = question(topic('break-even'), r); const [f, c, p] = q.f.match(/\d+/g).map(Number), k = Number(q.b); assert.ok(k * (p - c) >= f && (k - 1) * (p - c) < f, q.f);
    q = question(topic('interest'), r); const [s, rate, y] = q.f.match(/\d+/g).map(Number); let m = s; for (let j = 0; j < y; j++) m += m * rate / 100; assert.ok(Math.abs(m - n(q.b)) < 0.006, q.f);
    q = question(topic('photons'), r); const [e, h] = q.f.match(/\d+\.\d/g).map(Number); if (e > h + 1e-9) assert.ok(Math.abs(e - h - n(q.b)) < 1e-6, q.f); else assert.match(q.b, /No electron/);
    q = question(topic('ph'), r); const [a, b] = [...q.f.matchAll(/pH (\d+)/g)].map((v) => Number(v[1])); assert.ok(Math.abs(10 ** -a / 10 ** -b / n(q.b) - 1) < 1e-9, q.f);
    q = question(topic('if-then'), r); assert.equal(new Set([q.b, ...q.w]).size, 4);
  }
  const ask = (id, want) => { for (let i = 0; i < 6000; i++) { const q = question(topic(id), r); if (q.f.startsWith(want)) return q.b; } throw new Error(want); };
  for (const [f, b] of [['parlare (to speak): noi', 'parliamo'], ['leggere (to read): loro', 'leggono'], ['dormire (to sleep): lei', 'dorme'], ['capire (to understand): io', 'capisco'], ['finire (to finish): voi', 'finite'], ['andare (to go): loro', 'vanno'], ['fare (to do or make): noi', 'facciamo'], ['aprire (to open): voi', 'aprite']]) assert.equal(ask('it-present', f), b);
  for (const [f, b] of [['If it is raining, then the street is wet. You learn that it is raining', 'The street is wet.'], ['If it is raining, then the street is wet. You learn that the street is wet', 'Nothing follows for certain'], ['If it is raining, then the street is wet. You learn that the street is not wet', 'It is not raining.'], ['If it is raining, then the street is wet. You learn that it is not raining', 'Nothing follows for certain']]) assert.equal(ask('if-then', f), b);
});
