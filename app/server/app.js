import { loadCourses, passagesOf } from './courses.js';
import { GOALS, dayKey, dayStart, nextDay, lastDays, streak, planToday, testPlan, readDate, daysBetween } from './study.js';
import { SITES, matcher, ideas } from './recommend.js';
import { goodDay, soon } from '../public/planner.js';
import { passed } from '../public/final.js';
import { dailyMix, earn, longestRun, nextMedal } from '../public/extras.js';
import { packNotebook, readNotebook, readTags } from './share.js';
import express from 'express';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { HOW_TO_MARK } from '../public/pictures.js';
import * as P from './prompts.js';
import { UserError, splitPassages, cleanQuestions, cleanCards, cleanOutline, cleanScript, cleanStep, cleanDraw, cleanInk, cleanTeachback, cleanGuide, sameAnswer, quickStart, objectStream, stepsText, schedule, youtubeId } from './lib.js';
import { extractFile } from './extract.js';
import { LANGUAGES } from './speech.js';
import { HOSTS } from './voice.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAX_CHARS = 400000;
const VENDOR = {
  'marked.js': 'marked/lib/marked.esm.js',
  'marked-katex.js': 'marked-katex-extension/lib/index.esm.js',
  'purify.js': 'dompurify/dist/purify.es.mjs',
};

// Only Cairn's own page may talk to the server (blocks DNS rebinding and cross-site posts). `linkOf` names the one private address,
// if the student set one up. Funnel is Tailscale's public mode, so anything that came through it is refused.
export const guard = (linkOf = () => null) => (req, res, next) => {
  const host = req.headers.host || '', link = linkOf();
  req.viaLink = Boolean(link) && host.toLowerCase() === link;
  if ((!req.viaLink && !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) || req.headers['tailscale-funnel-request']) return res.status(403).json({ error: 'Forbidden' });
  const { origin } = req.headers;
  if (origin && origin !== `${req.viaLink ? 'https' : 'http'}://${host.toLowerCase()}`) return res.status(403).json({ error: 'Forbidden' });
  if (req.headers['sec-fetch-site'] === 'cross-site' && req.path.startsWith('/api')) return res.status(403).json({ error: 'Forbidden' });
  res.set({
    'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'sha256-" + importMapHash() + "'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; media-src 'self' blob:; frame-src https://www.youtube-nocookie.com; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'",
  });
  next();
};

export function createApp({ db, ai, dataDir, now = Date.now, autoCards = false, sameSite = guard() }) {
  const media = path.join(dataDir, 'media');
  fs.mkdirSync(media, { recursive: true });
  const app = express();
  app.disable('x-powered-by');

  app.use(sameSite);

  for (const [name, file] of Object.entries(VENDOR)) {
    app.get(`/vendor/${name}`, (q, r) => r.type('text/javascript').sendFile(path.join(ROOT, 'node_modules', file), { dotfiles: 'allow' }));
  }
  app.use('/vendor/katex', express.static(path.join(ROOT, 'node_modules/katex/dist')));
  app.use('/vendor/display', express.static(path.join(ROOT, 'node_modules/@fontsource-variable/bricolage-grotesque')));
  app.use('/vendor/hand', express.static(path.join(ROOT, 'node_modules/@fontsource/kalam')));
  app.use('/vendor/body', express.static(path.join(ROOT, 'node_modules/@fontsource/atkinson-hyperlegible')));
  app.use(express.static(path.join(ROOT, 'public'), { extensions: ['html'], setHeaders: (r) => r.set('Cache-Control', 'no-cache') }));
  app.use('/api/import', express.json({ limit: '12mb' }));
  app.use(express.json({ limit: '4mb' }));

  const upload = multer({
    storage: multer.diskStorage({ destination: media, filename: (q, f, cb) => cb(null, crypto.randomUUID() + path.extname(f.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '').slice(0, 8)) }),
    limits: { fileSize: 500 * 1024 * 1024, files: 1 },
  });
  const unlink = (name) => name && fs.rmSync(path.join(media, path.basename(name)), { force: true });

  // The same slow job is never run twice at once (double click, second tab).
  const running = new Map();
  const once = (key, fn) => {
    if (!running.has(key)) running.set(key, Promise.resolve().then(fn).finally(() => running.delete(key)));
    return running.get(key);
  };

  const count = (v, allowed) => (allowed.includes(Number(v)) ? Number(v) : fail('Unsupported number.'));
  const book = (id) => db.get('SELECT * FROM notebooks WHERE id = ?', Number(id)) ?? fail('That notebook no longer exists.', 404);
  const source = (b, id) => db.get('SELECT * FROM sources WHERE id = ? AND notebook_id = ?', Number(id), Number(b)) ?? fail('That source no longer exists.', 404);
  function fail(message, status) { throw new UserError(message, status); }
  const text = (v, max, label) => {
    const s = typeof v === 'string' ? v.trim() : '';
    if (!s) fail(`${label} is empty.`);
    if (s.length > max) fail(`${label} is too long (limit ${max.toLocaleString('en')} characters).`);
    return s;
  };

  // Refuse, never trim: a silently shortened save is lost work.
  const sized = (s) => (s.length > MAX_CHARS ? fail(`That is too long to save (limit ${MAX_CHARS.toLocaleString('en')} characters). Nothing was changed.`, 413) : s);

  function material(b) {
    let rows = db.all('SELECT n, text FROM passages WHERE notebook_id = ? ORDER BY n', b.id);
    // A blank notebook has no sources, so its own notes are the material. They are not citable passages.
    const valid = new Set(rows.map((r) => r.n));
    if (!rows.length && b.notes.trim()) return { text: b.notes.slice(0, MAX_CHARS), valid };
    if (!rows.length) fail('Add and approve some material first, or write a few notes.');
    const joined = rows.map((r) => `[${r.n}] ${r.text}`).join('\n\n');
    if (joined.length > MAX_CHARS) fail('This notebook has more material than the AI can read at once. Split it into two notebooks.');
    return { text: joined, valid };
  }

  const parse = (r, ...keys) => { const o = { ...r }; for (const k of keys) o[k] = o[k] ? JSON.parse(o[k]) : null; return o; };
  const srcOut = (s) => ({ ...parse(s, 'parts'), media: Boolean(s.media), videoId: s.url ? youtubeId(s.url) : null });
  const voicing = new Map(); // episode id -> { line } while it is being voiced
  const epOut = (e) => { const o = parse(e, 'lines', 'starts'); return { ...o, audio: Boolean(o.audio), voicing: voicing.get(o.id) ?? null }; };
  // Correct answers stay on the server until the student has answered.
  const hide = (qs) => qs?.map(({ question, options }) => ({ question, options })) ?? null;
  const bundle = (id) => {
    const b = book(id), c = courses.get(b.course);
    return {
      ...b, tags: JSON.parse(b.tags), test: testOf(b), nextAt: pausedUntil(b), styles: P.styles, mistakes: missed(b.id), cardJob: cardJob(b.id),
      videos: c ? c.chapters.flatMap((x) => x.videos.map((v) => ({ ...v, chapter: x.title }))) : [],
      refs: c ? c.chapters.flatMap((x) => x.refs.map((v) => ({ ...v, chapter: x.title }))) : [], words: c?.words.length ?? 0, midterm: c?.midterm, prep: c ? (kept('preps') ?? {})[c.id] ?? {} : {},
      highlights: db.all('SELECT id, section_id, start, quote FROM highlights WHERE notebook_id = ? ORDER BY id', b.id),
      guides: db.all('SELECT * FROM guides WHERE notebook_id = ?', b.id).map((g) => guideOut(parse(g, 'lines', 'filled'))),
      sources: db.all('SELECT * FROM sources WHERE notebook_id = ? ORDER BY id', b.id).map(srcOut),
      passages: db.all('SELECT n, source_id, text FROM passages WHERE notebook_id = ? ORDER BY n', b.id),
      sections: db.all('SELECT * FROM sections WHERE notebook_id = ? ORDER BY position', b.id).map((s) => { const o = parse(s, 'checks'); return { ...o, checks: hide(o.checks) }; }),
      quizzes: db.all('SELECT * FROM quizzes WHERE notebook_id = ? ORDER BY id DESC', b.id).map((z) => { const o = parse(z, 'questions'); return { ...o, questions: hide(o.questions) }; }),
      cards: db.all('SELECT * FROM cards WHERE notebook_id = ? ORDER BY due, id', b.id),
      episodes: db.all('SELECT * FROM episodes WHERE notebook_id = ? ORDER BY id DESC', b.id).map(epOut),
      messages: db.all('SELECT id, role, content, board FROM messages WHERE notebook_id = ? ORDER BY id', b.id).map((x) => parse(x, 'board')),
    };
  };
  // Wrong answers are kept so they can be asked again. Only getting one right in a mistakes quiz clears it.
  const missed = (id) => db.get('SELECT COUNT(*) AS n FROM misses WHERE notebook_id = ?', id).n;
  const learnFrom = (id, questions, results, clears = false) => db.tx(() => questions.forEach((item, i) => {
    if (!results[i].right) db.run('INSERT INTO misses (notebook_id, question, item, at) VALUES (?, ?, ?, ?) ON CONFLICT (notebook_id, question) DO UPDATE SET times = times + 1, at = excluded.at', id, item.question, JSON.stringify(item), now());
    else if (clears) db.run('DELETE FROM misses WHERE notebook_id = ? AND question = ?', id, item.question);
  }));
  const shuffle = (list) => { for (let i = list.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [list[i], list[j]] = [list[j], list[i]]; } return list; };
  const mark = (questions, answers, blanksOk = false) => {
    if (!Array.isArray(answers) || answers.length !== questions.length || (!blanksOk && answers.includes(null))) fail('Answer every question first.');
    const results = questions.map((q, i) => ({ right: answers[i] === q.answer, answer: q.answer, why: q.why, passage: q.passage }));
    return { results, score: results.filter((r) => r.right).length, total: results.length };
  };

  const courses = loadCourses();
  // The blanks' answers stay on the server until they are checked.
  const guideOut = (g) => ({ ...g, lines: g.lines.map(({ answer, ...l }) => (answer ? { ...l, blank: true } : l)) });
  const doneToday = (b) => db.get('SELECT COUNT(*) AS n FROM sections WHERE notebook_id = ? AND done_at >= ?', b.id, dayStart(now())).n;
  const testOf = (b) => (b.test_date ? testPlan({ date: b.test_date, now: now(), doneToday: doneToday(b), left: db.all('SELECT title FROM sections WHERE notebook_id = ? AND done = 0 ORDER BY position', b.id).map((s) => s.title) }) : null);
  // With a daily pace set, new lessons pause until tomorrow so today's can settle. Everything else stays open.
  const pausedUntil = (b) => {
    if (!b.pace) return null;
    // A test can need more lessons a day than the usual pace; the plan wins.
    return doneToday(b) >= Math.max(b.pace, testOf(b)?.today ?? 0) && db.get('SELECT 1 FROM sections WHERE notebook_id = ? AND done = 0', b.id) ? nextDay(now()) : null;
  };
  const paced = (b, s) => { if (!s.done && pausedUntil(b)) fail('You have finished today’s lessons. The next one opens tomorrow. Review, games and the tutor are still open.', 423); };

  const api = express.Router();
  app.use('/api', api);

  api.get('/status', (q, r) => r.json({ ready: ai.ready, models: ai.models, video: Boolean(ai.models.video), localSpeech: Boolean(ai.localSpeech), languages: LANGUAGES, voices: Boolean(ai.perform), live: Boolean(ai.hear && ai.perform), hosts: { A: HOSTS.A.name, B: HOSTS.B.name }, free: Object.values(ai.models).filter(Boolean).some((m) => m.endsWith(':free')) }));

  api.get('/notebooks', (q, r) => r.json(db.all(`
    SELECT b.id, b.title, b.opened, b.folder_id, b.course, b.tags,
      (SELECT COUNT(*) FROM sections s WHERE s.notebook_id = b.id) AS sections,
      (SELECT COUNT(*) FROM sections s WHERE s.notebook_id = b.id AND done = 1) AS done,
      (SELECT COUNT(*) FROM cards c WHERE c.notebook_id = b.id AND due <= ?) AS due
    FROM notebooks b ORDER BY opened DESC`, now()).map((b) => ({ ...b, tags: JSON.parse(b.tags) }))));
  api.post('/notebooks', (q, r) => {
    const title = text(q.body.title || 'Untitled notebook', 200, 'The title');
    const goal = String(q.body.goal || '').trim().slice(0, 1000);
    const { lastInsertRowid } = db.run('INSERT INTO notebooks (title, goal, created, opened) VALUES (?, ?, ?, ?)', title, goal, now(), now());
    r.status(201).json(bundle(lastInsertRowid));
  });
  api.get('/notebooks/:id', (q, r) => {
    db.run('UPDATE notebooks SET opened = ? WHERE id = ?', now(), Number(q.params.id));
    r.json(bundle(q.params.id));
  });
  api.patch('/notebooks/:id', (q, r) => {
    const b = book(q.params.id);
    const title = q.body.title === undefined ? b.title : text(q.body.title, 200, 'The title');
    const notes = typeof q.body.notes === 'string' ? sized(q.body.notes) : b.notes;
    const folder = q.body.folder === undefined ? b.folder_id : q.body.folder === null ? null : folderOf(q.body.folder).id;
    const tags = q.body.tags === undefined ? b.tags : JSON.stringify(readTags(q.body.tags));
    const test = q.body.testDate === undefined ? b.test_date : readDate(q.body.testDate, now());
    if (test === undefined) fail('Pick a test date from today up to two years ahead.');
    db.run('UPDATE notebooks SET title = ?, notes = ?, folder_id = ?, pace = ?, tags = ?, test_date = ? WHERE id = ?', title, notes, folder, q.body.pace === undefined ? b.pace : count(q.body.pace, [0, 1, 2, 3]), tags, test, b.id);
    r.json({ ok: true });
  });
  api.delete('/notebooks/:id', (q, r) => {
    const b = book(q.params.id);
    if (q.query.ifEmpty && (b.notes || db.get('SELECT 1 FROM sources WHERE notebook_id = ?', b.id))) return r.json({ ok: false });
    const files = db.all('SELECT media FROM sources WHERE notebook_id = ? UNION ALL SELECT audio FROM episodes WHERE notebook_id = ?', b.id, b.id);
    db.run('DELETE FROM notebooks WHERE id = ?', b.id);
    files.forEach((f) => unlink(f.media));
    r.json({ ok: true });
  });

  // --- Sharing: a file the student sends themselves. Chats, progress, recordings and quiz results stay out of it ---
  api.get('/notebooks/:id/share', (q, r) => {
    const b = book(q.params.id), kind = q.query.as;
    if (!['all', 'cards', 'text'].includes(kind)) fail('Choose what to share.');
    const file = packNotebook(b, db, kind !== 'all');
    if (kind !== 'all' && !file.cards.length) fail('This notebook has no flashcards yet.');
    if (kind === 'all' && !file.notes.trim() && !file.sources.length && !file.cards.length) fail('This notebook has nothing to share yet.');
    const plain = (s) => s.replace(/\s+/g, ' ').trim();
    r.attachment(`${b.title.replace(/[^\p{L}\p{N} _-]+/gu, ' ').trim().slice(0, 80) || 'notebook'}${kind === 'all' ? '' : ' cards'}.${kind === 'text' ? 'txt' : 'cairn'}`);
    if (kind === 'text') r.type('text/plain').send(file.cards.map((c) => `${plain(c.front)}\t${plain(c.back)}`).join('\n'));
    else r.type('application/json').send(JSON.stringify(file));
  });
  api.post('/import', (q, r) => {
    const x = readNotebook(q.body, { max: MAX_CHARS, courses }), t = now();
    const id = db.tx(() => {
      const nid = db.run('INSERT INTO notebooks (title, notes, tags, course, passage_top, created, opened) VALUES (?, ?, ?, ?, ?, ?, ?)', x.title, x.notes, JSON.stringify(x.tags), x.course, x.top, t, t).lastInsertRowid;
      for (const s of x.sources) {
        const sid = db.run('INSERT INTO sources (notebook_id, kind, name, url, text, approved, created) VALUES (?, ?, ?, ?, ?, 1, ?)', nid, s.kind, s.name, s.url, s.text, t).lastInsertRowid;
        for (const p of s.passages) db.run('INSERT INTO passages (notebook_id, source_id, n, text) VALUES (?, ?, ?, ?)', nid, sid, p.n, p.text);
      }
      x.sections.forEach((s, i) => db.run('INSERT INTO sections (notebook_id, position, title, objective, chapter, body, checks) VALUES (?, ?, ?, ?, ?, ?, ?)', nid, i, s.title, s.objective, s.chapter, s.body, s.checks && JSON.stringify(s.checks)));
      for (const c of x.cards) db.run('INSERT INTO cards (notebook_id, front, back, passage, due) VALUES (?, ?, ?, ?, ?)', nid, c.front, c.back, c.passage, t);
      return nid;
    });
    r.status(201).json(bundle(id));
  });

  // --- Folders: deleting one keeps its notebooks ---
  const folderOf = (id) => db.get('SELECT * FROM folders WHERE id = ?', Number(id)) ?? fail('That folder no longer exists.', 404);
  api.get('/folders', (q, r) => r.json(db.all('SELECT * FROM folders ORDER BY name COLLATE NOCASE, id')));
  api.post('/folders', (q, r) => {
    const { lastInsertRowid } = db.run('INSERT INTO folders (name) VALUES (?)', text(q.body.name, 80, 'The folder name'));
    r.status(201).json(folderOf(lastInsertRowid));
  });
  api.patch('/folders/:fid', (q, r) => { db.run('UPDATE folders SET name = ? WHERE id = ?', text(q.body.name, 80, 'The folder name'), folderOf(q.params.fid).id); r.json(folderOf(q.params.fid)); });
  // --- Kept whiteboards: a lesson's drawings, with the student's own ink on top ---
  const board = (id) => db.get('SELECT * FROM boards WHERE id = ?', Number(id)) ?? fail('That whiteboard no longer exists.', 404);
  const boardOut = (x) => ({ ...x, draws: JSON.parse(x.draws), ink: JSON.parse(x.ink) });
  const inkOf = (v) => { const ink = cleanInk(v); if (!Array.isArray(v) || ink.length !== v.length) fail('Part of this drawing could not be saved.'); return JSON.stringify(ink); };
  const intoFolder = (v) => (v === null || v === undefined ? null : folderOf(v).id);
  api.get('/boards', (q, r) => r.json(db.all('SELECT id, folder_id, title, source, changed FROM boards ORDER BY changed DESC, id DESC')));
  api.get('/boards/:kid', (q, r) => r.json(boardOut(board(q.params.kid))));
  api.post('/boards', (q, r) => {
    const draws = (Array.isArray(q.body.draws) ? q.body.draws : []).slice(0, 60).map(cleanDraw).filter(Boolean), t = now();
    const { lastInsertRowid } = db.run('INSERT INTO boards (folder_id, title, source, draws, created, changed) VALUES (?, ?, ?, ?, ?, ?)', intoFolder(q.body.folder), text(q.body.title, 80, 'The name'), String(q.body.source ?? '').slice(0, 200), JSON.stringify(draws), t, t);
    r.status(201).json(boardOut(board(lastInsertRowid)));
  });
  api.patch('/boards/:kid', (q, r) => {
    const x = board(q.params.kid), title = q.body.title === undefined ? x.title : text(q.body.title, 80, 'The name'), folder = q.body.folder === undefined ? x.folder_id : intoFolder(q.body.folder), ink = q.body.ink === undefined ? x.ink : inkOf(q.body.ink);
    db.run('UPDATE boards SET title = ?, folder_id = ?, ink = ?, changed = ? WHERE id = ?', title, folder, ink, q.body.ink === undefined ? x.changed : now(), x.id);
    r.json({ ok: true });
  });
  api.delete('/boards/:kid', (q, r) => { db.run('DELETE FROM boards WHERE id = ?', board(q.params.kid).id); r.json({ ok: true }); });
  api.delete('/folders/:fid', (q, r) => { db.run('DELETE FROM folders WHERE id = ?', folderOf(q.params.fid).id); r.json({ ok: true }); });

  // --- Daily goal, streak and review ---
  const setting = (key) => db.get('SELECT value FROM settings WHERE key = ?', key)?.value ?? null;
  const goalNow = () => Number(setting('goal')) || 0;
  const today = () => db.get('SELECT * FROM study_days WHERE day = ?', dayKey(now())) ?? { seconds: 0, met: 0 };
  const dueCards = () => db.all('SELECT c.*, b.title AS notebook FROM cards c JOIN notebooks b ON b.id = c.notebook_id WHERE c.due <= ?', now())
    // Closest to being forgotten first: lateness counts for more when the gap was short.
    .sort((a, b) => (now() - b.due) / Math.max(1, b.interval) - (now() - a.due) / Math.max(1, a.interval));
  const studyOut = () => {
    const t = now(), goal = goalNow(), d = today(), met = new Set(db.all('SELECT day FROM study_days WHERE met = 1').map((x) => x.day));
    const list = db.all('SELECT * FROM notebooks ORDER BY opened DESC').map((b) => ({
      id: b.id, title: b.title, material: Boolean(b.notes.trim() || db.get('SELECT 1 FROM passages WHERE notebook_id = ?', b.id)),
      test: b.test_date ? daysBetween(t, b.test_date) : null,
      next: pausedUntil(b) ? null : db.get('SELECT title FROM sections WHERE notebook_id = ? AND done = 0 ORDER BY position', b.id)?.title,
    }));
    // The nearest test goes first; the sort keeps the rest in their order.
    const soon = (b) => (b.test >= 0 && b.test !== null ? b.test : Infinity), order = (a, b) => (soon(a) === soon(b) ? 0 : soon(a) - soon(b));
    list.sort(order);
    const tests = list.filter((b) => soon(b) < Infinity).map(({ id, title, test }) => ({ id, title, days: test }));
    const { n: due } = db.get('SELECT COUNT(*) AS n FROM cards WHERE due <= ?', t);
    return { goal, goals: GOALS, minutes: Math.floor(d.seconds / 60), met: Boolean(d.met), tests, streak: streak(met, t), due, week: lastDays(t, 7).map((day) => ({ day, met: met.has(day) })), plan: goal ? planToday(goal - d.seconds / 60, due, list) : [] };
  };
  const reckon = () => { const g = goalNow(); if (g) db.run('UPDATE study_days SET met = 1 WHERE day = ? AND seconds >= ?', dayKey(now()), g * 60); };
  api.get('/study', (q, r) => r.json(studyOut()));
  api.put('/study/goal', (q, r) => {
    db.run("INSERT INTO settings (key, value) VALUES ('goal', ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value", String(count(q.body.minutes, GOALS)));
    reckon();
    r.json(studyOut());
  });
  let ticked = 0;
  api.post('/study/time', (q, r) => {
    // Two open tabs must not count the same minute twice.
    const t = now(), seconds = Math.max(0, Math.min(Number(q.body.seconds) || 0, 60, ticked ? (t - ticked) / 1000 : 60)), was = today().met;
    ticked = t;
    const at = Number(q.body.notebook);
    if (at && db.get('SELECT 1 FROM notebooks WHERE id = ?', at)) db.run('INSERT INTO book_days (day, notebook_id, seconds) VALUES (?, ?, ?) ON CONFLICT (day, notebook_id) DO UPDATE SET seconds = seconds + excluded.seconds', dayKey(t), at, seconds);
    db.run('INSERT INTO study_days (day, seconds) VALUES (?, ?) ON CONFLICT (day) DO UPDATE SET seconds = seconds + excluded.seconds', dayKey(t), seconds);
    reckon();
    const s = studyOut();
    r.json({ ...s, justMet: s.met && !was });
  });
  // --- Homework planner ---
  const tasks = () => db.all('SELECT id, title, about, due, done FROM tasks ORDER BY id');
  const taskOf = (id) => db.get('SELECT * FROM tasks WHERE id = ?', Number(id)) ?? fail('That is no longer in your planner.', 404);
  const dueDay = (s) => (s === '' || goodDay(s) ? s : fail('Pick a real date.'));
  const aboutText = (s) => (String(s ?? '').trim() ? text(s, 80, 'The class name') : '');
  api.get('/tasks', (q, r) => r.json(tasks()));
  api.post('/tasks', (q, r) => {
    if (db.get('SELECT COUNT(*) AS n FROM tasks').n >= 1000) fail('Your planner is full. Remove some finished work first.');
    db.run('INSERT INTO tasks (title, about, due, created) VALUES (?, ?, ?, ?)', text(q.body.title, 200, 'The assignment'), aboutText(q.body.about), dueDay(q.body.due ?? ''), now()); r.json(tasks());
  });
  api.patch('/tasks/:tid', (q, r) => {
    const t = taskOf(q.params.tid), b = q.body;
    db.run('UPDATE tasks SET title = ?, about = ?, due = ?, done = ? WHERE id = ?', 'title' in b ? text(b.title, 200, 'The assignment') : t.title, 'about' in b ? aboutText(b.about) : t.about, 'due' in b ? dueDay(b.due) : t.due, 'done' in b ? (b.done ? t.done || now() : 0) : t.done, t.id); r.json(tasks());
  });
  api.delete('/tasks/:tid', (q, r) => { db.run('DELETE FROM tasks WHERE id = ?', taskOf(q.params.tid).id); r.json(tasks()); });
  // --- Daily mix and milestones ---
  const keepSetting = (key, value) => db.run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value', key, JSON.stringify(value));
  const kept = (key) => { try { return JSON.parse(setting(key)) ?? null; } catch { return null; } };
  const mixes = () => kept('mixes') ?? {}, finals = () => kept('finals') ?? {};
  const mixOut = () => { const day = dayKey(now()), mine = new Set(db.all('SELECT course FROM notebooks WHERE course IS NOT NULL').map((b) => courses.get(b.course)?.base ?? b.course)); return { day, last: mixes()[day] ?? null, questions: dailyMix([...courses.values()].filter((c) => !c.base && c.deck.length).map((c) => ({ id: c.id, title: c.title, deck: c.deck, mine: mine.has(c.id) })), day) }; };
  api.get('/mix', (q, r) => r.json(mixOut()));
  api.post('/mix', (q, r) => {
    const total = count(q.body.total, [mixOut().questions.length]), right = Number(q.body.right), day = dayKey(now()), all = mixes();
    if (!Number.isInteger(right) || right < 0 || right > total) fail('That score does not fit.');
    if (!all[day] || right > all[day][0]) { all[day] = [right, total]; keepSetting('mixes', all); }
    r.json({ last: all[day] });
  });
  const counts = () => {
    const n = (sql) => Object.values(db.get(sql))[0] ?? 0;
    return {
      lessons: n('SELECT COUNT(*) FROM sections WHERE done = 1'), minutes: Math.floor(n('SELECT SUM(seconds) FROM study_days') / 60), streak: longestRun(db.all('SELECT day FROM study_days WHERE met = 1').map((x) => x.day)),
      quizzes: n('SELECT COUNT(*) FROM attempts'), perfect: n('SELECT COUNT(*) FROM attempts WHERE score = total AND total >= 4'), cards: n('SELECT COUNT(*) FROM cards WHERE reps >= 2'), boards: n('SELECT COUNT(*) FROM boards'), mixes: Object.keys(mixes()).length, finals: Object.values(finals()).filter(([a, b]) => passed(a, b)).length,
      subjects: n('SELECT COUNT(DISTINCT course) FROM notebooks'), books: n('SELECT COUNT(*) FROM notebooks b WHERE course IS NOT NULL AND EXISTS (SELECT 1 FROM sections s WHERE s.notebook_id = b.id) AND NOT EXISTS (SELECT 1 FROM sections s WHERE s.notebook_id = b.id AND s.done = 0)'),
    };
  };
  api.get('/milestones', (q, r) => {
    // The first look back over old work is quiet; only medals earned after that are announced.
    const old = kept('medals'), got = old ?? {}, c = counts(), fresh = earn(got, c, now());
    if (!old || fresh.length) keepSetting('medals', got);
    r.json({ got, counts: c, next: nextMedal(got, c), fresh: old ? fresh : [] });
  });
  // --- Home page: what was left half done, what was open lately, and ideas for next time ---
  const closest = matcher(courses);
  // The last seven days, today included, next to the seven before them.
  const recap = (t) => {
    const days = lastDays(t, 14), from = days[7], start = new Date(`${from}T00:00`).getTime();
    const time = (a, z) => db.get('SELECT COALESCE(SUM(seconds), 0) AS s, COUNT(*) AS n FROM study_days WHERE day >= ? AND day <= ? AND seconds >= 60', a, z);
    const week = time(from, days[13]), before = time(days[0], days[6]);
    const lessons = db.get('SELECT COUNT(*) AS n FROM sections WHERE done_at >= ?', start).n, quiz = db.get('SELECT COUNT(*) AS n, SUM(score) AS score, SUM(total) AS total FROM attempts WHERE at >= ?', start);
    if (!week.n && !lessons && !quiz.n) return null;
    return {
      minutes: Math.round(week.s / 60), before: Math.round(before.s / 60), days: week.n, lessons, quizzes: quiz.n, percent: quiz.total ? Math.round((quiz.score / quiz.total) * 100) : null,
      top: db.get('SELECT b.id, b.title FROM book_days d JOIN notebooks b ON b.id = d.notebook_id WHERE d.day >= ? GROUP BY b.id HAVING SUM(d.seconds) >= 60 ORDER BY SUM(d.seconds) DESC', from) ?? null,
      mistakes: db.get('SELECT b.id, b.title, COUNT(*) AS n FROM misses m JOIN notebooks b ON b.id = m.notebook_id GROUP BY b.id ORDER BY n DESC') ?? null,
    };
  };
  // The one lesson to go back to, the lessons before it, what went wrong lately, and where the cards stand.
  const summary = (t) => {
    const lessons = db.all('SELECT s.id, s.title, s.done, b.id AS book, b.title AS notebook, COALESCE(s.done_at, s.started_at) AS at FROM sections s JOIN notebooks b ON b.id = s.notebook_id WHERE COALESCE(s.done_at, s.started_at) IS NOT NULL ORDER BY at DESC, s.position DESC LIMIT 5');
    const upNext = db.all('SELECT * FROM notebooks ORDER BY opened DESC').flatMap((b) => {
      const s = pausedUntil(b) ? null : db.get('SELECT id, title, objective, started_at FROM sections WHERE notebook_id = ? AND done = 0 ORDER BY position', b.id);
      const n = s && db.get('SELECT COUNT(*) AS total, COALESCE(SUM(done), 0) AS done FROM sections WHERE notebook_id = ?', b.id);
      return s ? [{ id: b.id, notebook: b.title, course: b.course, section: s.id, title: s.title, goal: s.objective, started: Boolean(s.started_at), done: n.done, total: n.total }] : [];
    });
    const resume = upNext.find((x) => x.started) ?? upNext[0] ?? null;
    const slips = db.all('SELECT b.id, b.title, COUNT(*) AS n FROM misses m JOIN notebooks b ON b.id = m.notebook_id GROUP BY b.id ORDER BY n DESC LIMIT 2').map((b) => ({ kind: 'quiz', title: `${b.n} mistake${b.n === 1 ? '' : 's'} in ${b.title}`, why: `Like: ${db.get('SELECT question FROM misses WHERE notebook_id = ? ORDER BY times DESC, at DESC', b.id).question}`, href: `#/n/${b.id}/quiz` }));
    const low = db.all("SELECT z.id, z.topic, z.best, z.questions, b.id AS book, b.title FROM quizzes z JOIN notebooks b ON b.id = z.notebook_id WHERE z.best IS NOT NULL AND z.kind IS NULL ORDER BY z.id DESC LIMIT 20").map((z) => ({ ...z, total: JSON.parse(z.questions).length })).filter((z) => z.best / z.total < 0.8).sort((a, b) => a.best / a.total - b.best / b.total).slice(0, 4 - slips.length).map((z) => ({ kind: 'topic', title: z.topic, why: `${z.best} of ${z.total} right in ${z.title}. Try it again.`, href: `#/n/${z.book}/quiz/${z.id}` }));
    const c = db.get('SELECT COUNT(*) AS total, COALESCE(SUM(due <= ?), 0) AS due, MIN(CASE WHEN due > ? THEN due END) AS next FROM cards', t, t);
    return { resume, lessons, better: [...slips, ...low], cards: c, learn: upNext.filter((x) => x !== resume).slice(0, 2) };
  };
  api.get('/home', (q, r) => {
    const t = now(), week = recap(t), sum = summary(t), has = (b) => db.get('SELECT 1 FROM passages WHERE notebook_id = ?', b.id) || b.notes.trim();
    const back = db.all('SELECT b.id, b.title AS notebook, b.course, s.title, s.started_at, (SELECT COUNT(*) FROM sections x WHERE x.notebook_id = b.id AND x.done = 1) AS done, (SELECT COUNT(*) FROM sections x WHERE x.notebook_id = b.id) AS total FROM sections s JOIN notebooks b ON b.id = s.notebook_id WHERE s.done = 0 AND s.started_at IS NOT NULL ORDER BY b.opened DESC LIMIT 4');
    const recent = db.all('SELECT id, title, course, opened FROM notebooks ORDER BY opened DESC LIMIT 6');
    // Studied most in the last two weeks; with no time counted yet, the one opened last.
    const since = lastDays(t, 14)[0];
    const top = db.all('SELECT b.*, (SELECT COALESCE(SUM(seconds), 0) FROM book_days d WHERE d.notebook_id = b.id AND d.day >= ?) AS spent FROM notebooks b ORDER BY spent DESC, opened DESC', since).find(has);
    const c0 = counts(), got = kept('medals') ?? {}, daily = { today: dayKey(t), due: soon(tasks(), dayKey(t)), mix: { last: mixes()[dayKey(t)] ?? null }, medals: { next: nextMedal(got, c0) } };
    if (!top) return r.json({ back, recent, week, ...sum, ...daily, next: null });
    const sections = db.all('SELECT title, done, done_at, started_at, chapter FROM sections WHERE notebook_id = ? ORDER BY position', top.id), next = sections.find((s) => !s.done);
    const own = courses.get(top.course), near = own ? null : closest(`${top.title} ${sections.map((s) => s.title).join(' ')} ${db.all('SELECT text FROM passages WHERE notebook_id = ? ORDER BY n LIMIT 12', top.id).map((p) => p.text).join(' ').slice(0, 9000)} ${top.notes.slice(0, 3000)}`);
    const c = own ?? near?.course, chapter = own ? own.chapters.find((x) => x.title === (next?.chapter ?? sections.at(-1)?.chapter)) : near?.chapter;
    const seen = new Set(db.all('SELECT video FROM guides').map((g) => g.video)), v = chapter?.videos.find((x) => !seen.has(x.id)) ?? chapter?.videos[0];
    const lastQuiz = db.all('SELECT id, topic, best, questions FROM quizzes WHERE notebook_id = ? AND best IS NOT NULL AND kind IS NULL ORDER BY id DESC LIMIT 8', top.id).map((z) => ({ id: z.id, topic: z.topic, best: z.best, total: JSON.parse(z.questions).length })).filter((z) => z.best / z.total < 0.8).sort((x, y) => x.best / x.total - y.best / y.total)[0];
    const sites = SITES[c?.base ?? c?.id] ?? [];
    r.json({ back, recent, week, ...sum, ...daily, next: { id: top.id, title: top.title, minutes: Math.round(top.spent / 60), ideas: ideas({
      id: top.id, material: true, weak: lastQuiz,
      due: db.get('SELECT COUNT(*) AS n FROM cards WHERE notebook_id = ? AND due <= ?', top.id, t).n, cards: db.get('SELECT COUNT(*) AS n FROM cards WHERE notebook_id = ?', top.id).n,
      next: next && !pausedUntil(top) ? { title: next.title, started: Boolean(next.started_at) } : null,
      lastDone: sections.filter((s) => s.done_at).sort((x, y) => y.done_at - x.done_at)[0]?.title,
      video: v ? { ...v, inside: own ? top.id : started(c.id) } : null,
      book: near ? { id: near.course.id, title: near.course.title, chapter: near.chapter.title } : null,
      site: sites.length ? sites[Number(dayKey(t).slice(-2)) % sites.length] : null,
    }) } });
  });
  api.get('/review', (q, r) => r.json(dueCards().slice(0, Math.max(8, Math.round(goalNow() * 2)))));

  // --- Textbooks ---
  const course = (id) => courses.get(id) ?? fail('That textbook does not exist.', 404);
  const started = (id) => db.get('SELECT id FROM notebooks WHERE course = ? ORDER BY opened DESC', id)?.id ?? null;
  // Search looks through textbooks, key words, lessons, notes, cards and whiteboards. Every word typed must appear.
  api.get('/search', (q, r) => {
    const flat = (s) => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(), need = flat(q.query.q).split(/\s+/).filter(Boolean).slice(0, 8);
    if (!need.length) return r.json([]);
    const out = [], has = (s) => { const f = flat(s); return need.every((w) => f.includes(w)); };
    const add = (group, title, note, to) => { if (out.filter((x) => x.group === group).length < 6) out.push({ group, title, note, to }); };
    const near = (s) => { const plain = s.replace(/[*_#`>$]|\\[a-z]+/g, '').replace(/\s+/g, ' '), i = Math.max(0, flat(plain).indexOf(need[0]) - 50); return `${i ? '…' : ''}${plain.slice(i, i + 150)}${plain.length > i + 150 ? '…' : ''}`; };
    const books = db.all('SELECT id, title, notes FROM notebooks ORDER BY opened DESC'), name = new Map(books.map((b) => [b.id, b.title]));
    for (const b of books) { if (has(b.title)) add('Your notebooks', b.title, 'Notebook', `#/n/${b.id}/route`); if (has(b.notes)) add('Your notes', b.title, near(b.notes), `#/n/${b.id}/notes`); }
    const parts = db.all('SELECT id, notebook_id, title, objective, body FROM sections ORDER BY notebook_id DESC, position');
    for (const s of parts) if (has(s.title)) add('Your lessons', s.title, name.get(s.notebook_id), `#/n/${s.notebook_id}/route/${s.id}`);
    for (const s of parts) if (!has(s.title) && has(s.body)) add('Your lessons', s.title, near(s.body), `#/n/${s.notebook_id}/route/${s.id}`);
    for (const c of db.all('SELECT notebook_id, front, back FROM cards ORDER BY id DESC')) if (has(`${c.front} ${c.back}`)) add('Your flashcards', c.front, c.back, `#/n/${c.notebook_id}/cards`);
    for (const b of db.all('SELECT id, title, source FROM boards ORDER BY changed DESC')) if (has(`${b.title} ${b.source}`)) add('Your whiteboards', b.title, b.source, `board:${b.id}`);
    const own = [...courses.values()].filter((c) => !c.base);
    for (const c of courses.values()) if (has(c.title)) add('Textbooks', c.title, c.blurb, `#/textbooks/${c.id}`);
    for (const c of own) for (const [w, m] of c.words) if (has(w)) add('Key words', w, `${m} · ${c.title}`, `#/textbooks/${c.id}/words`);
    const lessons = [...courses.values()].flatMap((c) => c.chapters.flatMap((x, i) => x.sections.map((s, j) => ({ c, s, to: `#/textbooks/${c.id}/${i}-${j}` }))).filter((x) => !c.base || x.s.honors));
    for (const { c, s, to } of lessons) if (has(s.title)) add('Textbook lessons', s.title, c.title, to);
    const seen = {}; // at most two a textbook, so one subject does not fill the list
    for (const { c, s, to } of lessons) if (!has(s.title) && has(s.text) && (seen[c.id] = (seen[c.id] ?? 0) + 1) < 3) add('Textbook lessons', s.title, `${c.title}: ${near(s.text)}`, to);
    r.json(out);
  });
  api.get('/courses', (q, r) => r.json([...courses.values()].map((c) => ({ id: c.id, title: c.title, group: c.group, level: c.level, blurb: c.blurb, base: c.base ?? null, notebook: started(c.id), done: db.get('SELECT COUNT(*) AS n FROM sections WHERE done = 1 AND notebook_id = ?', started(c.id) ?? 0).n, chapters: c.chapters.length, lessons: c.chapters.reduce((n, x) => n + x.sections.length, 0) }))));
  api.get('/courses/:cid', (q, r) => { const c = course(q.params.cid); r.json({ ...c, notebook: started(c.id), final: finals()[c.id] ?? null, prep: (kept('preps') ?? {})[c.id] ?? {} }); });
  // Midterm and finals prep: the units picked, the exam date, how each unit went and the best practice exam.
  api.put('/courses/:cid/prep', (q, r) => {
    const c = course(q.params.cid), { kind, units, date = '', check = {}, best = null } = q.body, all = kept('preps') ?? {}, unit = (u) => Number.isInteger(u) && u >= 0 && u < c.chapters.length, part = (x) => Array.isArray(x) && Number.isInteger(x[0]) && Number.isInteger(x[1]) && x[0] >= 0 && x[0] <= x[1] && x[1] <= 500;
    if (!['midterm', 'finals'].includes(kind) || !Array.isArray(units) || !units.length || !units.every(unit) || new Set(units).size !== units.length) fail('Pick at least one unit.');
    if (date !== '' && !goodDay(date)) fail('That date does not work.');
    if (!check || typeof check !== 'object' || !Object.entries(check).every(([u, x]) => unit(Number(u)) && part(x)) || (best !== null && !part(best))) fail('That score does not fit.');
    (all[c.id] ??= {})[kind] = { units, date, check: Object.fromEntries(Object.entries(check).map(([u, x]) => [u, x.slice(0, 2)])), best: best && [best[0], best[1], now()] }; keepSetting('preps', all); r.json(all[c.id]);
  });
  // The best score in the final test of each textbook.
  api.post('/courses/:cid/final', (q, r) => {
    const c = course(q.params.cid), total = count(q.body.total, [c.deck.length + c.asks.length]), right = Number(q.body.right), all = finals();
    if (!Number.isInteger(right) || right < 0 || right > total) fail('That score does not fit.');
    if (!all[c.id] || right > all[c.id][0]) { all[c.id] = [right, total, now()]; keepSetting('finals', all); }
    r.json({ best: all[c.id] });
  });
  // The key words of a started textbook become flashcards. Words already there are left alone.
  api.post('/courses/:cid/words', (q, r) => {
    const c = course(q.params.cid), nid = started(c.id) ?? fail('Start this course first.'), have = new Set(db.all('SELECT front FROM cards WHERE notebook_id = ?', nid).map((x) => x.front)), add = c.words.filter(([w]) => !have.has(w));
    db.tx(() => add.forEach(([w, m]) => db.run('INSERT INTO cards (notebook_id, front, back, due) VALUES (?, ?, ?, ?)', nid, w, m, now())));
    r.status(201).json({ added: add.length, notebook: nid });
  });
  api.post('/courses/:cid/start', (q, r) => {
    const c = course(q.params.cid), pace = count(q.body.pace ?? 0, [0, 1, 2, 3]), have = started(c.id);
    if (have) return r.json({ id: have });
    const id = db.tx(() => {
      const t = now(), nid = Number(db.run('INSERT INTO notebooks (title, course, pace, created, opened) VALUES (?, ?, ?, ?, ?)', c.title, c.id, pace, t, t).lastInsertRowid);
      let n = 0, at = 0;
      for (const x of c.chapters) {
        const pieces = x.sections.flatMap(passagesOf);
        const sid = db.run("INSERT INTO sources (notebook_id, kind, name, text, approved, created) VALUES (?, 'textbook', ?, ?, 1, ?)", nid, x.title, pieces.join('\n\n'), t).lastInsertRowid;
        for (const p of pieces) db.run('INSERT INTO passages (notebook_id, source_id, n, text) VALUES (?, ?, ?, ?)', nid, sid, ++n, p);
        for (const s of x.sections) db.run('INSERT INTO sections (notebook_id, position, title, objective, chapter) VALUES (?, ?, ?, ?, ?)', nid, at++, s.title, s.objective, x.title);
      }
      db.run('UPDATE notebooks SET passage_top = ? WHERE id = ?', n, nid);
      return nid;
    });
    r.status(201).json({ id });
  });

  // --- Say it another way, explain it back, guided notes ---
  api.post('/notebooks/:id/reword', async (q, r) => {
    const b = book(q.params.id), said = text(q.body.text, 12000, 'The explanation'), { style } = q.body;
    if (!P.styles.includes(style)) fail('Unknown style.');
    r.json({ text: await ai.text(P.reword(material(b).text, said, style)) });
  });
  // --- Highlights, and small AI edits to a selected part ---
  api.post('/notebooks/:id/highlights', (q, r) => {
    const b = book(q.params.id), quote = typeof q.body.quote === 'string' ? q.body.quote : '', start = Number(q.body.start);
    if (!quote.trim() || quote.length > 5000 || !Number.isInteger(start) || start < 0) fail('That part cannot be highlighted.');
    const sid = q.body.section == null ? null : ownSection(b, q.body.section).id;
    if (db.get('SELECT COUNT(*) AS n FROM highlights WHERE notebook_id = ?', b.id).n >= 2000) fail('This notebook has too many highlights. Remove some first.');
    const { lastInsertRowid } = db.run('INSERT INTO highlights (notebook_id, section_id, start, quote, created) VALUES (?, ?, ?, ?, ?)', b.id, sid, start, quote, now());
    r.status(201).json(db.get('SELECT id, section_id, start, quote FROM highlights WHERE id = ?', lastInsertRowid));
  });
  api.delete('/notebooks/:id/highlights/:hid', (q, r) => { db.run('DELETE FROM highlights WHERE id = ? AND notebook_id = ?', Number(q.params.hid), book(q.params.id).id); r.json({ ok: true }); });
  api.post('/notebooks/:id/revise', async (q, r) => {
    const b = book(q.params.id), block = text(q.body.block, 12000, 'That part'), picked = text(q.body.picked, 2000, 'The selection'), { how } = q.body;
    if (!['revise', 'more'].includes(how)) fail('Unknown change.');
    const said = (await ai.text(P.revise(material(b).text, block, picked, how))).trim().replace(/^```(?:markdown|md)?\n([\s\S]*?)\n```$/, '$1').replace(/^<block>\s*|\s*<\/block>$/g, '').trim();
    r.json({ text: said || fail('Nothing came back. Try again.', 502) });
  });
  const ownSection = (b, id) => db.get('SELECT * FROM sections WHERE id = ? AND notebook_id = ?', Number(id), b.id) ?? fail('That section no longer exists.', 404);
  api.patch('/notebooks/:id/sections/:sid', (q, r) => {
    const s = ownSection(book(q.params.id), q.params.sid), body = text(q.body.body, 40000, 'The lesson');
    if (!s.body || q.body.was !== s.body) fail('This lesson has changed since you opened it. Reload the page and try again.', 409);
    db.run('UPDATE sections SET body = ? WHERE id = ?', body, s.id);
    r.json({ body });
  });
  api.post('/notebooks/:id/teachback', async (q, r) => {
    const b = book(q.params.id), said = text(q.body.text, 12000, 'Your explanation'), m = material(b);
    r.json(await ai.json(P.teachback(m.text, String(q.body.topic || '').slice(0, 200), said), (raw) => cleanTeachback(raw, m.valid)));
  });
  api.post('/notebooks/:id/guides', async (q, r) => {
    const b = book(q.params.id), vid = String(q.body.video || '');
    const chapter = courses.get(b.course)?.chapters.find((c) => c.videos.some((v) => v.id === vid));
    const src = db.all('SELECT * FROM sources WHERE notebook_id = ? AND approved = 1', b.id).find((s) => (chapter ? s.name === chapter.title : s.url && youtubeId(s.url) === vid)) ?? fail('Approve the text for this video first.');
    const rows = db.all('SELECT n, text FROM passages WHERE source_id = ? ORDER BY n', src.id);
    if (!rows.length) fail('Approve the text for this video first.');
    if (!db.get('SELECT 1 FROM guides WHERE notebook_id = ? AND video = ?', b.id, vid)) {
      const title = chapter?.videos.find((v) => v.id === vid).title ?? src.name;
      await once(`guide:${b.id}:${vid}`, async () => {
        const lines = await ai.json(P.guide(rows.map((x) => `[${x.n}] ${x.text}`).join('\n\n').slice(0, MAX_CHARS), title), (raw) => cleanGuide(raw, new Set(rows.map((x) => x.n))));
        book(b.id);
        db.run('INSERT OR IGNORE INTO guides (notebook_id, video, lines) VALUES (?, ?, ?)', b.id, vid, JSON.stringify(lines));
      });
    }
    r.status(201).json(bundle(b.id));
  });
  api.put('/notebooks/:id/guides/:gid', (q, r) => {
    const g = db.get('SELECT * FROM guides WHERE id = ? AND notebook_id = ?', Number(q.params.gid), Number(q.params.id)) ?? fail('Those guided notes no longer exist.', 404);
    const lines = JSON.parse(g.lines), filled = lines.map((l, i) => String(q.body.filled?.[i] ?? '').slice(0, 200));
    db.run('UPDATE guides SET filled = ? WHERE id = ?', JSON.stringify(filled), g.id);
    r.json({ results: q.body.check ? lines.map((l, i) => (l.answer ? { right: sameAnswer(filled[i], l.answer), answer: q.body.reveal ? l.answer : undefined } : null)) : null });
  });

  // --- Sources: always saved as drafts first ---
  const addSource = (b, s) => {
    book(b.id);
    const { lastInsertRowid } = db.run('INSERT INTO sources (notebook_id, kind, name, url, media, mime, text, parts, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      b.id, s.kind, s.name.slice(0, 200), s.url ?? null, s.media ?? null, s.mime ?? null, s.text ?? '', s.parts ? JSON.stringify(s.parts) : null, now());
    return srcOut(source(b.id, lastInsertRowid));
  };
  api.post('/notebooks/:id/sources/text', (q, r) => {
    r.status(201).json(addSource(book(q.params.id), { kind: 'text', name: String(q.body.name || 'Pasted text'), text: text(q.body.text, MAX_CHARS, 'The text') }));
  });
  api.post('/notebooks/:id/sources/topic', async (q, r) => {
    const b = book(q.params.id), goal = text(q.body.goal, 1000, 'The topic');
    const draft = await once(`topic:${b.id}:${goal}`, () => ai.text(P.primer(goal)));
    r.status(201).json(addSource(b, { kind: 'topic', name: 'AI-written primer', text: draft }));
  });
  api.post('/notebooks/:id/sources/youtube', async (q, r) => {
    const b = book(q.params.id), vid = youtubeId(q.body.url);
    if (!vid) fail('That does not look like a YouTube video link.');
    const url = `https://www.youtube.com/watch?v=${vid}`;
    const draft = ai.models.video ? await once(`video:${b.id}:${vid}`, () => ai.video(url, P.videoNotes)) : '';
    r.status(201).json(addSource(b, { kind: 'youtube', name: 'YouTube video', url, text: draft }));
  });
  api.post('/notebooks/:id/sources/file', upload.single('file'), async (q, r) => {
    if (!q.file) fail('No file was received.');
    let keep = false;
    try {
      const b = book(q.params.id);
      // Browsers send file names as UTF-8, which multer reads as latin1.
      const name = Buffer.from(q.file.originalname, 'latin1').toString('utf8');
      if (/^(audio|video)\//.test(q.file.mimetype)) {
        keep = true;
        return r.status(201).json(addSource(b, { kind: 'audio', name, media: q.file.filename, mime: q.file.mimetype, parts: [] }));
      }
      const body = await extractFile(q.file.path, name);
      if (body.length > MAX_CHARS) fail('This file has too much text for one source. Split it into parts.');
      r.status(201).json(addSource(b, { kind: 'file', name, text: body }));
    } finally { if (!keep) unlink(q.file.filename); }
  });
  api.get('/notebooks/:id/sources/:sid/media', (q, r) => {
    const s = source(q.params.id, q.params.sid);
    if (!s.media) fail('This source has no recording.', 404);
    r.type(/^(audio|video)\/[\w.+-]+$/.test(s.mime) ? s.mime : 'application/octet-stream');
    r.sendFile(path.join(media, s.media), { dotfiles: 'allow' });
  });
  // The page cuts long recordings into WAV parts, so one failed part can be retried on its own.
  api.post('/notebooks/:id/sources/:sid/part/:i/:total', express.raw({ type: 'audio/wav', limit: '16mb' }), async (q, r) => {
    const s = source(q.params.id, q.params.sid), i = Number(q.params.i), total = Number(q.params.total);
    if (s.approved) fail('This source is already approved.');
    if (!Number.isInteger(i) || !Number.isInteger(total) || i < 0 || i >= total || total > 200) fail('Bad recording part.');
    if (!Buffer.isBuffer(q.body) || q.body.length < 45) fail('That recording part is empty.');
    const lang = Object.hasOwn(LANGUAGES, q.query.lang ?? 'en') ? (q.query.lang ?? 'en') : fail('That language is not supported.');
    const said = await once(`part:${s.id}:${i}`, () => ai.transcribe(q.body, lang));
    const fresh = srcOut(source(q.params.id, s.id));
    const parts = Array.from({ length: total }, (_, k) => fresh.parts?.[k] ?? null);
    const words = said === '[no speech]' ? '' : said;
    // Fill the gap for this part in the current text, so corrections the student already made survive a retry.
    const gap = (k) => `[Part ${k + 1} is not transcribed yet]`;
    let full = fresh.text;
    if (!fresh.parts?.length) full = [full, ...parts.map((_, k) => gap(k))].filter(Boolean).join('\n\n');
    if (parts[i] === null) full = full.includes(gap(i)) ? full.replace(gap(i), () => words) : `${full}\n\n${words}`;
    parts[i] = words;
    db.run('UPDATE sources SET parts = ?, text = ? WHERE id = ?', JSON.stringify(parts), full.replace(/\n{3,}/g, '\n\n').trim(), s.id);
    r.json(srcOut(source(q.params.id, s.id)));
  });
  api.put('/notebooks/:id/sources/:sid', (q, r) => {
    const b = book(q.params.id), s = source(b.id, q.params.sid);
    const name = text(q.body.name ?? s.name, 200, 'The name');
    const body = q.body.approve ? text(q.body.text, MAX_CHARS, 'The text') : sized(String(q.body.text ?? s.text));
    if (s.approved && !q.body.approve && body !== s.text) fail('Changes to a source in use must be approved.', 409);
    db.tx(() => {
      const changed = body !== s.text || !s.approved;
      db.run('UPDATE sources SET name = ?, text = ?, approved = ? WHERE id = ?', name, body, q.body.approve || s.approved ? 1 : 0, s.id);
      if ((q.body.approve || s.approved) && changed) {
        // Numbers only ever go up, so an old citation can never point at new, unrelated text.
        const { top } = db.get('SELECT passage_top AS top FROM notebooks WHERE id = ?', b.id);
        const pieces = splitPassages(body);
        db.run('UPDATE notebooks SET passage_top = ? WHERE id = ?', top + pieces.length, b.id);
        db.run('DELETE FROM passages WHERE source_id = ?', s.id);
        pieces.forEach((t, i) => db.run('INSERT INTO passages (notebook_id, source_id, n, text) VALUES (?, ?, ?, ?)', b.id, s.id, top + i + 1, t));
      }
    });
    if (q.body.approve && !s.approved) autoCardsFor(b, s.id);
    r.json(bundle(b.id));
  });
  api.delete('/notebooks/:id/sources/:sid', (q, r) => {
    const s = source(q.params.id, q.params.sid);
    db.run('DELETE FROM sources WHERE id = ?', s.id);
    unlink(s.media);
    r.json(bundle(q.params.id));
  });

  // --- Notes and lessons ---
  api.post('/notebooks/:id/notes', async (q, r) => {
    const b = book(q.params.id), m = material(b);
    if (!m.valid.size) fail('Add and approve some material first. Your own notes are left as they are.');
    const notes = await once(`notes:${b.id}`, () => ai.text(P.notes(m.text, b.goal)));
    const { changes } = db.run('UPDATE notebooks SET notes = ? WHERE id = ? AND notes = ?', notes, b.id, b.notes);
    if (!changes) fail('Your notes changed while the AI was writing, so yours were kept.', 409);
    r.json({ notes });
  });
  api.post('/notebooks/:id/route', async (q, r) => {
    const b = book(q.params.id), m = material(b);
    await once(`route:${b.id}`, async () => {
      const o = await ai.json(P.outline(m.text, b.goal), cleanOutline);
      book(b.id);
      db.tx(() => {
        db.run('DELETE FROM sections WHERE notebook_id = ?', b.id);
        o.sections.forEach((s, i) => db.run('INSERT INTO sections (notebook_id, position, title, objective) VALUES (?, ?, ?, ?)', b.id, i, s.title, s.objective));
        if (o.title) db.run("UPDATE notebooks SET title = ? WHERE id = ? AND title = 'Untitled notebook'", o.title, b.id);
      });
    });
    r.json(bundle(b.id));
  });
  const section = (b, sid) => {
    const all = db.all('SELECT * FROM sections WHERE notebook_id = ? ORDER BY position', b.id);
    const s = all.find((x) => x.id === Number(sid)) ?? fail('That section no longer exists.', 404);
    if (all.some((x) => x.position < s.position && !x.done)) fail('Finish the earlier sections first.', 409);
    return { s, all };
  };
  const begun = (s) => db.run('UPDATE sections SET started_at = COALESCE(started_at, ?) WHERE id = ? AND done = 0', now(), s.id);
  const writeLesson = async (b, s, all) => {
    if (s.body) return;
    const m = material(b);
    await once(`section:${s.id}`, async () => {
      const out = await ai.json(P.lesson(m.text, s, all), (raw) => {
        const checks = cleanQuestions(raw, m.valid);
        if (typeof raw?.body !== 'string' || !raw.body.trim() || !checks.length) throw new Error('Incomplete lesson');
        // The page already shows the section title.
        return { body: raw.body.trim().replace(/^#{1,3} .*\n+/, ''), checks };
      });
      db.run('UPDATE sections SET body = ?, checks = ? WHERE id = ?', out.body, JSON.stringify(out.checks), s.id);
    });
  };
  api.post('/notebooks/:id/sections/:sid/open', async (q, r) => {
    const b = book(q.params.id), { s, all } = section(b, q.params.sid);
    paced(b, s);
    await writeLesson(b, s, all);
    begun(s);
    r.json(bundle(b.id));
  });
  api.post('/notebooks/:id/sections/:sid/check', (q, r) => {
    const b = book(q.params.id), { s } = section(b, q.params.sid);
    if (!s.checks) fail('Open the section first.');
    paced(b, s);
    const asked = JSON.parse(s.checks), out = mark(asked, q.body.answers);
    learnFrom(b.id, asked, out.results);
    const passed = out.score === out.total;
    if (passed && !s.done) {
      // Finishing a lesson turns its questions into cards, first due tomorrow and then at growing gaps.
      db.tx(() => {
        db.run('UPDATE sections SET done = 1, done_at = ? WHERE id = ?', now(), s.id);
        for (const c of JSON.parse(s.checks)) if (!db.get('SELECT 1 FROM cards WHERE notebook_id = ? AND front = ?', b.id, c.question)) db.run('INSERT INTO cards (notebook_id, section_id, front, back, passage, interval, reps, due) VALUES (?, ?, ?, ?, ?, 1, 1, ?)', b.id, s.id, c.question, c.options[c.answer], c.passage, nextDay(now()));
      });
    }
    // A miss shows which questions were wrong, and why, but not the answer, so a retry still means something.
    if (!passed) out.results = out.results.map((x) => (x.right ? x : { right: false, passage: x.passage }));
    r.json({ ...out, passed, mistakes: missed(b.id), nextAt: pausedUntil(b) });
  });

  // --- Quizzes and cards ---
  api.post('/notebooks/:id/quizzes', async (q, r) => {
    const exam = Boolean(q.body.exam), minutes = exam ? { 10: 10, 20: 20, 30: 30 }[q.body.count] : null;
    const b = book(q.params.id), n = count(q.body.count, exam ? [10, 20, 30] : [5, 10, 15]), topic = String(q.body.topic || '').trim().slice(0, 200);
    // A unit is one chapter of the route; without one, the exam covers everything.
    const unit = exam && q.body.unit ? String(q.body.unit) : null;
    if (unit && !db.get('SELECT 1 FROM sections WHERE notebook_id = ? AND chapter = ?', b.id, unit)) fail('That unit is not in this notebook.');
    const m = material(b);
    const write = (about, k) => ai.json(P.quiz(m.text, about, k), (raw) => {
      const list = cleanQuestions(raw, m.valid).slice(0, k);
      if (list.length < Math.min(3, k)) throw new Error('Too few questions');
      return list;
    });
    // An exam covers the whole route: its sections are shared out over batches of ten questions.
    const titles = db.all('SELECT title, chapter FROM sections WHERE notebook_id = ? ORDER BY position', b.id).filter((s) => !unit || s.chapter === unit).map((s) => s.title), batches = n / 10;
    const questions = await once(`quiz:${b.id}:${n}:${topic}:${exam}:${unit}`, async () => {
      if (!exam) return write(topic, n);
      const parts = await Promise.all(Array.from({ length: batches }, (_, i) => write((titles.length < batches ? titles : titles.filter((_, k) => k % batches === i)).join('; '), 10)));
      const seen = new Set(), all = parts.flat().filter((x) => !seen.has(x.question) && seen.add(x.question));
      return shuffle(all);
    });
    book(b.id);
    const { lastInsertRowid } = db.run('INSERT INTO quizzes (notebook_id, topic, questions, minutes, created) VALUES (?, ?, ?, ?, ?)', b.id, exam ? (unit ? `Unit test: ${unit}` : 'Mock exam') : topic || 'Everything', JSON.stringify(questions), minutes, now());
    r.status(201).json({ id: Number(lastInsertRowid) });
  });
  // No AI here: these are the student's own missed questions, with the options in a new order.
  api.post('/notebooks/:id/mistakes', (q, r) => {
    const b = book(q.params.id), items = db.all('SELECT item FROM misses WHERE notebook_id = ? ORDER BY times DESC, at LIMIT 10', b.id).map((x) => JSON.parse(x.item));
    if (!items.length) fail('No mistakes to go over. Nice work.');
    const questions = shuffle(items.map((x) => { const right = x.options[x.answer], options = shuffle([...x.options]); return { ...x, options, answer: options.indexOf(right) }; }));
    const id = db.tx(() => {
      db.run("DELETE FROM quizzes WHERE notebook_id = ? AND kind = 'mistakes' AND best IS NULL", b.id);
      return Number(db.run("INSERT INTO quizzes (notebook_id, topic, questions, kind, created) VALUES (?, 'Your mistakes', ?, 'mistakes', ?)", b.id, JSON.stringify(questions), now()).lastInsertRowid);
    });
    r.status(201).json({ id });
  });
  api.post('/notebooks/:id/quizzes/:zid/attempt', (q, r) => {
    const z = db.get('SELECT * FROM quizzes WHERE id = ? AND notebook_id = ?', Number(q.params.zid), Number(q.params.id)) ?? fail('That quiz no longer exists.', 404);
    const asked = JSON.parse(z.questions), out = mark(asked, q.body.answers, Boolean(z.minutes));
    learnFrom(z.notebook_id, asked, out.results, z.kind === 'mistakes');
    db.run('INSERT INTO attempts (notebook_id, score, total, at) VALUES (?, ?, ?, ?)', z.notebook_id, out.score, out.total, now());
    db.run('UPDATE quizzes SET best = MAX(COALESCE(best, 0), ?) WHERE id = ?', out.score, z.id);
    r.json({ ...out, mistakes: missed(z.notebook_id) });
  });
  const makeCards = async (b, m, n, focus = '') => {
    const have = () => db.all('SELECT front FROM cards WHERE notebook_id = ?', b.id).map((c) => c.front), old = have();
    const made = await ai.json(P.cards(m.text, focus, n, old.slice(-150)), (raw) => {
      const list = cleanCards(raw, m.valid, old).slice(0, n);
      if (!list.length) throw new Error('No new cards');
      return list;
    });
    book(b.id);
    // Another set may have been written meanwhile.
    const taken = new Set(have()), fresh = made.filter((c) => !taken.has(c.front));
    db.tx(() => fresh.forEach((c) => db.run('INSERT INTO cards (notebook_id, front, back, passage, due) VALUES (?, ?, ?, ?, ?)', b.id, c.front, c.back, c.passage, now())));
    return fresh.length;
  };
  // Every newly approved source gets its own set of cards in the background, from that source alone.
  const cardJobs = new Map();
  const cardJob = (id) => { const j = cardJobs.get(id); return j ? { busy: j.busy > 0, error: j.error, made: j.made } : null; };
  const autoCardsFor = async (b, sid) => {
    const rows = db.all('SELECT n, text FROM passages WHERE source_id = ? ORDER BY n', sid);
    if (!autoCards || !ai.ready || !rows.length) return;
    const last = cardJobs.get(b.id), j = last?.busy ? last : { busy: 0, error: null, made: 0 };
    cardJobs.set(b.id, j); j.busy++;
    const words = rows.map((x) => `[${x.n}] ${x.text}`).join('\n\n').slice(0, MAX_CHARS);
    try { j.made += await makeCards(b, { text: words, valid: new Set(rows.map((x) => x.n)) }, words.length < 2500 ? 8 : words.length < 9000 ? 16 : 24); } catch (e) {
      if (!(e instanceof UserError)) console.error(e);
      j.error = e instanceof UserError ? e.message : 'The flashcards could not be made.';
    } finally { j.busy--; }
  };
  api.get('/notebooks/:id/card-job', (q, r) => r.json(cardJob(book(q.params.id).id) ?? { busy: false, error: null, made: 0 }));
  api.post('/notebooks/:id/cards', async (q, r) => {
    const b = book(q.params.id), n = count(q.body.count, [8, 16, 24, 40]), focus = String(q.body.focus || '').trim().slice(0, 500);
    await once(`cards:${b.id}:${n}:${focus}`, () => makeCards(b, material(b), n, focus));
    r.status(201).json(bundle(b.id));
  });
  const card = (q) => db.get('SELECT * FROM cards WHERE id = ? AND notebook_id = ?', Number(q.params.cid), Number(q.params.id)) ?? fail('That card no longer exists.', 404);
  api.post('/notebooks/:id/cards/:cid/review', (q, r) => {
    const c = card(q), s = schedule(c, q.body.grade, now());
    db.run('UPDATE cards SET ease = ?, interval = ?, reps = ?, due = ? WHERE id = ?', s.ease, s.interval, s.reps, s.due, c.id);
    r.json({ ...c, ...s });
  });
  api.delete('/notebooks/:id/cards/:cid', (q, r) => { db.run('DELETE FROM cards WHERE id = ?', card(q).id); r.json({ ok: true }); });

  // --- Podcast: the script is saved first, so voicing can fail or be interrupted and simply be started again ---
  const episode = (q) => db.get('SELECT * FROM episodes WHERE id = ? AND notebook_id = ?', Number(q.params.eid), Number(q.params.id)) ?? fail('That episode no longer exists.', 404);
  const exists = (id) => Boolean(db.get('SELECT 1 FROM episodes WHERE id = ?', id));
  function voice(e) {
    if (!ai.perform || voicing.has(e.id)) return;
    const state = { line: 0, error: null };
    voicing.set(e.id, state);
    ai.perform(JSON.parse(e.lines), (i) => { state.line = i; return exists(e.id); }).then((out) => {
      if (!out || !exists(e.id)) return;
      const file = `${crypto.randomUUID()}.wav`;
      fs.writeFileSync(path.join(media, file), out.wav);
      db.run('UPDATE episodes SET audio = ?, starts = ?, seconds = ? WHERE id = ?', file, JSON.stringify(out.starts), out.seconds, e.id);
      voicing.delete(e.id);
    }).catch((err) => { console.error(err); state.error = 'The voices stopped partway. The script is safe; try voicing it again.'; })
      .finally(() => { if (!state.error) voicing.delete(e.id); });
  }
  api.post('/notebooks/:id/episodes', async (q, r) => {
    const b = book(q.params.id), words = count(q.body.words, [450, 900, 1500]), focus = String(q.body.focus || '').trim().slice(0, 500);
    const m = material(b);
    const id = await once(`episode:${b.id}:${words}:${focus}`, async () => {
      const s = await ai.json(P.podcast(m.text, words, focus), (raw) => cleanScript(raw, m.valid));
      book(b.id);
      return Number(db.run('INSERT INTO episodes (notebook_id, title, lines, created) VALUES (?, ?, ?, ?)', b.id, s.title, JSON.stringify(s.lines), now()).lastInsertRowid);
    });
    voice(db.get('SELECT * FROM episodes WHERE id = ?', id));
    r.status(201).json({ id });
  });
  api.get('/notebooks/:id/episodes/:eid', (q, r) => r.json(epOut(episode(q))));
  api.post('/notebooks/:id/episodes/:eid/voice', (q, r) => {
    const e = episode(q);
    if (!ai.perform) fail('The voice model is not installed. Run npm run get-voice-model, then restart Cairn.');
    if (voicing.get(e.id)?.error) voicing.delete(e.id);
    if (!e.audio) voice(e);
    r.json(epOut(e));
  });
  api.get('/notebooks/:id/episodes/:eid/audio', (q, r) => {
    const e = episode(q);
    if (!e.audio) fail('This episode has no audio yet.', 404);
    if (q.query.save) r.attachment(`${e.title.replace(/[^\p{L}\p{N} -]/gu, '').trim() || 'Episode'}.wav`);
    r.type('audio/wav').sendFile(path.join(media, e.audio), { dotfiles: 'allow' });
  });
  api.delete('/notebooks/:id/episodes/:eid', (q, r) => { const e = episode(q); db.run('DELETE FROM episodes WHERE id = ?', e.id); unlink(e.audio); r.json({ ok: true }); });

  // --- Tutor ---
  api.post('/notebooks/:id/tutor', async (q, r) => {
    const b = book(q.params.id), asked = text(q.body.message, 8000, 'Your question'), m = material(b);
    const history = db.all('SELECT role, content FROM messages WHERE notebook_id = ? ORDER BY id DESC LIMIT 20', b.id).reverse().map(({ role, content }) => ({ role, content }));
    const gone = new AbortController();
    r.on('close', () => gone.abort());
    let reply = '';
    r.set({ 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store' });
    try {
      for await (const t of ai.stream(P.tutor(m.text, [...history, { role: 'user', content: asked }]), gone.signal)) {
        reply += t;
        r.write(JSON.stringify({ t }) + '\n');
      }
      if (!reply.trim()) fail('The tutor returned an empty reply. Try again.', 502);
      book(b.id);
      db.tx(() => {
        db.run("INSERT INTO messages (notebook_id, role, content) VALUES (?, 'user', ?)", b.id, asked);
        db.run("INSERT INTO messages (notebook_id, role, content) VALUES (?, 'assistant', ?)", b.id, reply);
      });
      r.end(JSON.stringify({ done: true }) + '\n');
    } catch (e) {
      if (gone.signal.aborted) return;
      if (!(e instanceof UserError)) console.error(e);
      const error = e instanceof UserError ? e.message : 'The answer was interrupted. Try again.';
      if (r.headersSent) r.end(JSON.stringify({ error }) + '\n');
      else r.status(e.status || 500).type('application/json').send(JSON.stringify({ error }));
    }
  });
  // The same conversation, spoken and drawn. Steps are saved as they arrive, so an interruption keeps what was covered.
  const explaining = new Map(); // assistant message id -> its AbortController, while it is still being written
  api.post('/notebooks/:id/explain', async (q, r) => {
    const b = book(q.params.id), m = material(b);
    // A lesson from the route is taught the same way a question is answered, only longer.
    const plan = q.body.section ? section(b, q.body.section) : null, resume = Boolean(q.body.resume), limit = plan ? 24 : q.body.answering ? 3 : 14;
    if (plan) paced(b, plan.s);
    const asked = plan ? `${resume ? 'Carry on with' : 'Teach me'} “${plan.s.title}”` : text(q.body.message, 8000, 'Your question');
    const history = db.all('SELECT role, content FROM messages WHERE notebook_id = ? ORDER BY id DESC LIMIT 20', b.id).reverse().map(({ role, content }) => ({ role, content }));
    const gone = new AbortController(), steps = [], read = objectStream();
    r.on('close', () => { gone.abort(); explaining.delete(id); });
    r.set({ 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store' });
    let id = null, raw = '';
    const push = (step) => {
      if (!step || gone.signal.aborted || steps.length >= limit) return;
      steps.push(step);
      if (id === null) {
        db.tx(() => {
          db.run("INSERT INTO messages (notebook_id, role, content) VALUES (?, 'user', ?)", book(b.id).id, asked);
          id = Number(db.run("INSERT INTO messages (notebook_id, role, content, board) VALUES (?, 'assistant', '', '[]')", b.id).lastInsertRowid);
        });
        explaining.set(id, gone);
      }
      db.run('UPDATE messages SET content = ?, board = ? WHERE id = ?', stepsText(steps), JSON.stringify(steps), id);
      r.write(JSON.stringify({ id, step }) + '\n');
    };
    try {
      let ask = q.body.answering && !plan ? HOW_TO_MARK(String(q.body.answering).slice(0, 600), asked) : asked;
      if (plan) {
        await writeLesson(b, plan.s, plan.all);
        begun(plan.s);
        if (gone.signal.aborted) return;
        ask = P.teach(parse(db.get('SELECT * FROM sections WHERE id = ?', plan.s.id) ?? fail('That section no longer exists.', 404), 'checks'), resume);
      }
      const before = plan && !resume ? [] : history;
      for await (const t of ai.stream(P.explain(m.text, [...before, { role: 'user', content: ask }]), gone.signal)) {
        raw += t;
        for (const o of read(t)) { const step = cleanStep(o, m.valid); for (const part of step && !steps.length ? quickStart(step) : [step]) push(part); }
      }
      // If the model answered in plain words instead of steps, speak those.
      if (!steps.length && raw.trim() && !raw.includes('{')) for (const s of raw.match(/[^.!?]+[.!?]*/g).slice(0, 10)) push(cleanStep({ say: s }, m.valid));
      if (!steps.length) fail('The tutor returned an empty reply. Try again.', 502);
      r.end(JSON.stringify({ done: true }) + '\n');
    } catch (e) {
      if (gone.signal.aborted) return;
      if (!(e instanceof UserError)) console.error(e);
      const error = e instanceof UserError ? e.message : 'The answer was interrupted. Try again.';
      if (r.headersSent) r.end(JSON.stringify({ error }) + '\n');
      else r.status(e.status || 500).type('application/json').send(JSON.stringify({ error }));
    }
  });
  // After an interruption: keep only the steps the student actually heard.
  api.patch('/notebooks/:id/messages/:mid', (q, r) => {
    const x = db.get("SELECT * FROM messages WHERE id = ? AND notebook_id = ? AND role = 'assistant' AND board IS NOT NULL", Number(q.params.mid), Number(q.params.id)) ?? fail('That message no longer exists.', 404);
    explaining.get(x.id)?.abort();
    const keep = Math.max(0, Math.floor(Number(q.body.steps)) || 0), steps = JSON.parse(x.board).slice(0, keep);
    if (!keep) {
      // Nothing was heard, so the question and answer both go.
      const asked = db.get('SELECT id, role FROM messages WHERE notebook_id = ? AND id < ? ORDER BY id DESC LIMIT 1', x.notebook_id, x.id);
      db.tx(() => { db.run('DELETE FROM messages WHERE id = ?', x.id); if (asked?.role === 'user') db.run('DELETE FROM messages WHERE id = ?', asked.id); });
      return r.json({ removed: true });
    }
    db.run('UPDATE messages SET content = ?, board = ? WHERE id = ?', stepsText(steps), JSON.stringify(steps), x.id);
    r.json({ ...x, content: stepsText(steps), board: steps });
  });
  const needVoice = () => { if (!ai.hear || !ai.perform) fail('Voice chat needs its models. Run npm run get-live-model and npm run get-voice-model, then restart Cairn.'); };
  api.post('/voice/warm', async (q, r) => { await Promise.all([ai.hear?.warm?.(), ai.perform?.warm?.()]); r.json({ ok: true }); });
  api.post('/voice/hear', express.raw({ type: 'audio/wav', limit: '4mb' }), async (q, r) => {
    needVoice();
    if (!Buffer.isBuffer(q.body) || q.body.length < 45) fail('Nothing was heard.');
    r.json({ text: await ai.hear(q.body) });
  });
  api.post('/voice/say', async (q, r) => {
    if (!ai.perform) fail('The voice model is not installed.');
    const gone = new AbortController();
    r.on('close', () => gone.abort());
    const wav = await ai.perform.say(text(q.body.text, 600, 'The text'), gone.signal);
    if (!gone.signal.aborted) r.type('audio/wav').send(wav);
  });
  api.delete('/notebooks/:id/tutor', (q, r) => { db.run('DELETE FROM messages WHERE notebook_id = ?', book(q.params.id).id); r.json({ ok: true }); });

  api.use((q, r) => r.status(404).json({ error: 'Not found' }));
  app.use((e, q, r, next) => {
    if (r.headersSent) return next(e);
    if (e instanceof UserError) return r.status(e.status).json({ error: e.message });
    if (e.code === 'LIMIT_FILE_SIZE') return r.status(413).json({ error: 'That file is over the 500 MB limit.' });
    if (e.status && e.status < 500) return r.status(e.status).json({ error: 'That request could not be read.' });
    console.error(e);
    r.status(500).json({ error: 'Something went wrong in Cairn. The terminal has the details.' });
  });
  return app;
}

let hash;
function importMapHash() {
  if (hash) return hash;
  const html = fs.readFileSync(path.join(ROOT, 'public/index.html'), 'utf8');
  const map = html.match(/<script type="importmap">([\s\S]*?)<\/script>/)?.[1] ?? '';
  hash = crypto.createHash('sha256').update(map.replace(/\r\n?/g, '\n')).digest('base64');
  return hash;
}
