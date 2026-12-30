import { PICTURES } from '../public/pictures.js';
import { STAMPS } from '../public/stamps.js';
// Pure helpers: no network, no database.
export class UserError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

const TARGET = 420, MAX = 900;

export function splitPassages(text) {
  const units = [];
  for (const para of String(text).replace(/\r\n?/g, '\n').split(/\n\s*\n/)) {
    const p = para.trim();
    if (!p) continue;
    if (p.length <= MAX) { units.push(p); continue; }
    let cur = '';
    for (const s of p.match(/[^.!?\n]+(?:[.!?]+["')\]]*|\n|$)\s*|[.!?\n]+\s*/g) || [p]) {
      if (cur && cur.length + s.length > TARGET) { units.push(cur.trim()); cur = ''; }
      cur += s;
      while (cur.length > MAX) { units.push(cur.slice(0, MAX).trim()); cur = cur.slice(MAX); }
    }
    if (cur.trim()) units.push(cur.trim());
  }
  const out = [];
  for (const u of units) {
    const last = out[out.length - 1];
    if (last && last.length + u.length + 2 <= TARGET) out[out.length - 1] = last + '\n\n' + u;
    else out.push(u);
  }
  return out;
}

export function extractJson(raw) {
  const text = String(raw || '').replace(/<think>[\s\S]*?<\/think>/g, '');
  for (let i = 0; i < text.length; i++) {
    if (text[i] !== '{' && text[i] !== '[') continue;
    let depth = 0, str = false;
    for (let j = i; j < text.length; j++) {
      const c = text[j];
      if (str) { if (c === '\\') j++; else if (c === '"') str = false; continue; }
      if (c === '"') str = true;
      else if (c === '{' || c === '[') depth++;
      else if ((c === '}' || c === ']') && --depth === 0) {
        try { return JSON.parse(text.slice(i, j + 1)); } catch { break; }
      }
    }
  }
  throw new Error('No valid JSON in the reply');
}

const str = (v, max = 2000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const cite = (v, valid) => {
  const n = Number(v);
  return Number.isInteger(n) && valid.has(n) ? n : null;
};

export function shuffle(list, random = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// The model gives the right answer and the wrong ones as text, so an off-by-one index cannot slip in.
export function cleanQuestions(raw, valid, random) {
  const list = Array.isArray(raw) ? raw : raw?.questions;
  if (!Array.isArray(list)) return [];
  return list.flatMap((q) => {
    const question = str(q?.question), correct = str(q?.correct, 500);
    const wrong = [...new Set((Array.isArray(q?.wrong) ? q.wrong : []).map((w) => str(w, 500)))]
      .filter((w) => w && w.toLowerCase() !== correct.toLowerCase()).slice(0, 3);
    if (!question || !correct || wrong.length < 2) return [];
    const options = shuffle([correct, ...wrong], random);
    return [{ question, options, answer: options.indexOf(correct), why: str(q.why), passage: cite(q.passage, valid) }];
  });
}

export function cleanCards(raw, valid, existing = []) {
  const list = Array.isArray(raw) ? raw : raw?.cards;
  if (!Array.isArray(list)) return [];
  const seen = new Set(existing.map((f) => f.toLowerCase()));
  return list.flatMap((c) => {
    const front = str(c?.front, 600), back = str(c?.back, 1500);
    if (!front || !back || seen.has(front.toLowerCase())) return [];
    seen.add(front.toLowerCase());
    return [{ front, back, passage: cite(c.passage, valid) }];
  });
}

// Script lines are read aloud, so markup and passage marks are stripped from the words.
export function cleanScript(raw, valid) {
  const lines = (Array.isArray(raw?.lines) ? raw.lines : []).flatMap((l) => {
    const text = str(l?.text, 1200).replace(/\[\d+(?:\s*,\s*\d+)*\]/g, '').replace(/[*_#`$]/g, '').replace(/\s+/g, ' ').replace(/\s+([.,!?])/g, '$1').trim();
    const speaker = l?.speaker === 'B' ? 'B' : l?.speaker === 'A' ? 'A' : null;
    return text && speaker ? [{ speaker, text, passage: cite(l.passage, valid) }] : [];
  }).slice(0, 120);
  if (lines.length < 4 || new Set(lines.map((l) => l.speaker)).size < 2) throw new Error('The script was too short');
  return { title: str(raw.title, 120) || 'Episode', lines };
}

export function cleanOutline(raw) {
  const sections = (Array.isArray(raw?.sections) ? raw.sections : []).flatMap((s) => {
    const title = str(s?.title, 160);
    return title ? [{ title, objective: str(s.objective, 400) }] : [];
  }).slice(0, 10);
  if (!sections.length) throw new Error('The outline had no sections');
  return { title: str(raw.title, 120), sections };
}

const DAY = 86400000;
export function schedule(card, grade, now = Date.now()) {
  let { ease = 2.5, interval = 0, reps = 0 } = card;
  if (grade === 'again') return { ease: Math.max(1.3, ease - 0.2), interval: 0, reps: 0, due: now + 10 * 60000 };
  if (grade === 'hard') { ease = Math.max(1.3, ease - 0.15); interval = reps ? Math.max(1, interval * 1.2) : 1; }
  else if (grade === 'good') interval = reps === 0 ? 1 : reps === 1 ? Math.max(3, interval) : interval * ease;
  else if (grade === 'easy') { ease += 0.15; interval = reps ? Math.max(4, interval * ease * 1.3) : 4; }
  else throw new UserError('Unknown grade');
  interval = Math.min(365, Math.round(interval));
  return { ease, interval, reps: reps + 1, due: now + interval * DAY };
}

export function youtubeId(url) {
  let u;
  try { u = new URL(String(url).trim()); } catch { return null; }
  const host = u.hostname.replace(/^(www|m|music)\./, '');
  let id = null;
  if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
  else if (host === 'youtube.com') id = u.searchParams.get('v') || u.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1];
  return /^[\w-]{11}$/.test(id || '') ? id : null;
}

// Pulls complete JSON objects out of text as it streams in, ignoring anything around them.
export function objectStream() {
  let buf = '';
  return (text) => {
    buf += text;
    const out = [];
    for (;;) {
      const from = buf.indexOf('{');
      if (from < 0) { buf = ''; return out; }
      let depth = 0, quoted = false, end = -1;
      for (let i = from; i < buf.length; i++) {
        const c = buf[i];
        if (quoted) { if (c === '\\') i++; else if (c === '"') quoted = false; continue; }
        if (c === '"') quoted = true; else if (c === '{') depth++; else if (c === '}' && --depth === 0) { end = i; break; }
      }
      if (end < 0) { buf = buf.slice(from); return out; }
      try { out.push(JSON.parse(buf.slice(from, end + 1))); } catch { /* skip a malformed step */ }
      buf = buf.slice(end + 1);
    }
  };
}

const plain = (v, max) => str(v, max).replace(/\[\d+(?:\s*,\s*\d+)*\]/g, '').replace(/[*_`#]/g, '').replace(/\s+/g, ' ').trim();
const num = (v, lo, hi, or) => (Number.isFinite(Number(v)) && v !== null && v !== '' ? Math.min(hi, Math.max(lo, Number(v))) : or);

const COLOURS = { ink: 0, blue: 1, green: 2, purple: 3, orange: 'hot' };
// One part of a picture the tutor makes itself, from its 100 by 60 space into the board's 1000 by 600.
function cleanPart(p) {
  const at = (v) => (Array.isArray(v) && v.length === 2 && v.every((n) => Number.isFinite(n)) ? [num(v[0], 0, 100) * 10, num(v[1], 0, 60) * 10] : null);
  const list = (Array.isArray(p?.points) ? p.points : []).map(at).filter(Boolean).slice(0, 24), c = Object.hasOwn(COLOURS, p?.color) ? COLOURS[p.color] : undefined;
  const look = { ...(c === undefined ? {} : { c }), ...(p?.dash === true && { dash: true }), ...(p?.fill === true && { fill: 1 }), ...(p?.thick === true && { sw: 9 }) };
  const area = (lo) => ({ x: num(p.x, 0, 100, 50) * 10, y: num(p.y, 0, 60, 30) * 10, w: num(p.w, lo, 100, 16) * 10, h: num(p.h, lo, 60, num(p.w, lo, 60, 16)) * 10 });
  const from = at(p?.from), to = at(p?.to), span = from && to && Math.hypot(to[0] - from[0], to[1] - from[1]) > 20;
  switch (p?.kind) {
    case 'circle': case 'box': return { k: p.kind, ...area(1), ...look };
    case 'stamp': return Object.hasOwn(STAMPS, p.name) ? { k: 'stamp', name: p.name, x: num(p.x, 0, 100, 50) * 10, y: num(p.y, 0, 60, 30) * 10, size: num(p.size, 6, 50, 16) * 10, ...(c === undefined ? {} : { c }) } : null;
    case 'dots': return { k: 'dots', ...area(3), n: Math.round(num(p.n, 1, 40, 8)), ...look };
    case 'line': return list.length > 1 ? { k: 'line', pts: list, ...look, ...(p.straight === true && { straight: true }), ...(p.closed === true && list.length > 2 && { closed: true }), ...(p.arrow === true && p.closed !== true && { arrow: true }) } : null;
    case 'arrow': return span ? { k: 'arrow', from, to, c: 'hot', ...look, fill: undefined } : null;
    case 'wrap': return { k: 'wrap', ...area(12), turns: Math.round(num(p.turns, 1, 5, 2)), ...(c === undefined ? {} : { c }) };
    case 'helix': case 'coil': case 'wave': return span ? { k: p.kind, from, to, w: num(p.w, 3, 40, 12) * 10, turns: num(p.turns, 1, 12, 3), ...look, fill: undefined } : null;
    case 'chain': return list.length > 1 ? { k: 'chain', pts: list, n: Math.round(num(p.n, 2, 30, 8)), r: 22, ...look } : null;
    case 'label': { const text = plain(p.text, 40), spot = at(p.at); return text && spot ? { k: 'label', text, at: spot, ...(to && { to }), ...(c === undefined ? {} : { c }) } : null; }
    default: return null;
  }
}

// The AI only names what to draw. Everything is checked here, and the page's own code does the drawing.
export function cleanDraw(d) {
  const list = (v, n, max) => (Array.isArray(v) ? v : []).map((x) => plain(x, max)).filter(Boolean).slice(0, n);
  switch (d?.op) {
    case 'title': case 'write': case 'key': { const text = plain(d.text, 160); return text ? { op: d.op, text } : null; }
    case 'math': { const tex = str(d.tex, 300).replace(/^\$+|\$+$/g, ''); return tex ? { op: 'math', tex } : null; }
    case 'flow': { const items = list(d.items, 6, 60); return items.length > 1 ? { op: 'flow', items } : null; }
    case 'compare': {
      const side = (s) => ({ title: plain(s?.title, 50), points: list(s?.points, 5, 90) });
      const left = side(d.left), right = side(d.right);
      return left.title && right.title && left.points.length && right.points.length ? { op: 'compare', left, right } : null;
    }
    case 'picture': return Object.hasOwn(PICTURES, d.name) ? { op: 'picture', name: d.name, title: plain(d.title, 60) } : null;
    case 'point': { const text = plain(d.text, 60); return text ? { op: 'point', text } : null; }
    case 'sketch': { const parts = (Array.isArray(d.parts) ? d.parts : []).slice(0, 24).map(cleanPart).filter(Boolean); return parts.some((p) => p.k !== 'label') ? { op: 'sketch', title: plain(d.title, 60), parts } : null; }
    case 'map': {
      const places = (Array.isArray(d.places) ? d.places : []).filter((p) => Number.isFinite(p?.lat) && Number.isFinite(p?.lon)).map((p) => ({ name: plain(p.name, 30), lat: num(p.lat, -60, 80), lon: num(p.lon, -180, 180) })).filter((p, i, all) => p.name && all.findIndex((q) => q.name === p.name) === i).slice(0, 8), known = new Set(places.map((p) => p.name));
      const routes = (Array.isArray(d.routes) ? d.routes : []).filter((r) => known.has(r?.from) && known.has(r?.to) && r.from !== r.to).map((r) => ({ from: r.from, to: r.to })).slice(0, 8);
      return places.length ? { op: 'map', title: plain(d.title, 60), places, routes } : null;
    }
    case 'bars': { const items = (Array.isArray(d.items) ? d.items : []).map((i) => ({ label: plain(i?.label, 30), value: num(i?.value, 0, 1e15, null) })).filter((i) => i.label && i.value !== null).slice(0, 6); return items.length > 1 ? { op: 'bars', items, unit: plain(d.unit, 16) } : null; }
    case 'timeline': { const events = (Array.isArray(d.events) ? d.events : []).map((e) => ({ when: plain(String(e?.when ?? ''), 24), what: plain(e?.what, 90) })).filter((e) => e.when && e.what).slice(0, 6); return events.length > 1 ? { op: 'timeline', events } : null; }
    case 'plot': {
      const read = (v) => (Array.isArray(v) ? v : []).filter((p) => Array.isArray(p) && p.length === 2 && p.every((n) => Number.isFinite(n))).slice(0, 60).sort((a, b) => a[0] - b[0]);
      const marks = (Array.isArray(d.marks) ? d.marks : []).filter((m) => Number.isFinite(m?.x) && Number.isFinite(m?.y)).slice(0, 5).map((m) => ({ x: m.x, y: m.y, label: plain(m.label, 30) }));
      const curves = (Array.isArray(d.curves) ? d.curves : []).map((c) => ({ label: plain(c?.label, 30), points: read(c?.points) })).filter((c) => c.points.length > 1).slice(0, 3), points = read(d.points), axes = { x: plain(d.x, 40), y: plain(d.y, 40) };
      if (curves.length) return { op: 'plot', curves, marks, ...axes };
      return points.length > 1 ? { op: 'plot', points, ...(marks.length && { marks }), ...axes } : null;
    }
    case 'diagram': {
      const ids = new Set();
      const shapes = (Array.isArray(d.shapes) ? d.shapes : []).slice(0, 12).flatMap((s, i) => {
        const id = str(s?.id, 30) || `s${i}`;
        if (ids.has(id) || !s) return [];
        ids.add(id);
        const kind = ['circle', 'box', 'dots', 'label'].includes(s.kind) ? s.kind : 'box';
        return [{ id, kind, x: num(s.x, 0, 100, 50), y: num(s.y, 0, 60, 30), w: num(s.w, 6, 96, 20), h: num(s.h, 5, 58, 13), n: Math.round(num(s.n, 1, 40, 8)), label: plain(s.label, 60) }];
      });
      const arrows = (Array.isArray(d.arrows) ? d.arrows : []).filter((a) => ids.has(a?.from) && ids.has(a?.to) && a.from !== a.to).slice(0, 14).map((a) => ({ from: a.from, to: a.to, label: plain(a.label, 40) }));
      return shapes.length ? { op: 'diagram', shapes, arrows } : null;
    }
    case 'clear': return { op: 'clear' };
    default: return null;
  }
}
// The student's own ink on a kept whiteboard: pen (p) and highlighter (m) strokes, and typed words (t).
export function cleanInk(list) {
  let size = 0;
  return (Array.isArray(list) ? list : []).slice(0, 5000).flatMap((x) => {
    const c = Math.round(num(x?.c, 0, 5, 0));
    if (x?.k === 't') { const t = typeof x.t === 'string' ? x.t.slice(0, 600) : ''; size += t.length; return t.trim() ? [{ k: 't', c, x: num(x.x, 0, 720, 0), y: num(x.y, 0, 60000, 0), s: num(x.s, 12, 60, 26), t }] : []; }
    if (x?.k !== 'p' && x?.k !== 'm' || !Array.isArray(x.p) || x.p.length < 2 || x.p.length % 2 || !x.p.every(Number.isFinite)) return [];
    size += x.p.length; if (size > 300000 || x.p.length > 12000) return [];
    return [{ k: x.k, c, w: num(x.w, 1, 60, 4), p: x.p.map((v) => Math.max(0, Math.min(60000, v))) }];
  });
}
export function cleanStep(raw, valid) {
  const say = plain(raw?.say, 600), draw = (Array.isArray(raw?.draw) ? raw.draw : raw?.draw ? [raw.draw] : []).map(cleanDraw).filter(Boolean).slice(0, 4);
  if (!say && !draw.length) return null;
  return { say, draw, ...(raw.ask === true && say && { ask: true }), passages: [...new Set((Array.isArray(raw.passages) ? raw.passages : []).map((n) => cite(n, valid)).filter(Boolean))].slice(0, 4) };
}
export const stepsText = (steps) => steps.map((s) => s.say + s.passages.map((n) => ` [${n}]`).join('')).filter(Boolean).join(' ');
// A long opening is cut at its first natural pause, so the voice can start sooner.
export function quickStart(step) {
  if (step.say.length < 75) return [step];
  const at = [...step.say.matchAll(/[,;:.!?] | (?=(?:because|while|but|so|which|when) )/g)].map((x) => x.index + x[0].length).find((i) => i > 14 && i < step.say.length - 14);
  return at ? [{ say: step.say.slice(0, at).trim(), draw: [], passages: [] }, { ...step, say: step.say.slice(at).trim() }] : [step];
}

const texts = (v, n, max) => (Array.isArray(v) ? v : []).map((x) => str(x, max)).filter(Boolean).slice(0, n);
export function cleanTeachback(raw, valid) {
  const wrong = (Array.isArray(raw?.wrong) ? raw.wrong : []).map((w) => ({ said: str(w?.said, 400), fix: str(w?.fix, 600), passage: cite(w?.passage, valid) })).filter((w) => w.fix).slice(0, 6);
  const missing = (Array.isArray(raw?.missing) ? raw.missing : []).map((w) => ({ idea: str(w?.idea, 500), passage: cite(w?.passage, valid) })).filter((w) => w.idea).slice(0, 6);
  const summary = str(raw?.summary, 800);
  if (!summary) throw new Error('Incomplete feedback');
  return { score: Math.round(num(raw.score, 0, 100, 0)), summary, right: texts(raw.right, 6, 400), wrong, missing, question: str(raw.question, 400) };
}
export function cleanGuide(raw, valid) {
  const lines = (Array.isArray(raw?.lines) ? raw.lines : []).flatMap((l) => {
    const heading = str(l?.heading, 120), text = str(l?.text, 400).replace(/_{2,}/g, '____'), answer = str(l?.answer, 60);
    if (heading && !text) return [{ heading }];
    return text.split('____').length === 2 && answer ? [{ text, answer, passage: cite(l.passage, valid) }] : [];
  }).slice(0, 30);
  if (lines.filter((l) => l.answer).length < 4) throw new Error('Too few lines');
  return lines;
}
// Forgiving comparison for filled-in blanks: case, accents, punctuation, "the" and a plural s do not matter.
export const sameAnswer = (a, b) => {
  const n = (s) => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}%+\- ]/gu, ' ').replace(/\b(the|an?)\b/g, ' ').replace(/\s+/g, ' ').trim().split(' ').map((w) => (w.length > 3 ? w.replace(/s$/, '') : w)).join(' ');
  return n(a) !== '' && n(a) === n(b);
};
