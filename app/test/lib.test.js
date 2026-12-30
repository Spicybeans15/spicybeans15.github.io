import { loadCourses, passagesOf } from '../server/courses.js';
import { streak, planToday, dayKey } from '../server/study.js';
import { sameAnswer, cleanGuide } from '../server/lib.js';
import { PICTURES, HOW_TO_DRAW } from '../public/pictures.js';
import { strokes, wrapping } from '../public/ink.js';
import { STAMPS } from '../public/stamps.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { wavSamples, dropSilence } from '../server/speech.js';
import { speakable, toWav } from '../server/voice.js';
import { arrange, route, scatter } from '../public/layout.js';
import { quickStart, cleanDraw, splitPassages, extractJson, cleanQuestions, cleanCards, cleanOutline, schedule, youtubeId } from '../server/lib.js';

test('passages keep every word and stay a readable size', () => {
  const text = Array.from({ length: 60 }, (_, i) => `Sentence ${i} is here to be kept.`).join(' ') + '\n\nShort one.\n\n' + 'x'.repeat(3000);
  const p = splitPassages(text);
  assert.ok(p.every((x) => x.length <= 1100));
  assert.equal(p.join('').replace(/\s/g, ''), text.replace(/\s/g, ''));
  assert.deepEqual(splitPassages('  \n\n '), []);
});
test('JSON is found inside fences, prose and thinking', () => {
  assert.deepEqual(extractJson('<think>{"a":0}</think>Sure!\n```json\n{"a":"br}ace \\" ok"}\n```'), { a: 'br}ace " ok' });
  assert.deepEqual(extractJson('note {not json} then [1,2]'), [1, 2]);
  assert.throws(() => extractJson('{"a":'));
});
test('questions: answer index follows the shuffle, bad ones are dropped', () => {
  const raw = { questions: [
    { question: 'Q', correct: 'yes', wrong: ['a', 'b', 'Yes', 'c'], passage: 9 },
    { question: 'Q2', correct: 'x', wrong: ['only one'] }, { question: '', correct: 'x', wrong: ['a', 'b'] }, null] };
  for (let i = 0; i < 20; i++) {
    const out = cleanQuestions(raw, new Set([1]));
    assert.equal(out.length, 1);
    assert.equal(out[0].options[out[0].answer], 'yes');
    assert.equal(out[0].options.length, 4);
    assert.equal(out[0].passage, null);
  }
});
test('cards: duplicates and blanks are dropped', () => {
  assert.deepEqual(cleanCards({ cards: [{ front: 'A', back: '1', passage: 2 }, { front: 'a', back: '2' }, { front: 'Old', back: '3' }, { front: 'B' }] }, new Set([2]), ['old']),
    [{ front: 'A', back: '1', passage: 2 }]);
});
test('an outline needs sections', () => {
  assert.throws(() => cleanOutline({ sections: [{}] }));
  assert.equal(cleanOutline({ title: 'T', sections: [{ title: 'S' }] }).sections[0].objective, '');
});
test('card scheduling', () => {
  const now = 1e12, day = 86400000;
  const a = schedule({}, 'good', now); assert.equal(a.due, now + day);
  const b = schedule(a, 'good', now); assert.equal(b.interval, 3);
  const c = schedule(b, 'good', now); assert.ok(c.interval > b.interval);
  assert.ok(schedule(b, 'hard', now).interval <= c.interval && schedule(b, 'easy', now).interval > c.interval);
  const d = schedule(c, 'again', now); assert.equal(d.reps, 0); assert.equal(d.due, now + 600000);
  assert.throws(() => schedule({}, 'nope'));
});
test('youtube links', () => {
  for (const u of ['https://youtu.be/abcdefghijk?t=3', 'https://www.youtube.com/watch?v=abcdefghijk&list=x', 'https://m.youtube.com/shorts/abcdefghijk']) assert.equal(youtubeId(u), 'abcdefghijk');
  for (const u of ['https://evil.com/watch?v=abcdefghijk', 'https://youtube.com.evil.com/watch?v=abcdefghijk', 'nope', 'https://youtu.be/"><script>']) assert.equal(youtubeId(u), null);
});
test('recording parts: format is checked and silence is spotted', () => {
  const wav = Buffer.alloc(44 + 32000); wav.write('RIFF', 0); wav.write('data', 36);
  wav.writeUInt16LE(1, 22); wav.writeUInt32LE(16000, 24); wav.writeUInt16LE(16, 34);
  assert.equal(wavSamples(wav).length, 16000);
  assert.equal(dropSilence(wavSamples(wav)).length, 0);
  for (let i = 8000; i < 12000; i++) wav.writeInt16LE(i % 2 ? 3000 : -3000, 44 + i * 2);
  assert.equal(dropSilence(wavSamples(wav)).length, 16000);
  const loud = new Float32Array(16000).fill(0.2), quiet = new Float32Array(16000 * 60);
  assert.equal(dropSilence(new Float32Array([...loud, ...quiet, ...loud])).length, 32000 + 8000);
  assert.throws(() => wavSamples(Buffer.alloc(100)));
});
test('voice: long turns are split without losing words', () => {
  const text = 'Short one. ' + 'word '.repeat(120) + 'end! Done?';
  const parts = speakable(text);
  assert.ok(parts.every((p) => p.length <= 240));
  assert.equal(parts.join(' ').replace(/\s+/g, ' '), text.replace(/\s+/g, ' '));
  assert.equal(toWav([new Float32Array(10)]).length, 64);
});
test('whiteboard drawings are limited to safe, sensible shapes', () => {
  assert.equal(cleanDraw({ op: 'script', text: 'x' }), null);
  assert.equal(cleanDraw({ op: 'flow', items: ['one'] }), null);
  assert.deepEqual(cleanDraw({ op: 'math', tex: '$F=ma$' }), { op: 'math', tex: 'F=ma' });
  assert.deepEqual(cleanDraw({ op: 'plot', points: [[2, 4], ['x', 1], [0, 0]] }).points, [[0, 0], [2, 4]]);
  const d = cleanDraw({ op: 'diagram', shapes: [{ id: 'a', x: 999, y: -5, kind: 'evil' }, { id: 'a' }, { id: 'b' }], arrows: [{ from: 'a', to: 'b' }, { from: 'a', to: 'zzz' }] });
  assert.equal(d.shapes.length, 2); assert.equal(d.shapes[0].x, 100); assert.equal(d.shapes[0].kind, 'box'); assert.equal(d.arrows.length, 1);
});
test('a long opening sentence is split so speech starts sooner, without losing words', () => {
  const say = 'An animal cell bursts because it has no cell wall to resist the incoming water, while a plant cell does.';
  const got = quickStart({ say, draw: [{ op: 'clear' }], passages: [1] });
  assert.equal(got[0].say, 'An animal cell bursts'); assert.equal(got.map((s) => s.say).join(' '), say); assert.equal(got[1].draw.length, 1);
  assert.equal(quickStart({ say: 'Yes, it does.', draw: [], passages: [] }).length, 1);
});
test('diagram layout keeps contents inside and neighbours apart', () => {
  const sh = (id, kind, x, y, w, h, label = id, n = 8) => ({ id, kind, x, y, w, h, label, n });
  const S = arrange([sh('Animal cell', 'circle', 300, 300, 300, 300), sh('salt', 'dots', 380, 380, 250, 250), sh('Plant wall', 'box', 480, 300, 320, 320), sh('Membrane', 'circle', 490, 300, 200, 200), sh('Water', 'label', 300, 300, 100, 60)], 30);
  const by = Object.fromEntries(S.map((s) => [s.id, s]));
  assert.equal(by.Membrane.parent, by['Plant wall']);
  for (const a of S) {
    if (a.parent) assert.ok(Math.abs(a.x - a.parent.x) + a.w / 2 <= a.parent.w / 2 + 1 && Math.abs(a.y - a.parent.y) + a.h / 2 <= a.parent.h / 2 + 1, a.id);
    for (const b of S) if (a !== b && a.parent === b.parent) assert.ok(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 - 1 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2 - 1, `${a.id} / ${b.id}`);
  }
  for (const [x, y] of scatter(by.salt)) assert.ok(Math.hypot((x - by.salt.x) / (by.salt.w / 2), (y - by.salt.y) / (by.salt.h / 2)) <= 1);
  assert.ok(route(by.Membrane, by['Plant wall']).flat().every(Number.isFinite));
});
test('streaks survive an unfinished today and break on a missed day', () => {
  const t = new Date(2026, 2, 10, 9).getTime(), d = (n) => dayKey(new Date(2026, 2, 10 - n));
  assert.equal(streak(new Set([d(1), d(2)]), t), 2); assert.equal(streak(new Set([d(0), d(1), d(2)]), t), 3);
  assert.equal(streak(new Set([d(2), d(3)]), t), 0); assert.equal(streak(new Set(), t), 0);
});
test('the plan fits the goal', () => {
  const books = [{ id: 1, title: 'Bio', next: 'Cells', material: true }];
  for (const g of [5, 10, 15, 30, 45, 90]) for (const due of [0, 6, 200]) { const p = planToday(g, due, books), m = p.reduce((n, s) => n + s.minutes, 0); assert.ok(p.length && m <= g + 5, `${g}/${due}: ${m}`); }
  assert.deepEqual(planToday(0, 5, books), []);
});
test('every textbook is complete and its passages keep code whole', () => {
  for (const c of loadCourses().values()) {
    assert.ok(c.title && c.group && c.level && c.blurb, c.id);
    for (const x of c.chapters) { assert.ok(x.summary && x.sections.length >= 3, `${c.id}/${x.title}`); for (const s of x.sections) { assert.ok(s.text.length > 300 && !/undefined/.test(s.objective), `${c.id}/${s.title}`); for (const p of passagesOf(s)) assert.ok((p.match(/```/g) ?? []).length % 2 === 0 && p.length < 1400, `${s.title} ${p.length}`); } }
  }
});
test('guided notes forgive small differences, not wrong answers', () => {
  assert.ok(sameAnswer('The Mitochondria.', 'mitochondria') && sameAnswer('ribosome', 'Ribosomes')); assert.ok(!sameAnswer('', '') && !sameAnswer('water', 'solute'));
  assert.throws(() => cleanGuide({ lines: [{ text: 'no blank', answer: 'x' }] }, new Set()));
});
test('whiteboard pictures: every one can be drawn, fits the board, and is offered to the tutor', () => {
  assert.ok(Object.keys(PICTURES).length >= 40);
  for (const [name, p] of Object.entries(PICTURES)) {
    assert.ok(HOW_TO_DRAW.includes(`${name}: ${p.about}`), name);
    for (const x of p.parts) {
      if (x.k === 'label') { assert.ok(x.text && x.at.every(Number.isFinite), name); continue; }
      const s = strokes(x); assert.ok(s.length, `${name}: ${x.k}`); assert.ok(!/NaN|undefined|Infinity/.test(s.flatMap((q) => q.g ?? q).map((q) => q.d ?? '').join('')), `${name}: ${x.k}`);
    }
  }
  assert.equal(cleanDraw({ op: 'picture', name: 'constructor' }), null); assert.equal(cleanDraw({ op: 'picture', name: 'nucleosome' }).name, 'nucleosome');
});
test('a strand wrapped round something passes in front, behind, and in front again', () => {
  const { front, back } = wrapping({ x: 500, y: 300, w: 200, h: 200, turns: 3 });
  assert.equal(front.length, 3); assert.equal(back.length, 2);
  front.slice(0, -1).forEach((f, i) => { assert.deepEqual(f.at(-1).map(Math.round), back[i][0].map(Math.round)); assert.deepEqual(back[i].at(-1).map(Math.round), front[i + 1][0].map(Math.round)); });
});
test('the tutor\'s own sketches, charts and timelines are checked', () => {
  const s = cleanDraw({ op: 'sketch', title: 'Heart', parts: [{ kind: 'circle', x: 999, y: 30, w: 20, color: 'green', fill: true }, { kind: 'script' }, { kind: 'line', points: [[0, 0]] }, { kind: 'line', points: [[0, 0], ['x', 1], [50, 60]], color: 'constructor' }, { kind: 'helix', from: [5, 5], to: [5, 5] }, { kind: 'wrap', turns: 99 }, { kind: 'label', text: '<b>Valve</b>', at: [10, 10], to: [20, 20] }, null] });
  assert.deepEqual(s.parts.map((p) => p.k), ['circle', 'line', 'wrap', 'label']); assert.equal(s.parts[0].x, 1000); assert.equal(s.parts[0].c, 2); assert.equal(s.parts[1].pts.length, 2); assert.equal(s.parts[1].c, undefined); assert.equal(s.parts[2].turns, 5);
  for (const p of s.parts) if (p.k !== 'label') assert.ok(strokes(p).length);
  assert.equal(cleanDraw({ op: 'sketch', parts: [{ kind: 'label', text: 'x', at: [1, 1] }] }), null);
  assert.equal(cleanDraw({ op: 'bars', items: [{ label: 'a', value: 1 }, { label: 'b' }] }), null); assert.equal(cleanDraw({ op: 'bars', items: [{ label: 'a', value: 1 }, { label: 'b', value: 0 }] }).items.length, 2);
  assert.equal(cleanDraw({ op: 'timeline', events: [{ when: 1789, what: 'a' }, { when: '1799', what: 'b' }] }).events[0].when, '1789');
  assert.equal(cleanDraw({ op: 'plot', curves: [{ label: 'D', points: [[0, 1], [1, 0]] }], marks: [{ x: 1, y: 'a' }] }).marks.length, 0);
});
test('stamps and maps are checked and can be drawn', () => {
  for (const name of Object.keys(STAMPS)) { const s = strokes({ k: 'stamp', name, x: 300, y: 200, size: 180 }); assert.ok(s[0].g.length && !/NaN|undefined/.test(s[0].g.map((q) => q.d).join('')), name); }
  assert.equal(cleanDraw({ op: 'sketch', parts: [{ kind: 'stamp', name: 'toString' }] }), null);
  const m = cleanDraw({ op: 'map', places: [{ name: 'Rome', lat: 42, lon: 12 }, { name: 'Rome', lat: 1, lon: 1 }, { name: 'X', lat: 'n' }, { name: 'Pole', lat: 99, lon: 999 }], routes: [{ from: 'Rome', to: 'Pole' }, { from: 'Rome', to: 'Nowhere' }] });
  assert.deepEqual(m.places.map((p) => [p.name, p.lat, p.lon]), [['Rome', 42, 12], ['Pole', 80, 180]]); assert.equal(m.routes.length, 1);
});
test('a question to the student is recognised, and so is giving up', async () => {
  const { asksStudent, givesUp } = await import('../public/pictures.js'), { cleanStep } = await import('../server/lib.js');
  assert.equal(cleanStep({ say: 'Which tag?', ask: true }, new Set()).ask, true); assert.equal('ask' in cleanStep({ say: 'Fine.', ask: 'yes' }, new Set()), false);
  for (const say of ['What tag turns it on?', 'She asked, “why?”', 'Which way does it go? Take a moment to think about it.']) assert.ok(asksStudent({ say }), say);
  for (const say of ['It turns on.', 'Why? Because the tag pulls the DNA loose.']) assert.ok(!asksStudent({ say }), say);
  assert.ok(asksStudent({ say: 'Tell me which one.', ask: true }));
  for (const s of ['I don’t know', "um, I'm not sure", 'show me the answer', 'skip', 'Go on.']) assert.ok(givesUp(s), s);
  for (const s of ['acetyl', 'I think it is not sure to bind', 'skip the methyl tag', 'the DNA gives up energy']) assert.ok(!givesUp(s), s);
});
