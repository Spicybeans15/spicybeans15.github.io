import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { CURVES, LABS, ZOO, askZoo, ledAt, sqlOf, circuit, contagion, crowd, electron, exact, exposure, gammaOf, logic, flight, generation, labsFor, market, orbitKind, orbitStep, pH, prey, springAt, springKind, swing, warmth } from '../public/labs.js';
import { loadCourses } from '../server/courses.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);
test('a launched ball follows the numbers shown, checked by small steps', () => {
  for (const [v, a, g] of [[20, 45, 9.8], [12, 70, 1.6], [30, 15, 24.8]]) { let x = 0, y = 0, top = 0, t = 0; const q = a * Math.PI / 180, dt = 1e-5, vx = v * Math.cos(q); let vy = v * Math.sin(q); do { x += vx * dt; y += vy * dt - g * dt * dt / 2; vy -= g * dt; t += dt; top = Math.max(top, y); } while (y > 0); const f = flight(v, a, g); near(f.range, x, 0.01); near(f.top, top, 0.01); near(f.time, t, 0.001); }
  near(flight(20, 30, 9.8).range, flight(20, 60, 9.8).range); assert.ok(flight(20, 45, 9.8).range > flight(20, 40, 9.8).range);
});
test('the pendulum time matches a simulated swing', () => {
  for (const [L, g, s] of [[1, 9.8, 10], [2, 1.6, 80], [4, 24.8, 50]]) { let q = s * Math.PI / 180, w = 0, t = 0; const dt = 1e-5; while (q > 0) { w -= g / L * Math.sin(q) * dt; q += w * dt; t += dt; } near(swing(L, g, s), t * 4, 0.002); }
  near(swing(4, 9.8, 20) / swing(1, 9.8, 20), 2);
});
test('orbits end the way the lab says they will', () => {
  for (let s = 50; s <= 150; s += 5) { const o = { x: 0, y: 1, vx: s / 100, vy: 0 }; let low = 1, far = 1; for (let i = 0; i < 400000 && low > 0.45 && far < 60; i++) { orbitStep(o, 0.0005); const r = Math.hypot(o.x, o.y); low = Math.min(low, r); far = Math.max(far, r); } const kind = orbitKind(s / 100); assert.equal(kind, low <= 0.45 ? 'crash' : far >= 60 ? 'escape' : far - low < 0.05 ? 'circle' : 'ellipse', `${s}%: ${low} to ${far}`); }
});
test('beetles that match their home take over, and the group keeps its size', () => {
  let n = 7; const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647, run = (place, start) => { let pop = Array.from({ length: 40 }, start); for (let i = 0; i < 15; i++) { pop = generation(pop, place, rnd).pop; assert.equal(pop.length, 40); } return pop.filter(Boolean).length; };
  for (let i = 0; i < 20; i++) { assert.ok(run('leaf', (_, k) => k % 4 === 0) > 30); assert.ok(run('bark', (_, k) => k % 4 !== 0) < 10); }
});
test('the market clears, and a low price limit leaves a shortage', () => {
  for (let d = -4; d <= 4; d++) for (let s = -4; s <= 4; s++) { const m = market(d, s); near(10 + d - m.q, m.p); near(2 - s + m.q, m.p); assert.ok(m.q >= 0 && m.p > 0); const c = market(d, s, 4); if (m.p > 4) { assert.equal(c.p, 4); assert.ok(c.want > c.make); } else assert.deepEqual(c, m); }
});
test('exact values of sine', () => { assert.equal(exact(Math.sin(Math.PI / 6)), '1/2'); assert.equal(exact(Math.cos(3 * Math.PI / 4)), '−√2/2'); assert.equal(exact(Math.sin(Math.PI)), '0'); assert.equal(exact(-1), '−1'); });
test('every experiment can be read and belongs to real textbooks', () => { const books = loadCourses(); for (const l of LABS) { for (const b of l.books) assert.ok(books.has(b), `${l.id}: ${b}`); const S = l.state(); for (const [k, v] of l.read(S)) assert.ok(k && v && !/NaN|undefined/.test(v), l.id); for (const k of l.controls) assert.ok(k.key in S, `${l.id} ${k.key}`); assert.equal(l.tries.length, 3); } assert.ok(labsFor('physics-honors').length > 2); });
test('a circuit follows Ohm’s and Joule’s laws', () => {
  for (const v of [1, 6, 12]) for (let a = 2; a <= 12; a++) for (let b = 2; b <= 12; b++) for (const kind of ['row', 'side']) { const c = circuit(v, a, b, kind); near(c.pa + c.pb, v * c.amps); assert.ok(kind === 'row' ? c.total > Math.max(a, b) : c.total < Math.min(a, b)); if (a > b) assert.ok(kind === 'row' ? c.pa > c.pb : c.pa < c.pb); }
});
test('vaccination stops an outbreak, and nobody goes missing', () => {
  let n = 11; const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647, run = (shots, reach) => { let ill = 0; for (let k = 0; k < 12; k++) { const p = crowd(shots, rnd); for (let i = 0; i < 6000 && p.some((q) => q.is === 'sick'); i++) contagion(p, 0.025, reach, rnd); assert.equal(p.length, 100); assert.ok(!p.some((q) => q.is === 'sick')); ill += p.filter((q) => q.is === 'over').length / 12; } return ill; };
  const none = run(0, 0.05), half = run(50, 0.05), most = run(90, 0.05), apart = run(0, 0.03); assert.ok(none > 60 && half < none * 0.6 && most < 8 && apart < none, [none, half, most, apart].join());
});
test('wolves and rabbits settle where the equations say', () => {
  for (const room of [100, 200, 400]) { const o = { r: 60, w: 15 }; for (let i = 0; i < 400000; i++) prey(o, room, 0.005); near(o.r, 50, 0.5); near(o.w, 50 * (1 - 50 / room), 0.5); } const o = { r: 60, w: 0 }; for (let i = 0; i < 20000; i++) prey(o, 200, 0.005); near(o.r, 200, 0.01);
});
test('the slopes shown are the true derivatives', () => { for (const [f, d] of Object.values(CURVES)) for (let x = -2; x <= 2; x += 0.25) near((f(x + 1e-5) - f(x - 1e-5)) / 2e-5, d(x), 1e-6); });

test('camera settings trade stops one for one', () => {
  near(exposure(14, 8, 256, 100), 0); near(exposure(14, 4, 256, 100), 2); near(exposure(14, 8, 1024, 400), 0); near(exposure(6, 2, 16, 100), 0);
  const lab = LABS.find((l) => l.id === 'camera'); for (const place of ['sun', 'shade', 'room']) { let ok = 0; for (const f of [2, 4, 8, 16]) for (const s of [1000, 250, 60, 15]) for (const iso of [100, 400, 1600, 6400]) if (lab.off({ place, f, s, iso }) === 0) ok++; assert.ok(ok >= 3, place); }
  assert.equal(lab.off({ place: 'room', f: 2, s: 1000, iso: 6400 }), 0);
});
test('the spring formula obeys Newton’s law and names its damping', () => {
  for (const [m, k, c] of [[1, 16, 0], [1, 16, 1], [1, 16, 8], [2, 8, 12], [9, 4, 40]]) { near(springAt(m, k, c, 0), 1); for (const t of [0.5, 1, 3]) { const e = 1e-4, x = (u) => springAt(m, k, c, u), v = (x(t + e) - x(t - e)) / (2 * e), a = (x(t + e) - 2 * x(t) + x(t - e)) / (e * e); near(m * a + c * v + k * x(t), 0, 1e-4); } }
  assert.deepEqual([[1, 16, 0], [1, 16, 7], [1, 16, 8], [1, 16, 9]].map((s) => springKind(...s)), ['none', 'under', 'critical', 'over']);
});
test('the climate model gives the known temperatures', () => { near(warmth(100, 30, 280), 14, 0.01); near(warmth(100, 30, 560) - warmth(100, 30, 280), 3); near(warmth(100, 30, 0), -18.5, 0.6); assert.ok(warmth(101, 30, 280) > 14 && warmth(100, 32, 280) < 14); });
test('titration matches the textbook formulas', () => { near(pH('strong', 0), 1, 1e-3); near(pH('strong', 25), 7, 1e-3); near(pH('strong', 50), 12.523, 0.002); near(pH('weak', 0), 2.88, 0.01); near(pH('weak', 12.5), 4.745, 0.005); near(pH('weak', 25), 8.72, 0.01); });
test('light frees electrons only with enough energy, whatever the brightness', () => { near(electron(400, 'sodium'), 0.7396, 1e-3); assert.ok(electron(700, 'potassium') < 0); near(electron(1239.84 / 4.3, 'zinc'), 0, 1e-9);
  const lab = LABS.find((l) => l.id === 'photo'), run = (nm, beam) => { const S = { ...lab.state(), nm, beam }; for (let i = 0; i < 30; i++) lab.tick(S, 0.03); return S.out.length; }; assert.equal(run(700, 10), 0); assert.ok(run(300, 10) > run(300, 2) && run(300, 2) > 0); });
test('a moving clock slows by the known factor', () => { near(gammaOf(0), 1); near(gammaOf(0.6), 1.25, 1e-9); near(gammaOf(Math.sqrt(3) / 2), 2, 1e-9); });
test('decay follows the half-life', () => { const lab = LABS.find((l) => l.id === 'decay'); let sum = 0; for (let k = 0; k < 20; k++) { const S = { ...lab.state(), many: 800 }; while (S.t < 4 - 1e-9) lab.tick(S, 0.02); sum += S.log.at(-1)[1]; } near(sum / 20, 0.5, 0.02); });
test('gates match their truth tables, and the adder counts', () => { const row = (k) => [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => logic(k, a, b)).join(''); assert.deepEqual(['and', 'or', 'xor', 'nand', 'nor'].map(row), ['0001', '0111', '0110', '1110', '1000']);
  const lab = LABS.find((l) => l.id === 'gates'); assert.deepEqual([[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => lab.read({ gate: 'add', a, b })[1][1]), ['00', '01', '01', '10']); });
test('the table lab gives what a real database gives', () => {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE animals (name TEXT, kind TEXT, kg INTEGER)'); for (const r of ZOO) db.prepare('INSERT INTO animals VALUES (?, ?, ?)').run(...r);
  for (const kind of ['', 'bird', 'fish', 'mammal']) for (let kg = 0; kg <= 50; kg += 5) for (const sort of ['', 'name', 'kg', 'kg DESC']) for (const group of [0, 1]) { const S = { kind, kg, sort, group }; assert.deepEqual(askZoo(S), db.prepare(sqlOf(S)).all().map((r) => Object.values(r)), sqlOf(S)); }
});
test('the LED gets the current that Ohm\'s law gives', () => { near(ledAt(5, 2, 200), 15, 1e-9); near(ledAt(9, 2, 470), 14.8936, 1e-3); assert.equal(ledAt(3, 3, 47), 0); });
