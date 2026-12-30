import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { openDb } from '../server/db.js';
import { createApp } from '../server/app.js';
import { createAi } from '../server/ai.js';
import { dayKey, testPlan } from '../server/study.js';

const Q = (n) => ({ question: `Q${n}`, correct: `right${n}`, wrong: ['w1', 'w2', 'w3'], why: 'because', passage: 1 });
async function setup(t, over = {}, more = {}) {
  const calls = [];
  const ai = {
    ready: true, models: { text: 't:free', audio: 'a', video: '' },
    text: async (m) => { calls.push(m); return 'Generated notes [1]'; },
    json: async (m, validate) => {
      calls.push(m);
      const p = m.at(-1).content;
      if (p.includes('Plan a guided course')) return validate({ title: 'Cells', sections: [{ title: 'One', objective: 'x' }, { title: 'Two', objective: 'y' }] });
      if (p.includes('flashcards')) return validate({ cards: [{ front: 'F', back: 'B', passage: 1 }] });
      return validate({ body: 'Lesson [1]', questions: [Q(1), Q(2), Q(3)] });
    },
    transcribe: async () => 'spoken words',
    async *stream(m) { calls.push(m); yield 'Hel'; yield 'lo [1]'; },
    ...over,
  };
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fieldnote-'));
  const db = openDb(path.join(dataDir, 't.db'));
  const server = createApp({ db, ai, dataDir, ...more }).listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => { server.closeAllConnections(); await new Promise((r) => server.close(r)); db.close(); fs.rmSync(dataDir, { recursive: true, force: true }); });
  const req = async (method, url, body, headers = {}) => {
    const form = body instanceof FormData || Buffer.isBuffer(body);
    const r = await fetch(base + '/api' + url, { method, body: form ? body : body && JSON.stringify(body), headers: { ...(form ? {} : { 'Content-Type': 'application/json' }), ...headers } });
    const text = await r.text();
    let json; try { json = JSON.parse(text); } catch { /* stream */ }
    return { status: r.status, json, text };
  };
  return { req, base, db, calls, dataDir };
}
async function ready(x) {
  const id = (await x.req('POST', '/notebooks', {})).json.id;
  const s = (await x.req('POST', `/notebooks/${id}/sources/text`, { text: 'Cells are small.' })).json;
  await x.req('PUT', `/notebooks/${id}/sources/${s.id}`, { text: 'Cells are very small.', approve: true });
  return { id, sid: s.id, u: `/notebooks/${id}` };
}

test('a draft is never used until it is approved, and edits are what gets used', async (t) => {
  const x = await setup(t);
  const id = (await x.req('POST', '/notebooks', {})).json.id;
  const s = (await x.req('POST', `/notebooks/${id}/sources/text`, { text: 'Wrong transcript' })).json;
  assert.equal((await x.req('POST', `/notebooks/${id}/notes`)).status, 400);
  assert.equal(x.calls.length, 0);
  await x.req('PUT', `/notebooks/${id}/sources/${s.id}`, { text: 'Fixed transcript', approve: true });
  assert.equal((await x.req('POST', `/notebooks/${id}/notes`)).json.notes, 'Generated notes [1]');
  assert.match(x.calls[0].at(-1).content, /\[1\] Fixed transcript/);
});
test('sections unlock in order and answers stay hidden until earned', async (t) => {
  const x = await setup(t), { u } = await ready(x);
  let b = (await x.req('POST', `${u}/route`)).json;
  assert.equal(b.title, 'Cells');
  const [one, two] = b.sections;
  assert.equal((await x.req('POST', `${u}/sections/${two.id}/open`)).status, 409);
  b = (await x.req('POST', `${u}/sections/${one.id}/open`)).json;
  const checks = b.sections[0].checks;
  assert.deepEqual(Object.keys(checks[0]), ['question', 'options']);
  const right = checks.map((c, i) => c.options.indexOf(`right${i + 1}`));
  const miss = (await x.req('POST', `${u}/sections/${one.id}/check`, { answers: [(right[0] + 1) % 4, right[1], right[2]] })).json;
  assert.equal(miss.passed, false);
  assert.equal(miss.results[0].answer, undefined);
  assert.equal((await x.req('POST', `${u}/sections/${one.id}/check`, { answers: right })).json.passed, true);
  assert.equal((await x.req('POST', `${u}/sections/${two.id}/open`)).status, 200);
});
test('quiz keeps the best score', async (t) => {
  const x = await setup(t), { u } = await ready(x);
  assert.equal((await x.req('POST', `${u}/quizzes`, { count: 7 })).status, 400);
  const z = (await x.req('POST', `${u}/quizzes`, { count: 5 })).json.id;
  const qs = (await x.req('GET', u)).json.quizzes[0].questions;
  const right = qs.map((c, i) => c.options.indexOf(`right${i + 1}`));
  assert.equal((await x.req('POST', `${u}/quizzes/${z}/attempt`, { answers: right })).json.score, 3);
  await x.req('POST', `${u}/quizzes/${z}/attempt`, { answers: [9, 9, 9] });
  assert.equal((await x.req('GET', u)).json.quizzes[0].best, 3);
});
test('cards are made, reviewed and leave the due pile', async (t) => {
  const x = await setup(t), { u } = await ready(x);
  const c = (await x.req('POST', `${u}/cards`, { count: 8 })).json.cards[0];
  assert.equal((await x.req('GET', '/notebooks')).json[0].due, 1);
  assert.ok((await x.req('POST', `${u}/cards/${c.id}/review`, { grade: 'good' })).json.due > Date.now());
  assert.equal((await x.req('GET', '/notebooks')).json[0].due, 0);
});
test('tutor streams, and only finished answers are saved', async (t) => {
  let broken = false;
  const x = await setup(t, { async *stream() { yield 'Hi'; if (broken) throw new Error('x'); } });
  const { u } = await ready(x);
  assert.match((await x.req('POST', `${u}/tutor`, { message: 'hey' })).text, /"done":true/);
  assert.equal((await x.req('GET', u)).json.messages.length, 2);
  broken = true;
  assert.match((await x.req('POST', `${u}/tutor`, { message: 'again' })).text, /"error"/);
  assert.equal((await x.req('GET', u)).json.messages.length, 2);
});
test('recordings: parts can arrive in any order; deleting removes the file', async (t) => {
  const x = await setup(t);
  const id = (await x.req('POST', '/notebooks', {})).json.id;
  const f = new FormData(); f.append('file', new Blob(['fake'], { type: 'audio/webm' }), 'léçture.webm');
  const s = (await x.req('POST', `/notebooks/${id}/sources/file`, f)).json;
  assert.equal(s.name, 'léçture.webm');
  const wav = Buffer.alloc(100), h = { 'Content-Type': 'audio/wav' };
  const one = (await x.req('POST', `/notebooks/${id}/sources/${s.id}/part/1/2`, wav, h)).json;
  assert.match(one.text, /Part 1 is not transcribed yet[\s\S]*spoken words/);
  await x.req('PUT', `/notebooks/${id}/sources/${s.id}`, { text: one.text.replace('spoken', 'corrected') });
  assert.equal((await x.req('POST', `/notebooks/${id}/sources/${s.id}/part/0/2`, wav, h)).json.text, 'spoken words\n\ncorrected words');
  assert.equal(fs.readdirSync(path.join(x.dataDir, 'media')).length, 1);
  await x.req('DELETE', `/notebooks/${id}`);
  assert.equal(fs.readdirSync(path.join(x.dataDir, 'media')).length, 0);
});
test('unsupported files are refused and not kept', async (t) => {
  const x = await setup(t), { u } = await ready(x);
  for (const name of ['x.exe', 'broken.pdf']) {
    const f = new FormData(); f.append('file', new Blob(['nope']), name);
    assert.equal((await x.req('POST', `${u}/sources/file`, f)).status, 400);
  }
  assert.equal(fs.readdirSync(path.join(x.dataDir, 'media')).length, 0);
});
test('other websites cannot use the server', async (t) => {
  const x = await setup(t);
  assert.equal((await x.req('GET', '/notebooks', undefined, { Origin: 'https://evil.example' })).status, 403);
  const status = await new Promise((r) => http.get(x.base + '/api/notebooks', { headers: { Host: 'evil.example' } }, (res) => { res.resume(); r(res.statusCode); }));
  assert.equal(status, 403);
});
test('AI client: falls back when a model is busy and explains errors', async () => {
  const seen = [];
  const reply = (status, body) => new Response(JSON.stringify(body), { status });
  const env = { OPENROUTER_API_KEY: 'k', CAIRN_MODEL: 'a', CAIRN_FALLBACK_MODEL: 'b' };
  const ai = createAi(env, async (u, o) => {
    const { model } = JSON.parse(o.body); seen.push(model);
    return model === 'a' ? reply(429, { error: { message: 'busy' } }) : reply(200, { choices: [{ message: { content: 'ok' } }] });
  });
  assert.equal(await ai.text([]), 'ok');
  assert.deepEqual(seen, ['a', 'b']);
  await assert.rejects(createAi(env, async () => reply(429, {})).text([]), /busy or today/);
  await assert.rejects(createAi({}).text([]), /No OpenRouter key/);
});
test('audio without credit gets a clear explanation', async () => {
  const ai = createAi({ OPENROUTER_API_KEY: 'k' }, async () => new Response('{"error":{"message":"balance"}}', { status: 402 }));
  await assert.rejects(ai.transcribe(Buffer.from('x')), /at least \$0\.50/);
});
test('notes edited while the AI writes are kept', async (t) => {
  let release; const gate = new Promise((r) => { release = r; });
  const x = await setup(t, { text: async () => { await gate; return 'AI notes'; } });
  const { u } = await ready(x);
  const job = x.req('POST', `${u}/notes`);
  await new Promise((r) => setTimeout(r, 50));
  await x.req('PATCH', u, { notes: 'mine' }); release();
  assert.equal((await job).status, 409);
  assert.equal((await x.req('GET', u)).json.notes, 'mine');
});
test('a job for a deleted notebook never lands in a new one', async (t) => {
  let release; const gate = new Promise((r) => { release = r; });
  const x = await setup(t, { text: async () => { await gate; return 'AI notes'; } });
  const { id, u } = await ready(x);
  const job = x.req('POST', `${u}/notes`);
  await new Promise((r) => setTimeout(r, 50));
  await x.req('DELETE', u);
  const fresh = (await x.req('POST', '/notebooks', {})).json; release(); await job;
  assert.notEqual(fresh.id, id);
  assert.equal((await x.req('GET', `/notebooks/${fresh.id}`)).json.notes, '');
});
test('citation numbers are never reused', async (t) => {
  const x = await setup(t), { u, sid } = await ready(x);
  await x.req('DELETE', `${u}/sources/${sid}`);
  const s = (await x.req('POST', `${u}/sources/text`, { text: 'New text' })).json;
  const b = (await x.req('PUT', `${u}/sources/${s.id}`, { text: 'New text', approve: true })).json;
  assert.deepEqual(b.passages.map((p) => p.n), [2]);
});
test('saves are refused, not trimmed, and changes in use need approval', async (t) => {
  const x = await setup(t), { u, sid } = await ready(x);
  await x.req('PATCH', u, { notes: 'keep' });
  assert.equal((await x.req('PATCH', u, { notes: 'x'.repeat(400001) })).status, 413);
  assert.equal((await x.req('GET', u)).json.notes, 'keep');
  assert.equal((await x.req('PUT', `${u}/sources/${sid}`, { text: 'sneaky', approve: false })).status, 409);
  assert.equal((await x.req('DELETE', `${u}?ifEmpty=1`)).json.ok, false);
});
test('podcast: script is saved, voiced in the background, and a failed voicing can be retried', async (t) => {
  const lines = ['A', 'B', 'A', 'B'].map((speaker, i) => ({ speaker, text: `Turn **${i}** [1].`, passage: i ? 9 : 1 }));
  let broken = true;
  const x = await setup(t, {
    json: async (m, validate) => validate({ title: 'Ep / 1', lines }),
    perform: async (l, on) => { on(0); if (broken) throw new Error('x'); return { wav: Buffer.from('wavdata'), starts: [0, 1, 2, 3], seconds: 4 }; },
  });
  const { u } = await ready(x);
  const e = `${u}/episodes/${(await x.req('POST', `${u}/episodes`, { words: 450 })).json.id}`;
  await new Promise((r) => setTimeout(r, 30));
  let got = (await x.req('GET', e)).json;
  assert.deepEqual(got.lines[0], { speaker: 'A', text: 'Turn 0.', passage: 1 });
  assert.equal(got.lines[1].passage, null);
  assert.match(got.voicing.error, /script is safe/);
  broken = false;
  await x.req('POST', `${e}/voice`);
  await new Promise((r) => setTimeout(r, 30));
  got = (await x.req('GET', e)).json;
  assert.equal(got.audio, true); assert.equal(got.voicing, null);
  assert.equal((await x.req('GET', `${e}/audio`)).text, 'wavdata');
  await x.req('DELETE', u);
  assert.equal(fs.readdirSync(path.join(x.dataDir, 'media')).length, 0);
});
test('folders group notebooks, and deleting one keeps them', async (t) => {
  const x = await setup(t), { id, u } = await ready(x);
  const f = (await x.req('POST', '/folders', { name: 'Biology' })).json;
  assert.equal((await x.req('PATCH', u, { folder: 999 })).status, 404);
  await x.req('PATCH', u, { folder: f.id });
  await x.req('PATCH', u, { title: 'Renamed' });
  assert.equal((await x.req('GET', '/notebooks')).json[0].folder_id, f.id);
  await x.req('PATCH', `/folders/${f.id}`, { name: 'Bio' });
  assert.equal((await x.req('GET', '/folders')).json[0].name, 'Bio');
  await x.req('DELETE', `/folders/${f.id}`);
  const [b] = (await x.req('GET', '/notebooks')).json;
  assert.equal(b.id, id); assert.equal(b.folder_id, null);
});
test('whiteboard: steps stream, are checked, saved, and trimmed after an interruption', async (t) => {
  const text = 'Sure!\n{"say":"It **bursts** [1].","draw":[],"passages":[1,99]}\n{"say":"Look.","draw":[{"op":"flow","items":["a","b"]},{"op":"hack","html":"<x>"}]}\n{bad}\n{"say":"Done?"}';
  const x = await setup(t, { async *stream() { for (const c of text.match(/[\s\S]{1,7}/g)) yield c; } });
  const { u } = await ready(x);
  const got = (await x.req('POST', `${u}/explain`, { message: 'why' })).text.trim().split('\n').map((l) => JSON.parse(l));
  assert.deepEqual(got[0].step, { say: 'It bursts .', draw: [], passages: [1] });
  assert.deepEqual(got[1].step.draw, [{ op: 'flow', items: ['a', 'b'] }]);
  assert.equal(got.at(-1).done, true);
  await x.req('PATCH', `${u}/messages/${got[0].id}`, { steps: 1 });
  const { messages } = (await x.req('GET', u)).json;
  await x.req('PATCH', `${u}/messages/${got[0].id}`, { steps: 0 });
  assert.equal((await x.req('GET', u)).json.messages.length, 0);
  assert.equal(messages.length, 2); assert.equal(messages[1].board.length, 1); assert.match(messages[1].content, /\[1\]$/);
});
test('an older database gains the new columns', async (t) => {
  const { DatabaseSync } = await import('node:sqlite');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fieldnote-')), file = path.join(dir, 'o.db');
  const old = new DatabaseSync(file);
  old.exec("CREATE TABLE notebooks (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, goal TEXT DEFAULT '', notes TEXT DEFAULT '', passage_top INTEGER DEFAULT 0, created INTEGER, opened INTEGER); CREATE TABLE messages (id INTEGER PRIMARY KEY, notebook_id INTEGER, role TEXT, content TEXT); INSERT INTO notebooks (title, created, opened) VALUES ('Mine', 1, 1)");
  old.close();
  const db = openDb(file);
  assert.equal(db.get('SELECT title, folder_id FROM notebooks').title, 'Mine');
  assert.deepEqual(db.all('SELECT board FROM messages'), []);
  db.close(); openDb(file).close(); fs.rmSync(dir, { recursive: true, force: true });
});
test('textbooks: starting one gives a ready route, once, and its pace pauses new lessons until tomorrow', async (t) => {
  const x = await setup(t), list = (await x.req('GET', '/courses')).json;
  assert.ok(list.length >= 12);
  const { id } = (await x.req('POST', '/courses/biology/start', { pace: 1 })).json, u = `/notebooks/${id}`;
  assert.equal((await x.req('POST', '/courses/biology/start', {})).json.id, id);
  let b = (await x.req('GET', u)).json;
  assert.equal(b.sections.length, 12); assert.equal(b.sections[0].chapter, 'Cells'); assert.ok(b.passages.length >= 12); assert.equal(b.nextAt, null);
  await x.req('POST', `${u}/sections/${b.sections[0].id}/open`);
  const right = JSON.parse(x.db.get('SELECT checks FROM sections WHERE id = ?', b.sections[0].id).checks).map((c) => c.answer);
  const done = (await x.req('POST', `${u}/sections/${b.sections[0].id}/check`, { answers: right })).json;
  assert.ok(done.passed && done.nextAt > Date.now());
  b = (await x.req('GET', u)).json;
  assert.equal(b.cards.length, 3); assert.ok(b.cards.every((c) => c.due > Date.now() && c.section_id === b.sections[0].id));
  assert.equal((await x.req('POST', `${u}/sections/${b.sections[1].id}/open`)).status, 423);
  assert.equal((await x.req('POST', `${u}/cards`, { count: 8 })).status, 201);
  await x.req('PATCH', u, { pace: 0 });
  assert.equal((await x.req('POST', `${u}/sections/${b.sections[1].id}/open`)).status, 200);
});
test('daily goal: time counts once, meeting it starts a streak', async (t) => {
  const x = await setup(t);
  assert.equal((await x.req('GET', '/study')).json.goal, 0);
  assert.equal((await x.req('PUT', '/study/goal', { minutes: 7 })).status, 400);
  await x.req('PUT', '/study/goal', { minutes: 5 });
  await x.req('POST', '/study/time', { seconds: 60 });
  const twice = (await x.req('POST', '/study/time', { seconds: 60 })).json;
  assert.equal(twice.minutes, 1); assert.equal(twice.met, false);
  x.db.run('UPDATE study_days SET seconds = 299.99');
  await new Promise((r) => setTimeout(r, 60));
  const s = (await x.req('POST', '/study/time', { seconds: 30 })).json;
  assert.ok(s.met && s.justMet); assert.equal(s.streak, 1);
});
test('mock exam accepts blanks; an ordinary quiz does not', async (t) => {
  const x = await setup(t), { u } = await ready(x);
  const e = (await x.req('POST', `${u}/quizzes`, { count: 10, exam: true })).json, z = (await x.req('POST', `${u}/quizzes`, { count: 5 })).json;
  const answers = [null, null, null];
  assert.equal((await x.req('POST', `${u}/quizzes/${e.id}/attempt`, { answers })).json.score, 0);
  assert.equal((await x.req('POST', `${u}/quizzes/${z.id}/attempt`, { answers })).status, 400);
});
test('mistakes come back until they are answered right in a mistakes quiz', async (t) => {
  const x = await setup(t), { u } = await ready(x);
  const z = (await x.req('POST', `${u}/quizzes`, { count: 5 })).json.id, qs = (await x.req('GET', u)).json.quizzes[0].questions;
  assert.equal((await x.req('POST', `${u}/mistakes`)).status, 400);
  const right = qs.map((q) => q.options.findIndex((o) => o.startsWith('right')));
  assert.equal((await x.req('POST', `${u}/quizzes/${z}/attempt`, { answers: [9, 9, right[2]] })).json.mistakes, 2);
  // Getting them right in the same quiz again does not clear them.
  assert.equal((await x.req('POST', `${u}/quizzes/${z}/attempt`, { answers: right })).json.mistakes, 2);
  await x.req('POST', `${u}/mistakes`);
  const m = (await x.req('POST', `${u}/mistakes`)).json.id, b = (await x.req('GET', u)).json;
  assert.equal(b.quizzes.length, 2);
  const again = b.quizzes.find((q) => q.id === m).questions;
  assert.ok(again.length === 2 && again.every((q) => !('answer' in q) && q.options.length === 4));
  const one = again.map((q, i) => (i ? 9 : q.options.findIndex((o) => o.startsWith('right'))));
  const r = (await x.req('POST', `${u}/quizzes/${m}/attempt`, { answers: one })).json;
  assert.deepEqual([r.score, r.mistakes], [1, 1]);
});
test('a unit test covers one chapter only', async (t) => {
  const x = await setup(t), { id } = (await x.req('POST', '/courses/biology/start', {})).json, u = `/notebooks/${id}`, { sections } = (await x.req('GET', u)).json;
  const unit = sections[0].chapter, mine = sections.filter((s) => s.chapter === unit), other = sections.find((s) => s.chapter !== unit);
  assert.equal((await x.req('POST', `${u}/quizzes`, { count: 10, exam: true, unit: 'Nope' })).status, 400);
  const from = x.calls.length;
  assert.equal((await x.req('POST', `${u}/quizzes`, { count: 30, exam: true, unit })).status, 201);
  const asked = x.calls.slice(from).map((m) => m.at(-1).content);
  assert.ok(asked.length === 3 && asked.every((p) => mine.some((s) => p.includes(s.title)) && !p.includes(`on: ${other.title}`)));
  assert.equal((await x.req('GET', u)).json.quizzes[0].topic, `Unit test: ${unit}`);
});
test('the weekly recap counts seven days and compares them with the seven before', async (t) => {
  let clock = new Date(2026, 5, 10, 12).getTime();
  const x = await setup(t, {}, { now: () => clock }), { u, id } = await ready(x);
  assert.equal((await x.req('GET', '/home')).json.week, null);
  const study = async (n) => { for (let i = 0; i < n; i++) { clock += 60000; await x.req('POST', '/study/time', { seconds: 60, notebook: id }); } };
  await study(2); clock += 8 * 864e5; await study(5);
  const z = (await x.req('POST', `${u}/quizzes`, { count: 5 })).json.id;
  await x.req('POST', `${u}/quizzes/${z}/attempt`, { answers: [9, 9, 9] });
  const w = (await x.req('GET', '/home')).json.week;
  assert.deepEqual([w.minutes, w.before, w.days, w.quizzes, w.percent, w.top.id, w.mistakes.n], [5, 2, 1, 1, 0, id, 3]);
  clock += 20 * 864e5;
  assert.equal((await x.req('GET', '/home')).json.week, null);
});
test('guided notes hide their answers until asked, and belong to a real video', async (t) => {
  const line = (a) => ({ text: `The ____ is ${a}.`, answer: a, passage: 1 }), lines = ['cell', 'nucleus', 'ribosome', 'membrane'].map(line);
  const x = await setup(t, { json: async (m, validate) => validate({ lines: [{ heading: 'Parts' }, ...lines] }) });
  const { id } = (await x.req('POST', '/courses/biology/start', {})).json, u = `/notebooks/${id}`, b = (await x.req('GET', u)).json;
  assert.equal((await x.req('POST', `${u}/guides`, { video: 'aaaaaaaaaaa' })).status, 400);
  const g = (await x.req('POST', `${u}/guides`, { video: b.videos[0].id })).json.guides[0];
  assert.equal(g.lines.length, 5); assert.ok(g.lines.every((l) => !('answer' in l)));
  const filled = ['', 'Cells', 'wrong', '', 'the membrane'];
  const seen = (await x.req('PUT', `${u}/guides/${g.id}`, { filled, check: true })).json.results;
  assert.deepEqual(seen.map((r) => r?.right ?? null), [null, true, false, false, true]);
  assert.ok(seen.every((r) => !r?.answer));
  assert.equal((await x.req('PUT', `${u}/guides/${g.id}`, { filled, check: true, reveal: true })).json.results[2].answer, 'nucleus');
  assert.deepEqual((await x.req('GET', u)).json.guides[0].filled, filled);
});
test('reword and explain it back use the material and reject bad input', async (t) => {
  const x = await setup(t, { json: async (m, validate) => validate({ score: 400, summary: 'Close.', right: ['a'], wrong: [{ said: 's', fix: 'f', passage: 99 }], missing: 'no' }) }), { u } = await ready(x);
  assert.equal((await x.req('POST', `${u}/reword`, { text: 'Hi', style: 'pirate' })).status, 400);
  assert.equal((await x.req('POST', `${u}/reword`, { text: 'Hi', style: 'five' })).json.text, 'Generated notes [1]');
  assert.match(x.calls[0].map((m) => m.content).join(), /Cells are very small/);
  assert.equal((await x.req('POST', `${u}/teachback`, { text: ' ' })).status, 400);
  const r = (await x.req('POST', `${u}/teachback`, { text: 'Cells are big' })).json;
  assert.equal(r.score, 100); assert.equal(r.wrong[0].passage, null); assert.deepEqual(r.missing, []);
});
test('a newly approved source gets its own flashcards, once', async (t) => {
  let n = 0; const asks = [];
  const x = await setup(t, { json: async (m, validate) => { asks.push(m.at(-1).content); n++; return validate({ cards: [{ front: `F${n}`, back: 'B', passage: n }] }); } }, { autoCards: true });
  const done = async (u) => { for (;;) { const j = (await x.req('GET', `${u}/card-job`)).json; if (!j.busy) return j; await new Promise((r) => setTimeout(r, 5)); } };
  const { u, sid } = await ready(x);
  assert.deepEqual(await done(u), { busy: false, error: null, made: 1 });
  // Editing a source that is already in use does not make more.
  await x.req('PUT', `${u}/sources/${sid}`, { text: 'Cells are tiny.', approve: true });
  await done(u); assert.equal(n, 1);
  const s2 = (await x.req('POST', `${u}/sources/text`, { text: 'Plants make sugar.' })).json;
  n = 2; await x.req('PUT', `${u}/sources/${s2.id}`, { text: 'Plants make sugar.', approve: true });
  await done(u);
  assert.match(asks.at(-1), /Plants make sugar/); assert.doesNotMatch(asks.at(-1), /Cells are/);
  assert.deepEqual((await x.req('GET', u)).json.cards.map((c) => c.front), ['F1', 'F3']);
});
test('failed automatic flashcards are reported and do not block the source', async (t) => {
  const x = await setup(t, { json: async () => { throw new Error('busy'); } }, { autoCards: true });
  const { u } = await ready(x);
  await new Promise((r) => setTimeout(r, 30));
  const b = (await x.req('GET', u)).json;
  assert.equal(b.cardJob.busy, false); assert.ok(b.cardJob.error); assert.equal(b.sources[0].approved, 1);
});
test('a lesson is taught on the whiteboard, and carries on after a stop', async (t) => {
  const asks = [];
  const x = await setup(t, { async *stream(m) { asks.push(m); yield '{"say":"Cells are small.","draw":[{"op":"title","text":"Cells"}],"passages":[1]}\n{"say":"They have walls.","draw":[],"passages":[]}\n'; } });
  const { u } = await ready(x);
  const s = (await x.req('POST', `${u}/route`, {})).json.sections;
  assert.notEqual((await x.req('POST', `${u}/explain`, { section: s[1].id })).status, 200);
  const steps = (await x.req('POST', `${u}/explain`, { section: s[0].id })).text.trim().split('\n').map((l) => JSON.parse(l));
  assert.ok(steps.filter((l) => l.step).length >= 2);
  let b = (await x.req('GET', u)).json;
  assert.ok(b.sections[0].body, 'the written lesson exists too'); assert.equal(b.messages[0].content, 'Teach me “One”');
  assert.match(asks[0].at(-1).content, /Lesson \[1\]/);
  await x.req('POST', `${u}/explain`, { section: s[0].id, resume: true });
  assert.match(asks[1].at(-1).content, /Carry on teaching/); assert.ok(asks[1].length > asks[0].length);
});
test('tags and a test date are checked, and the plan counts back from the test', async (t) => {
  const x = await setup(t), { u } = await ready(x);
  await x.req('PATCH', u, { tags: ['Unit 3', ' unit 3 ', 'Midterm'] });
  assert.deepEqual((await x.req('GET', '/notebooks')).json[0].tags, ['Unit 3', 'Midterm']);
  assert.equal((await x.req('PATCH', u, { tags: ['x'.repeat(31)] })).status, 400);
  for (const testDate of ['2020-01-01', '2026-02-31', 'soon', 5]) assert.equal((await x.req('PATCH', u, { testDate })).status, 400);
  const d = new Date(); d.setDate(d.getDate() + 1); const key = dayKey(d.getTime());
  const s = (await x.req('POST', `${u}/route`, {})).json.sections;
  await x.req('PATCH', u, { pace: 1, testDate: key });
  let b = (await x.req('GET', u)).json;
  assert.equal(b.test.days, 1); assert.deepEqual(b.test.plan[0].lessons, ['One', 'Two']);
  // Both lessons are needed today, so a pace of one a day must not lock the second.
  await x.req('POST', `${u}/sections/${s[0].id}/open`);
  const answers = JSON.parse(x.db.get('SELECT checks FROM sections WHERE id = ?', s[0].id).checks).map((q) => q.answer);
  await x.req('POST', `${u}/sections/${s[0].id}/check`, { answers });
  assert.equal((await x.req('POST', `${u}/sections/${s[1].id}/open`)).status, 200);
  assert.equal((await x.req('GET', '/study')).json.tests[0].days, 1);
  await x.req('PATCH', u, { testDate: null });
  assert.equal((await x.req('GET', u)).json.test, null);
});
test('a test plan covers every lesson once and ends with review', () => {
  const now = new Date(2027, 2, 1, 9).getTime(), left = Array.from({ length: 12 }, (_, i) => `L${i}`);
  const p = testPlan({ date: '2027-03-11', now, left });
  assert.equal(p.days, 10); assert.deepEqual(p.plan.flatMap((d) => d.lessons), left);
  assert.deepEqual(p.plan.slice(-3).map((d) => [d.day, d.review]), [['2027-03-08', 'explain'], ['2027-03-09', 'mock'], ['2027-03-10', 'light']]);
  const later = testPlan({ date: '2027-03-11', now, left: left.slice(2), doneToday: 2 });
  assert.equal(later.today, p.today); assert.deepEqual(later.plan[0].lessons.length ? later.plan[0].day : '', '2027-03-02');
  assert.deepEqual(testPlan({ date: '2027-03-01', now, left: [] }).plan, []);
});
test('a shared notebook opens as a copy, without private things', async (t) => {
  const x = await setup(t), { u } = await ready(x);
  await x.req('POST', `${u}/cards`, { count: 8 });
  const s = (await x.req('POST', `${u}/route`, {})).json.sections; await x.req('POST', `${u}/sections/${s[0].id}/open`);
  await x.req('POST', `${u}/tutor`, { message: 'my private question' });
  const file = await x.req('GET', `${u}/share?as=all`);
  assert.doesNotMatch(file.text, /private question/);
  const got = await x.req('POST', '/import', file.json);
  assert.equal(got.status, 201); assert.equal(got.json.cards[0].front, 'F'); assert.equal(got.json.sections[0].body, 'Lesson [1]'); assert.equal(got.json.sections[0].done, 0); assert.equal(got.json.passages[0].n, file.json.sources[0].passages[0].n);
  assert.equal((await x.req('GET', `${u}/share?as=text`)).text, 'F\tB');
  assert.equal((await x.req('POST', '/import', (await x.req('GET', `${u}/share?as=cards`)).json)).json.passages.length, 0);
  const n = (await x.req('GET', '/notebooks')).json.length;
  for (const bad of [{}, { app: 'cairn', version: 2 }, { ...file.json, cards: [{ front: 1, back: 'x' }] }, { ...file.json, sections: [{ title: 'x', checks: [{ question: 'q', options: ['a', 'b'], answer: 9 }] }] }, { ...file.json, sources: 'x' }, { app: 'cairn', version: 1, title: 'Empty' }]) assert.equal((await x.req('POST', '/import', bad)).status, 400);
  const sly = (await x.req('POST', '/import', { ...file.json, sources: [{ kind: 'youtube', name: 'v', url: 'javascript:alert(1)', text: 'x' }] })).json;
  assert.equal(sly.sources[0].url, null); assert.equal(sly.sources[0].kind, 'text');
  assert.equal((await x.req('GET', '/notebooks')).json.length, n + 1);
});
test('highlights are kept, and a selected part can be revised without losing newer edits', async (t) => {
  const x = await setup(t, { text: async (m) => { x.calls.push(m); return '```markdown\nClearer [1]\n```'; } }), { u } = await ready(x);
  const s = (await x.req('POST', `${u}/route`, {})).json.sections[0]; await x.req('POST', `${u}/sections/${s.id}/open`);
  const m = (await x.req('POST', `${u}/highlights`, { section: s.id, start: 0, quote: 'Lesson' })).json;
  assert.deepEqual((await x.req('GET', u)).json.highlights, [{ id: m.id, section_id: s.id, start: 0, quote: 'Lesson' }]);
  assert.equal((await x.req('POST', `${u}/highlights`, { section: 999, start: 0, quote: 'x' })).status, 404);
  assert.equal((await x.req('POST', `${u}/highlights`, { start: -1, quote: 'x' })).status, 400);
  assert.equal((await x.req('POST', `${u}/revise`, { block: 'Lesson [1]', picked: 'Lesson', how: 'revise' })).json.text, 'Clearer [1]');
  assert.equal((await x.req('POST', `${u}/revise`, { block: 'a', picked: 'a', how: 'delete' })).status, 400);
  assert.equal((await x.req('PATCH', `${u}/sections/${s.id}`, { body: 'New', was: 'stale' })).status, 409);
  assert.equal((await x.req('PATCH', `${u}/sections/${s.id}`, { body: 'New', was: 'Lesson [1]' })).status, 200);
  // The page keeps what the server saved, so a second edit right after is accepted.
  const kept = (await x.req('PATCH', `${u}/sections/${s.id}`, { body: 'Newer\n\n', was: 'New' })).json.body;
  assert.equal((await x.req('PATCH', `${u}/sections/${s.id}`, { body: 'New', was: kept })).status, 200);
  await x.req('DELETE', `${u}/highlights/${m.id}`);
  assert.deepEqual((await x.req('GET', u)).json.highlights, []);
});
test('home shows unfinished lessons, recent notebooks and ideas from what is studied most', async (t) => {
  let clock = Date.now(); const x = await setup(t, {}, { now: () => clock }), a = await ready(x);
  assert.deepEqual((await x.req('GET', '/home')).json.back, []);
  const id = (await x.req('POST', '/notebooks', { title: 'Protein synthesis' })).json.id, u = `/notebooks/${id}`;
  const s = (await x.req('POST', `${u}/sources/text`, { text: 'DNA is copied into messenger RNA during transcription. Ribosomes read each codon and transfer RNA brings amino acids. Genes and chromosomes carry traits.' })).json;
  await x.req('PUT', `${u}/sources/${s.id}`, { text: s.text, approve: true });
  const first = (await x.req('POST', `${u}/route`, {})).json.sections[0]; await x.req('POST', `${u}/sections/${first.id}/open`);
  for (let i = 0; i < 4; i++) { clock += 60000; await x.req('POST', '/study/time', { seconds: 60, notebook: id }); }
  clock += 60000; await x.req('GET', a.u); await x.req('POST', '/study/time', { seconds: 30, notebook: a.id });
  const h = (await x.req('GET', '/home')).json;
  assert.deepEqual(h.back.map((b) => [b.id, b.title]), [[id, 'One']]);
  assert.equal(h.recent[0].id, a.id); assert.equal(h.next.id, id);
  assert.match(h.next.ideas.find((i) => i.kind === 'book').title, /^Biology: Genetics/);
  assert.ok(h.next.ideas.every((i) => i.outside ? i.href.startsWith('https://') : i.href.startsWith('#/')));
});
test('the home page sums up where you left off, recent lessons, weak spots, cards and what is next', async (t) => {
  let clock = Date.now(); const x = await setup(t, {}, { now: () => clock }), empty = (await x.req('GET', '/home')).json;
  assert.equal(empty.resume, null); assert.deepEqual([empty.lessons, empty.better, empty.learn], [[], [], []]); assert.equal(empty.cards.total, 0);
  const one = (await x.req('POST', '/courses/biology/start', {})).json.id; clock += 1000; const two = (await x.req('POST', '/courses/physics/start', {})).json.id;
  let h = (await x.req('GET', '/home')).json;
  assert.equal(h.resume.id, two); assert.equal(h.resume.started, false); assert.deepEqual(h.learn.map((b) => b.id), [one]);
  const b = (await x.req('GET', `/notebooks/${one}`)).json, s = b.sections;
  await x.req('POST', `/notebooks/${one}/sections/${s[0].id}/open`); clock += 1000;
  h = (await x.req('GET', '/home')).json;
  assert.deepEqual([h.resume.id, h.resume.section, h.resume.started], [one, s[0].id, true]); assert.deepEqual(h.lessons.map((l) => [l.id, l.done]), [[s[0].id, 0]]);
  const right = JSON.parse(x.db.get('SELECT checks FROM sections WHERE id = ?', s[0].id).checks).map((c) => c.answer);
  await x.req('POST', `/notebooks/${one}/sections/${s[0].id}/check`, { answers: right.map((a, i) => (i ? a : (a + 1) % 4)) });
  await x.req('POST', `/notebooks/${one}/sections/${s[0].id}/check`, { answers: right });
  h = (await x.req('GET', '/home')).json;
  assert.equal(h.lessons[0].done, 1); assert.equal(h.resume.started, false); assert.match(h.better[0].title, /^1 mistake in Biology/); assert.ok(h.cards.total > 0);
});
test('an answer to the tutor’s question is marked in its own short reply, next to the lesson', async (t) => {
  const asks = [], x = await setup(t, { async *stream(m) { asks.push(m.at(-1).content); for (let i = 0; i < 6; i++) yield `{"say":"Yes, that is right ${i}.","draw":[]}\n`; } }), a = await ready(x);
  const got = (await x.req('POST', `${a.u}/explain`, { message: 'acetyl', answering: 'Which tag opens it?' })).text.trim().split('\n').map((l) => JSON.parse(l)).filter((l) => l.step);
  assert.equal(got.length, 3); assert.match(asks[0], /"Which tag opens it\?"[\s\S]*"acetyl"/);
  const m = (await x.req('GET', a.u)).json.messages; assert.equal(m.at(-2).content, 'acetyl');
});
test('kept whiteboards live in folders, hold ink, and refuse what they cannot store', async (t) => {
  const x = await setup(t), f = (await x.req('POST', '/folders', { name: 'Bio' })).json;
  const b = (await x.req('POST', '/boards', { title: 'Histones', folder: f.id, source: 'Notes', draws: [{ op: 'picture', name: 'nucleosome' }, { op: 'nonsense' }] })).json;
  assert.equal(b.folder_id, f.id); assert.equal(b.draws.length, 1); assert.deepEqual(b.ink, []);
  const ink = [{ k: 'p', c: 1, w: 4.5, p: [10, 10, 20.5, 30] }, { k: 't', c: 0, x: 40, y: 50, s: 26, t: 'my note' }];
  assert.equal((await x.req('PATCH', `/boards/${b.id}`, { ink })).status, 200); assert.deepEqual((await x.req('GET', `/boards/${b.id}`)).json.ink, ink);
  assert.equal((await x.req('PATCH', `/boards/${b.id}`, { ink: [...ink, { k: 'p', p: ['x', 1] }] })).status, 400); assert.equal((await x.req('GET', `/boards/${b.id}`)).json.ink.length, 2);
  assert.equal((await x.req('PATCH', `/boards/${b.id}`, { folder: 999 })).status, 404);
  await x.req('DELETE', `/folders/${f.id}`); assert.equal((await x.req('GET', '/boards')).json[0].folder_id, null);
  await x.req('DELETE', `/boards/${b.id}`); assert.equal((await x.req('GET', `/boards/${b.id}`)).status, 404);
});
test('textbooks carry key words, reading links and ready questions, and search finds things everywhere', async (t) => {
  const x = await setup(t), c = (await x.req('GET', '/courses/biology-honors')).json;
  assert.ok(c.words.length >= 14); assert.ok(c.deck.length >= 8); assert.ok(c.chapters[0].refs.every((r) => /^https:/.test(r.url) && r.title && r.by));
  const find = async (q) => (await x.req('GET', `/search?q=${encodeURIComponent(q)}`)).json;
  assert.deepEqual(await find('  '), []);
  assert.ok((await find('mitosis')).some((r) => r.group === 'Key words' && r.to === '#/textbooks/biology/words'));
  assert.ok((await find('manana')).some((r) => r.title.startsWith('mañana')));
  assert.equal((await find('zzqx')).length, 0);
  const { id } = (await x.req('POST', '/notebooks', { title: 'Volcano club' })).json; await x.req('PATCH', `/notebooks/${id}`, { notes: 'The **caldera** formed after a huge eruption.' });
  const hit = await find('caldera eruption'); assert.ok(hit.some((r) => r.group === 'Your notes' && r.to === `#/n/${id}/notes` && !r.note.includes('*')));
  const at = (await find('photosynthesis')).find((r) => r.group === 'Textbook lessons'); assert.match(at.to, /^#\/textbooks\/[\w-]+\/\d+-\d+$/);
});
test('the daily mix keeps the best score, medals are counted, and key words become cards', async (t) => {
  const x = await setup(t), get = async (u) => (await x.req('GET', u)).json;
  const m = await get('/mix'); assert.equal(m.questions.length, 10); assert.equal(m.last, null);
  assert.deepEqual((await get('/milestones')).fresh, []);
  assert.equal((await x.req('POST', '/mix', { right: 11, total: 10 })).status, 400);
  await x.req('POST', '/mix', { right: 7, total: 10 }); assert.deepEqual((await x.req('POST', '/mix', { right: 4, total: 10 })).json.last, [7, 10]);
  assert.deepEqual((await get('/milestones')).fresh.map((f) => f.id), ['mixes-1']);
  const after = await get('/milestones'); assert.deepEqual(after.fresh, []); assert.ok(after.got['mixes-1']);
  assert.equal((await x.req('POST', '/courses/french/words')).status, 400);
  const { id } = (await x.req('POST', '/courses/french/start', {})).json, words = (await get('/courses/french')).words;
  assert.equal((await x.req('POST', '/courses/french/words')).json.added, words.length);
  assert.equal((await x.req('POST', '/courses/french/words')).json.added, 0);
  assert.equal((await get(`/notebooks/${id}`)).cards.length, words.length);
  const home = await get('/home'); assert.deepEqual(home.mix.last, [7, 10]); assert.ok(home.medals.next);
});

test('the homework planner keeps, changes and removes assignments', async (t) => {
  const x = await setup(t), get = async (u) => (await x.req('GET', u)).json;
  assert.deepEqual(await get('/tasks'), []);
  const [a] = (await x.req('POST', '/tasks', { title: ' Read chapter 4 ', about: 'Biology', due: '2020-01-02' })).json; assert.equal(a.title, 'Read chapter 4'); assert.equal(a.done, 0);
  for (const bad of [{ title: '  ' }, { title: 'x', due: '2026-02-30' }, { title: 'x'.repeat(201) }]) assert.equal((await x.req('POST', '/tasks', bad)).status, 400);
  assert.deepEqual((await get('/home')).due.map((d) => d.title), ['Read chapter 4']);
  const [b] = (await x.req('PATCH', `/tasks/${a.id}`, { done: true })).json; assert.ok(b.done > 0); assert.equal(b.about, 'Biology');
  assert.deepEqual((await get('/home')).due, []);
  assert.equal((await x.req('PATCH', `/tasks/${a.id}`, { done: false, due: '' })).json[0].due, '');
  assert.deepEqual((await x.req('DELETE', `/tasks/${a.id}`)).json, []); assert.equal((await x.req('DELETE', `/tasks/${a.id}`)).status, 404);
});

test('the final test of a textbook keeps the best score and earns a medal', async (t) => {
  const x = await setup(t), get = async (u) => (await x.req('GET', u)).json, c = await get('/courses/biology'), total = c.deck.length + c.asks.length; assert.equal(c.final, null); await get('/milestones');
  assert.equal((await x.req('POST', '/courses/biology/final', { right: total + 1, total })).status, 400); assert.equal((await x.req('POST', '/courses/biology/final', { right: 3, total: 3 })).status, 400); assert.equal((await x.req('POST', '/courses/nope/final', { right: 1, total })).status, 404);
  await x.req('POST', '/courses/biology/final', { right: 5, total }); assert.deepEqual((await get('/milestones')).fresh, []);
  await x.req('POST', '/courses/biology/final', { right: total - 1, total }); await x.req('POST', '/courses/biology/final', { right: 2, total });
  assert.deepEqual((await get('/courses/biology')).final.slice(0, 2), [total - 1, total]); assert.deepEqual((await get('/milestones')).fresh.map((f) => f.id), ['finals-1']);
});
test('exam prep is kept for each textbook, and bad values are refused', async (t) => {
  const x = await setup(t), get = async (u) => (await x.req('GET', u)).json, put = (body) => x.req('PUT', '/courses/biology/prep', body);
  assert.deepEqual((await get('/courses/biology')).prep, {});
  assert.equal((await put({ kind: 'midterm', units: [0, 1], date: '2027-01-20', check: { 0: [1, 2] }, best: [8, 10, 1] })).status, 200); await put({ kind: 'finals', units: [0, 1, 2, 3] });
  const got = (await get('/courses/biology')).prep; assert.deepEqual(got.midterm.units, [0, 1]); assert.deepEqual(got.midterm.check, { 0: [1, 2] }); assert.deepEqual(got.midterm.best.slice(0, 2), [8, 10]); assert.equal(got.finals.best, null);
  for (const bad of [{ kind: 'quiz', units: [0] }, { kind: 'midterm', units: [] }, { kind: 'midterm', units: [9] }, { kind: 'midterm', units: [0, 0] }, { kind: 'midterm', units: [0], date: '2027-02-30' }, { kind: 'midterm', units: [0], check: { 0: [3, 2] } }, { kind: 'midterm', units: [0], best: ['x', 2] }]) assert.equal((await put(bad)).status, 400, JSON.stringify(bad));
  const { id } = (await x.req('POST', '/courses/biology/start', {})).json, nb = await get('/notebooks/' + id); assert.deepEqual(nb.prep.midterm.units, [0, 1]); assert.equal(new Set(nb.sections.map((s) => s.chapter)).size, 4);
});
