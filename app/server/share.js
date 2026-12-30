// Notebooks as files. A file someone else made is untrusted: everything read from it is checked, and only known fields are kept.
import { UserError, youtubeId } from './lib.js';

const bad = (why) => { throw new UserError(`That file cannot be opened: ${why}`); };
const str = (v, max, label, need = false) => {
  if (v === undefined || v === null) v = '';
  if (typeof v !== 'string') bad(`${label} is not text.`);
  const s = v.trim();
  if (need && !s) bad(`${label} is missing.`);
  if (s.length > max) bad(`${label} is too long.`);
  return s;
};
const list = (v, max, label) => { if (v === undefined || v === null) return []; if (!Array.isArray(v)) bad(`${label} is not a list.`); if (v.length > max) bad(`it has too many ${label}.`); return v.map((x) => (x && typeof x === 'object' ? x : bad(`${label} has a broken entry.`))); };

export function readTags(v) {
  if (!Array.isArray(v)) throw new UserError('Tags must be a list.');
  const out = [];
  for (const t of v) {
    const s = String(t).replace(/\s+/g, ' ').trim();
    if (!s) continue;
    if (s.length > 30) throw new UserError('A tag can have up to 30 characters.');
    if (!out.some((x) => x.toLowerCase() === s.toLowerCase())) out.push(s);
  }
  if (out.length > 8) throw new UserError('A notebook can have up to 8 tags.');
  return out;
}

export function packNotebook(b, db, cardsOnly) {
  const cards = db.all('SELECT front, back, passage FROM cards WHERE notebook_id = ? ORDER BY id', b.id);
  const file = { app: 'cairn', version: 1, title: b.title, tags: JSON.parse(b.tags) };
  if (cardsOnly) return { ...file, title: `${b.title.slice(0, 190)} (cards)`, cards: cards.map(({ front, back }) => ({ front, back })) };
  return {
    ...file, notes: b.notes, course: b.course ?? undefined,
    sources: db.all('SELECT id, kind, name, url, text FROM sources WHERE notebook_id = ? AND approved = 1 ORDER BY id', b.id).map(({ id, ...s }) => ({ ...s, passages: db.all('SELECT n, text FROM passages WHERE source_id = ? ORDER BY n', id) })),
    sections: db.all('SELECT title, objective, chapter, body, checks FROM sections WHERE notebook_id = ? ORDER BY position', b.id).map((s) => ({ ...s, checks: s.checks ? JSON.parse(s.checks) : null })),
    cards,
  };
}

export function readNotebook(raw, { max, courses }) {
  if (raw?.app !== 'cairn') bad('it was not made by Cairn.');
  if (raw.version !== 1) bad('it comes from a newer version of Cairn.');
  const seen = new Set();
  let size = 0;
  const sources = list(raw.sources, 100, 'sources').map((s) => {
    const url = str(s.url, 500, 'A link'), video = url && youtubeId(url);
    return {
      kind: ['text', 'file', 'youtube', 'topic', 'textbook', 'audio'].includes(s.kind) && (s.kind !== 'youtube' || video) ? s.kind : 'text',
      name: str(s.name, 200, 'A source name', true), url: video ? url : null, text: str(s.text, max, 'A source'),
      passages: list(s.passages, 5000, 'passages').map((p) => {
        if (!Number.isInteger(p.n) || p.n < 1 || p.n > 1e6 || seen.has(p.n)) bad('its passage numbers are broken.');
        seen.add(p.n);
        const text = str(p.text, max, 'A passage', true); size += text.length;
        return { n: p.n, text };
      }),
    };
  });
  if (size > max) bad('it has more material than a notebook can hold.');
  const passage = (n) => (seen.has(n) ? n : null);
  const checksOf = (v) => {
    const qs = list(v, 10, 'questions').map((q) => {
      const options = Array.isArray(q.options) ? q.options.map((o) => str(o, 1000, 'An answer', true)) : [];
      if (options.length < 2 || options.length > 6 || !Number.isInteger(q.answer) || !options[q.answer]) bad('one of its questions is broken.');
      return { question: str(q.question, 2000, 'A question', true), options, answer: q.answer, why: str(q.why, 2000, 'A reason'), passage: passage(q.passage) };
    });
    return qs.length ? qs : null;
  };
  const out = {
    title: str(raw.title, 200, 'The title', true), tags: readTags(raw.tags ?? []), notes: str(raw.notes, max, 'The notes'),
    course: typeof raw.course === 'string' && courses.has(raw.course) ? raw.course : null, sources, top: Math.max(0, ...seen),
    sections: list(raw.sections, 200, 'lessons').map((s) => {
      const checks = checksOf(s.checks), body = str(s.body, 40000, 'A lesson');
      // A lesson needs both its text and its questions; without them Cairn writes it again.
      return { title: str(s.title, 200, 'A lesson title', true), objective: str(s.objective, 1000, 'A lesson goal'), chapter: str(s.chapter, 200, 'A chapter') || null, body: checks && body ? body : null, checks: checks && body ? checks : null };
    }),
    cards: list(raw.cards, 5000, 'cards').map((c) => ({ front: str(c.front, 2000, 'A card', true), back: str(c.back, 4000, 'A card', true), passage: passage(c.passage) })),
  };
  if (!out.notes && !out.sources.length && !out.cards.length) bad('there is nothing in it.');
  return out;
}
