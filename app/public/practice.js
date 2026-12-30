// Say it another way, explain it back, mock exams, and guided notes for videos.
import { youtube } from './consent.js';
import { pebble, celebrate } from './mascot.js';
import { listen } from './talk.js';

const STYLES = { simpler: 'Reword it simply', five: 'Like I’m five', short: 'Make it shorter', example: 'Give me an example' };

// A small menu under an explanation.
export function another({ h, api, busy, prose, nb, icon }, text) {
  const out = h('div', { class: 'stack wide' });
  const ask = (k, label) => h('button', { class: 'btn small', type: 'button', onclick: (e) => busy(e.currentTarget, 'Rewording', async () => {
    const r = await api('POST', `/notebooks/${nb.id}/reword`, { text, style: k });
    out.prepend(h('div', { class: 'retold' }, h('small', {}, label), prose(r.text))); }) }, label);
  return h('details', { class: 'again' }, h('summary', {}, icon('spark'), 'Explain it another way'), h('div', { class: 'stack' }, h('div', { class: 'row' }, Object.entries(STYLES).map(([k, l]) => ask(k, l))), out));
}

export function teachBack({ h, api, busy, toast, prose, cite, icon, ring, nb, live }) {
  const topic = h('select', {}, h('option', { value: '' }, 'Anything in this notebook'), nb.sections.map((s) => h('option', {}, s.title)));
  const area = h('textarea', { rows: 7, 'aria-label': 'Your explanation', placeholder: 'Pretend I have never heard of it. What is it, how does it work, and why does it matter?' }), out = h('div', { class: 'wide', 'aria-live': 'polite' });
  let ear = null, queue = Promise.resolve();
  const mic = h('button', { class: 'btn', type: 'button', onclick: async () => {
    if (ear) { ear.stop(); ear = null; draw(); return; }
    mic.disabled = true;
    try {
      api('POST', '/voice/warm').catch(() => {});
      const got = await listen({ isTutorTalking: () => false, onLevel: (v) => { mic.style.setProperty('--level', v); if (!mic.isConnected && ear) { ear.stop(); ear = null; } }, onStart() {}, onEnd: (wav) => { if (wav) queue = queue.then(async () => { const { text } = await api('POST', '/voice/hear', wav); if (/\p{L}/u.test(text)) area.value = `${area.value} ${text}`.trim(); }).catch((e) => toast(e.message)); } });
      if (!mic.isConnected) got.stop(); else ear = got;
    } catch { toast('The microphone is blocked or missing. You can type instead.'); }
    mic.disabled = false; draw();
  } });
  const draw = () => { mic.replaceChildren(icon('record'), ear ? 'Stop listening' : 'Say it out loud'); mic.classList.toggle('hot', Boolean(ear)); }; draw();
  const send = h('button', { class: 'btn go', onclick: () => busy(send, 'Listening closely', async () => {
    ear?.stop(); ear = null; draw(); await queue;
    if (!area.value.trim()) throw new Error('Say or write your explanation first.');
    const r = await api('POST', `/notebooks/${nb.id}/teachback`, { topic: topic.value, text: area.value });
    const list = (title, items, cls) => items.length > 0 && h('section', { class: `found ${cls}` }, h('h3', {}, title), h('ul', {}, items));
    out.replaceChildren(h('div', { class: 'sheet stack' }, h('div', { class: 'row' }, pebble(r.score >= 80 ? 'cheer' : 'think'), h('div', {}, h('h2', {}, ring(r.score, 100), `${r.score}% covered`), prose(r.summary))),
      list('You explained well', r.right.map((x) => h('li', {}, x)), 'good'), list('Needs fixing', r.wrong.map((x) => h('li', {}, x.said && h('q', {}, x.said), ' ', x.fix, ' ', cite(x.passage))), 'bad'), list('You left out', r.missing.map((x) => h('li', {}, x.idea, ' ', cite(x.passage))), 'gap'),
      r.question && h('p', {}, h('strong', {}, 'Think about this: '), r.question), h('p', { class: 'soft' }, 'Edit your explanation above and try again to raise the score.')));
    out.scrollIntoView({ block: 'nearest' }); if (r.score >= 80) celebrate('You could teach this!', 'Explaining it is the best proof you know it.');
  }) }, 'Check my explanation');
  return [h('div', { class: 'notice stack' }, h('div', { class: 'row' }, pebble('happy'), h('div', {}, h('h2', {}, 'Explain it back'), h('p', { class: 'soft' }, 'Teach the topic to Pebble in your own words. You will see what you got right, what is off, and what you missed.'))),
    h('label', { class: 'field' }, 'Topic', topic), h('label', { class: 'field' }, 'Your explanation', area), h('div', { class: 'row' }, send, live && mic)), out, h('a', { href: `#/n/${nb.id}/tutor` }, 'Back to the tutor')];
}

export function examPage({ h, questions, api, nb, clock, plural }, z) {
  const box = h('div', { class: 'sheet stack' }), url = `/notebooks/${nb.id}/quizzes/${z.id}/attempt`;
  const begin = () => {
    const end = Date.now() + z.minutes * 60000, time = h('strong', { role: 'timer' }), bar = h('div', { class: 'exam-bar' }, time);
    let finished = false;
    const form = questions(z.questions, 'Hand in', (answers) => api('POST', url, { answers }), (r) => {
      finished = true; clearInterval(t); nb.mistakes = r.mistakes; z.best = Math.max(z.best || 0, r.score); bar.replaceChildren(h('strong', {}, `${Math.round(r.score / r.total * 100)}%`)); bar.scrollIntoView({ block: 'center' });
      form.lock();
      if (r.score / r.total >= 0.8) celebrate('Exam passed!', `${r.score} of ${r.total} right.`, true);
    }, { blanks: true });
    const show = () => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); time.textContent = `${clock(s)} left`; bar.classList.toggle('late', s < 60); return s; };
    const t = setInterval(() => { if (!box.isConnected) return clearInterval(t); if (!show() && !finished) { clearInterval(t); form.submit(); } }, 500);
    show(); box.replaceChildren(h('h2', {}, z.topic), bar, form);
  };
  box.append(h('h2', {}, z.topic), h('p', {}, `${plural(z.questions.length, 'question')}, ${z.minutes} minutes. The clock starts when you do, and your answers are handed in when it runs out. Blank answers count as wrong.`), z.best !== null && h('p', { class: 'soft' }, `Your best so far: ${z.best} of ${z.questions.length}`) || '', h('button', { class: 'btn go', onclick: begin }, 'Start the clock'));
  return [box, h('a', { href: `#/n/${nb.id}/quiz` }, 'All quizzes')];
}

export function watchPage({ h, api, busy, toast, cite, nb, adopt, repaint, inline }, vid) {
  const own = nb.sources.filter((s) => s.videoId && s.approved).map((s) => ({ id: s.videoId, title: s.name, by: 'Your video', chapter: 'Your videos' }));
  const all = [...nb.videos, ...own], v = all.find((x) => x.id === vid);
  if (!v) {
    if (!all.length) return [h('div', { class: 'notice stack' }, h('p', {}, 'No videos here yet. Textbook courses come with some, and you can add a YouTube link under Sources.'))];
    return [...new Set(all.map((x) => x.chapter))].map((c) => h('section', { class: 'group' }, h('h2', {}, c), h('div', { class: 'books' }, all.filter((x) => x.chapter === c).map((x) => h('a', { class: 'book video', href: `#/n/${nb.id}/watch/${x.id}` }, h('span', { class: 'still' }), h('strong', {}, x.title), h('small', {}, x.by), nb.guides.some((g) => g.video === x.id) && h('small', {}, 'Guided notes ready'))))));
  }
  const g = nb.guides.find((x) => x.video === v.id);
  const frame = h('div', { class: 'watch' }, youtube(h, v.id, v.title), h('p', {}, h('strong', {}, v.title), h('small', { class: 'soft' }, ` ${v.by} · `), h('a', { class: 'small', href: `https://www.youtube.com/watch?v=${v.id}`, target: '_blank', rel: 'noopener noreferrer' }, 'Open on YouTube')));
  let notes;
  if (!g) notes = h('div', { class: 'notice stack' }, h('h2', {}, 'Guided notes'), h('p', {}, 'A page of notes with blanks to fill in as you watch.'), h('p', { class: 'soft small' }, 'The AI cannot watch the video, so the notes are based on your text for this topic. The video may use a different order or words.'), h('button', { class: 'btn go', onclick: (e) => busy(e.target, 'Writing guided notes', async () => { const at = location.hash; if (adopt(await api('POST', `/notebooks/${nb.id}/guides`, { video: v.id })) && location.hash === at) repaint(); }) }, 'Make guided notes'));
  else {
    const inputs = [], marks = [], url = `/notebooks/${nb.id}/guides/${g.id}`, values = () => inputs.map((i) => i?.value ?? '');
    const save = () => { g.filled = values(); return api('PUT', url, { filled: g.filled }).catch((e) => toast(e.message)); };
    const lines = g.lines.map((l, i) => {
      if (l.heading) return h('h3', {}, l.heading);
      const [a, b] = l.text.split('____'), input = h('input', { type: 'text', class: 'blank', value: g.filled[i] ?? '', 'aria-label': `Blank: ${a} … ${b}`, autocomplete: 'off', onchange: save });
      inputs[i] = input; marks[i] = h('span', { class: 'mark' });
      return h('p', { class: 'guide-line' }, a.trim() && inline(a), ' ', input, ' ', /^[\s.,;:!?]*$/.test(b) ? b.trim() : inline(b), ' ', cite(l.passage), marks[i]);
    });
    const check = (reveal) => async (e) => busy(e.target, 'Checking', async () => {
      const { results } = await api('PUT', url, { filled: values(), check: true, reveal }); g.filled = values(); let right = 0, total = 0;
      results.forEach((r, i) => { if (!r) return; total++; if (r.right) right++; inputs[i].classList.toggle('ok', r.right); inputs[i].classList.toggle('no', !r.right && (reveal || Boolean(inputs[i].value.trim()))); marks[i].textContent = reveal && !r.right ? ` ${r.answer}` : ''; });
      score.textContent = `${right} of ${total} filled in right`; if (right === total) celebrate('Every blank filled!', 'Those notes are yours now.');
    });
    const score = h('span', { role: 'status' });
    notes = h('div', { class: 'sheet stack guide' }, h('h2', {}, 'Guided notes'), h('div', { class: 'wide' }, lines), h('div', { class: 'row' }, h('button', { class: 'btn go', onclick: check(false) }, 'Check my notes'), h('button', { class: 'btn', onclick: check(true) }, 'Show answers'), score), h('p', { class: 'soft small' }, 'Based on your text for this topic, not on the video itself.'));
  }
  return [h('div', { class: 'watch-grid' }, frame, notes), h('a', { href: `#/n/${nb.id}/watch` }, 'All videos')];
}
