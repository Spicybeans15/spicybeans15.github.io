// Reads the built-in textbooks from courses/*.md. An honors book names a base book and adds to it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'courses');
const LIMIT = 900;

// Splits a section into passages, never inside a code block.
export function passagesOf({ title, text }) {
  const blocks = [];
  let fence = null;
  for (const line of text.split('\n')) {
    if (line.startsWith('```')) { if (fence) { fence.push(line); blocks.push(fence.join('\n')); fence = null; } else fence = [line]; continue; }
    if (fence) { fence.push(line); continue; }
    if (!line.trim()) { if (blocks.at(-1) !== '') blocks.push(''); continue; }
    if (blocks.length && blocks.at(-1) !== '' && !blocks.at(-1).startsWith('```')) blocks[blocks.length - 1] += `\n${line}`; else blocks.push(line);
  }
  const out = [];
  for (const b of [`**${title}**`, ...blocks.filter(Boolean)]) {
    if (out.length && out.at(-1).length + b.length + 2 <= LIMIT) out[out.length - 1] += `\n\n${b}`; else out.push(b);
  }
  return out;
}

export function parseCourse(id, raw) {
  const course = { id, chapters: [] }, lines = raw.replace(/\r\n?/g, '\n').split('\n');
  let i = 0, section, fenced = false;
  for (; lines[i]?.trim(); i++) { const at = lines[i].indexOf(':'); course[lines[i].slice(0, at)] = lines[i].slice(at + 1).trim(); }
  for (; i < lines.length; i++) {
    const l = lines[i];
    if (l.startsWith('```')) fenced = !fenced;
    if (!fenced && l.startsWith('# ')) { course.chapters.push({ title: l.slice(2).trim(), summary: '', sections: [] }); section = null; } else if (!fenced && l.startsWith('## ')) {
      const [title, objective] = l.slice(3).split('|').map((x) => x.trim());
      section = { title, objective: `After this you can ${objective}.`, text: '' };
      course.chapters.at(-1).sections.push(section);
    } else if (!section && l.startsWith('> ')) course.chapters.at(-1).summary = l.slice(2).trim();
    else if (section) section.text += `${l}\n`;
  }
  for (const c of course.chapters) for (const s of c.sections) s.text = s.text.trim();
  return course;
}

// Card files hold one question a line under a "# course" heading: question|answer|wrong|wrong|wrong
export function readDeck(file) {
  const decks = {}; let at;
  for (const l of fs.readFileSync(file, 'utf8').split(/\r?\n/).filter(Boolean)) {
    if (l.startsWith('# ')) { decks[at = l.slice(2)] = []; continue; }
    const p = l.split('|'); if (p.length !== 5 || new Set(p).size !== 5 || p.some((x) => !x.trim())) throw new Error(`Bad card: ${l}`);
    decks[at].push(p);
  }
  return decks;
}
// courses/honors.txt holds the questions for the lessons that only honors books have: unit-lesson|question|answer|wrong|wrong|wrong
export function readHonors(file) {
  const all = {}; let at;
  for (const l of fs.readFileSync(file, 'utf8').split(/\r?\n/).filter(Boolean)) {
    if (l.startsWith('# ')) { all[at = l.slice(2)] = []; continue; }
    const [L, ...p] = l.split('|'); if (!/^\d+-\d+$/.test(L) || p.length !== 5 || new Set(p).size !== 5 || p.some((x) => !x.trim())) throw new Error(`Bad question: ${l}`);
    all[at].push({ f: p[0], b: p[1], w: p.slice(2), ch: Number(L.split('-')[0]), L });
  }
  return all;
}
// courses/words.txt holds the key words of each textbook: word|meaning
export function readWords(file) {
  const all = {}; let at;
  for (const l of fs.readFileSync(file, 'utf8').split(/\r?\n/).filter(Boolean)) {
    if (l.startsWith('# ')) { all[at = l.slice(2)] = []; continue; }
    const p = l.split('|'); if (p.length !== 2 || p.some((x) => !x.trim())) throw new Error(`Bad word: ${l}`);
    all[at].push(p);
  }
  return all;
}

// Math runs in the order it is usually taken; other subjects run A to Z. An honors book follows its plain one.
const MATH = ['algebra', 'geometry', 'algebra-2', 'precalculus', 'calculus', 'statistics'];
const shelf = (id) => { const base = id.replace(/-honors$/, ''), at = MATH.indexOf(base); return `${at < 0 ? base : `math-${at}`} ${id === base ? 0 : 1}`; };
export function loadCourses(dir = DIR) {
  const all = new Map(fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)).sort((a, b) => (shelf(a) < shelf(b) ? -1 : 1)).map((id) => { const f = `${id}.md`; return [id, parseCourse(id, fs.readFileSync(path.join(dir, f), 'utf8'))]; }));
  const load = (name) => { const f = path.join(dir, name); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; }, videos = load('videos.json'), refs = load('refs.json');
  const words = fs.existsSync(path.join(dir, 'words.txt')) ? readWords(path.join(dir, 'words.txt')) : {}, cards = path.join(dir, 'decks.txt'), deck = fs.existsSync(cards) ? readDeck(cards) : {}, ones = path.join(dir, 'lessons.txt'), single = fs.existsSync(ones) ? readDeck(ones) : {}, only = path.join(dir, 'honors.txt'), honors = fs.existsSync(only) ? readHonors(only) : {};
  for (const c of all.values()) {
    if (!c.base) continue;
    const base = all.get(c.base), extra = c.chapters;
    c.group ??= base.group;
    c.chapters = base.chapters.map((b) => { const more = extra.find((x) => x.title === b.title); return { ...b, sections: [...b.sections, ...(more?.sections ?? []).map((s) => ({ ...s, honors: true }))] }; });
    c.chapters.push(...extra.filter((x) => !base.chapters.some((b) => b.title === x.title)).map((x) => ({ ...x, sections: x.sections.map((s) => ({ ...s, honors: true })) })));
  }
  const both = (from, c, title) => [...(from[c.base]?.[title] ?? []), ...(from[c.id]?.[title] ?? [])];
  for (const c of all.values()) {
    c.chapters = c.chapters.map((x) => ({ ...x, videos: both(videos, c, x.title), refs: both(refs, c, x.title) }));
    c.words = [...(words[c.base] ?? []), ...(words[c.id] ?? [])];
    // Two ready-made questions a chapter, for a quick check that needs no AI.
    c.deck = (deck[c.base ?? c.id] ?? []).map((p, i) => ({ f: p[0], b: p[1], w: p.slice(2), ch: i >> 1 }));
    // One more for each lesson, used with the others in the final test. An honors book uses those of its plain one.
    const keys = (all.get(c.base) ?? c).chapters.flatMap((x, ch) => x.sections.filter((s) => !s.honors).map((_, l) => [ch, `${ch}-${l}`]));
    c.asks = (single[c.base ?? c.id] ?? []).slice(0, keys.length).map((p, i) => ({ f: p[0], b: p[1], w: p.slice(2), ch: keys[i][0], L: keys[i][1] })).concat(honors[c.id] ?? []);
  }
  return all;
}
