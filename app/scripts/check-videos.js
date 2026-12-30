// Rebuilds courses/videos.json from courses/videos.txt, taking titles from YouTube's public oEmbed service.
// Videos that are gone or cannot be embedded are reported and left out. Run: node scripts/check-videos.js
import fs from 'node:fs';
import { loadCourses } from '../server/courses.js';

const books = loadCourses(), out = {}, jobs = [];
let course, chapter;
for (const line of fs.readFileSync('courses/videos.txt', 'utf8').split(/\r?\n/)) {
  if (!line.trim()) continue;
  if (line.startsWith('# ')) { course = line.slice(2).trim(); if (!books.has(course)) throw new Error(`No course ${course}`); out[course] = {}; continue; }
  const at = line.indexOf('|'); chapter = line.slice(0, at).trim();
  if (!books.get(course).chapters.some((c) => c.title === chapter)) throw new Error(`No chapter ${course}/${chapter}`);
  const list = out[course][chapter] = [];
  line.slice(at + 1).trim().split(/\s+/).forEach((id, i) => jobs.push({ id, i, list, where: `${course}/${chapter}` }));
}
let bad = 0;
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let j = jobs.shift(); j; j = jobs.shift()) {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${j.id}`)}`, { signal: AbortSignal.timeout(12000) }).catch((e) => ({ ok: false, status: e.message }));
    if (!r.ok) { bad++; console.log(`Left out ${j.id} (${j.where}): ${r.status}`); continue; }
    const v = await r.json(); j.list[j.i] = { id: j.id, title: v.title, by: v.author_name };
  }
}));
for (const c of Object.values(out)) for (const k of Object.keys(c)) { c[k] = c[k].filter(Boolean); console.log(`${k}: ${c[k].map((v) => `${v.title} [${v.by}]`).join(' ; ')}`); }
fs.writeFileSync('courses/videos.json', `${JSON.stringify(out, null, 1)}\n`);
console.log(`${bad} left out.`);
