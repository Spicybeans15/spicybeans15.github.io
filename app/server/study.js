// Daily goal, streak and today's plan. Days follow this computer's clock.
export const GOALS = [5, 10, 15, 30, 45, 90];
export const dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const shift = (t, days) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days).getTime(); };
export const dayStart = (t) => shift(t, 0);
export const nextDay = (t) => shift(t, 1);
export const lastDays = (t, n) => Array.from({ length: n }, (_, i) => dayKey(shift(t, i - n + 1)));

// Today only adds to the streak; an unfinished today never breaks it.
export function streak(met, t) {
  let n = met.has(dayKey(t)) ? 1 : 0;
  while (met.has(dayKey(shift(t, -(n + (met.has(dayKey(t)) ? 0 : 1)))))) n++;
  return n;
}

// Fills the minutes left today: cards about to be forgotten first, then lessons, then practice.
export function planToday(left, due, books) {
  const steps = [];
  const add = (kind, minutes, title, href) => { steps.push({ kind, minutes, title, href }); left -= minutes; };
  if (left <= 0) return steps;
  if (due) { const n = Math.min(due, Math.max(8, Math.round(left * 2))); add('cards', Math.max(1, Math.ceil(n / 4)), `Review ${n} card${n === 1 ? '' : 's'}`, '#/review'); }
  const open = books.filter((b) => b.next);
  const share = Math.max(1, Math.round((left * 0.65) / 6));
  for (let i = 0; i < Math.min(open.length, share) && left >= 3; i++) add('route', 6, `${open[i].title}: ${open[i].next}`, `#/n/${open[i].id}/route`);
  const ready = books.filter((b) => b.material);
  const extra = [['quiz', 6, 'Take a quiz'], ['games', 5, 'Play a round'], ['tutor', 8, 'Explain it back to the tutor'], ['podcast', 8, 'Listen to an episode'], ['quiz', 20, 'Try a mock exam']];
  for (let i = 0; ready.length && i < extra.length && left >= 4; i++) { const b = ready[i % ready.length]; if (extra[i][1] <= left + 3) add(extra[i][0], extra[i][1], `${extra[i][2]}: ${b.title}`, `#/n/${b.id}/${extra[i][0]}${extra[i][0] === 'tutor' ? '/explain' : ''}`); }
  return steps;
}

// ---------- counting back from a test ----------
const noon = (key) => new Date(`${key}T12:00`).getTime();
export const daysBetween = (t, key) => Math.round((noon(key) - noon(dayKey(t))) / 864e5);
export function readDate(v, t) {
  if (v === null || v === '') return null;
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(noon(v)) || dayKey(noon(v)) !== v) return undefined;
  const n = daysBetween(t, v);
  return n >= 0 && n <= 730 ? v : undefined;
}
// The last days are kept for review and the lessons are spread over the days before them.
// Lessons finished today still count toward today, so the plan does not move as you work through it.
export function testPlan({ date, now: t, left, doneToday = 0 }) {
  const days = daysBetween(t, date);
  if (days < 0) return { date, days, today: 0, plan: [] };
  const review = days >= 10 ? 3 : days >= 5 ? 2 : days >= 2 ? 1 : 0, learn = Math.max(1, days - review), total = left.length + doneToday;
  const upTo = (i) => Math.ceil(((i + 1) * total) / learn), plan = [];
  for (let i = 0, at = 0; i < learn; i++) {
    const to = Math.max(0, upTo(i) - doneToday), lessons = left.slice(at, Math.max(at, to)); at = Math.max(at, to);
    if (lessons.length) plan.push({ day: dayKey(shift(t, i)), lessons });
  }
  const jobs = { 1: ['mock'], 2: ['mock', 'light'], 3: ['explain', 'mock', 'light'] }[review] ?? [];
  jobs.forEach((job, i) => plan.push({ day: dayKey(shift(t, days - review + i)), lessons: [], review: job }));
  return { date, days, today: total ? upTo(0) : 0, plan };
}
