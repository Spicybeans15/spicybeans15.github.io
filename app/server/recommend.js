// What to pick up again, and ideas for the next session. It only uses what is already on this computer; no AI is asked.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'courses', 'sites.json');
export const SITES = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
const COMMON = new Set('about after also another answer because before being between both change different each every find first from have into like make more most much other over parts people same some such than that their them then there these they this through time using what when where which while with work would your solve write test tests basic basics introduction honors chapter lesson'.split(' '));
export const wordsOf = (s) => new Set((s.toLowerCase().match(/\p{L}{4,}/gu) ?? []).map((w) => w.replace(/(ies)$/, 'y').replace(/([^s])s$/, '$1')).filter((w) => !COMMON.has(w)));

// Which textbook chapter is closest to the student's own notebook? Words that few chapters share count for more.
export function matcher(courses) {
  const chapters = [...courses.values()].filter((c) => !c.base).flatMap((c) => c.chapters.map((x) => ({ course: c, chapter: x, words: wordsOf([c.title, x.title, ...x.sections.map((s) => s.title)].join(' ')), deep: wordsOf(x.sections.map((s) => s.text).join(' ')) })));
  const seen = new Map(); for (const c of chapters) for (const w of c.deep) seen.set(w, (seen.get(w) ?? 0) + 1);
  const worth = (w) => Math.log(1 + chapters.length / (seen.get(w) ?? 1));
  return (text) => {
    const mine = [...wordsOf(text)]; let best = null;
    for (const c of chapters) {
      const score = mine.reduce((n, w) => n + (c.words.has(w) ? 2 * worth(w) : c.deep.has(w) ? worth(w) : 0), 0) / Math.sqrt(20 + c.deep.size);
      if (!best || score > best.score) best = { ...c, score };
    }
    return best && best.score > 0.9 ? best : null;
  };
}

// f: facts about the notebook studied most. Returns up to six ideas, the most useful first.
export function ideas(f) {
  const out = [], to = (page) => `#/n/${f.id}/${page}`, add = (kind, title, why, href, outside = false) => out.push({ kind, title, why, href, outside });
  if (f.due) add('cards', `Review ${f.due} card${f.due === 1 ? '' : 's'}`, 'They are due, so now is when they help most.', to('cards'));
  if (f.weak) add('quiz', `Try again: ${f.weak.topic}`, `You got ${f.weak.best} of ${f.weak.total} last time.`, to(`quiz/${f.weak.id}`));
  if (f.next) add('route', f.next.title, f.next.started ? 'You started this lesson. Finish it.' : 'The next lesson on your route.', to('route'));
  if (f.video) add('watch', f.video.title, `A video by ${f.video.by}${f.video.inside ? ', with guided notes' : ''}`, f.video.inside ? `#/n/${f.video.inside}/watch/${f.video.id}` : `https://www.youtube.com/watch?v=${f.video.id}`, !f.video.inside);
  if (f.book) add('book', `${f.book.title}: ${f.book.chapter}`, 'A textbook chapter close to your notes.', `#/textbooks/${f.book.id}`);
  if (f.lastDone) add('tutor', `Explain “${f.lastDone}”`, 'Say it in your own words and see what is missing.', to('tutor/explain'));
  if (f.site) add('site', f.site[0], f.site[2], f.site[1], true);
  if (!f.weak && f.material) add('games', f.cards >= 4 ? 'Play a quick round' : 'Take a short quiz', f.cards >= 4 ? 'Pair up or Climb, with your own cards.' : 'See what has stuck so far.', to(f.cards >= 4 ? 'games' : 'quiz'));
  return out.slice(0, 6);
}
