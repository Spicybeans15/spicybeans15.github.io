// The final test of a whole textbook: every unit, no hints until the end, then what to read again and a certificate.
// Both versions of Cairn use this file.
export const PASS = 0.8;
export const passed = (right, total) => total > 0 && right / total >= PASS;
// How each unit went, and the lessons behind the missed questions.
export function units(chapters, questions, said) {
  return chapters.map((c, ch) => { const mine = questions.map((q, i) => ({ q, ok: said[i] === q.b })).filter((x) => x.q.ch === ch); return { title: c.title, right: mine.filter((x) => x.ok).length, total: mine.length, again: [...new Set(mine.filter((x) => !x.ok && x.q.L).map((x) => x.q.L))] }; }).filter((u) => u.total);
}
const mix = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

// about: { title, chapters: [{ title, lessons: [title] }], questions: [{ f, b, w, ch, L }], best: [right, total, time] or null, name, lesson(key) gives a link, back is a link, save(right, total), print }
export function finalTest({ h, inline, pebble, cheer }, about) {
  const box = h('div', { class: 'final' }), date = (t) => new Date(t).toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' }); let best = about.best, name = about.name ?? '';
  const put = (...x) => { box.replaceChildren(...x.filter(Boolean)); if (box.isConnected) box.scrollIntoView({ block: 'start' }); };
  const paper = (right, total, t) => {
    const who = h('span', { class: 'cert-name' }, name || 'Your name'), field = h('input', { type: 'text', maxlength: 60, value: name, placeholder: 'Your name', 'aria-label': 'Name on the certificate', oninput: (e) => { name = e.target.value.trim(); who.textContent = name || 'Your name'; } });
    return h('section', { class: 'cert-box' }, h('div', { class: 'cert' }, h('div', { class: 'cert-in' }, pebble('cheer'), h('small', {}, 'Cairn certificate'), who, h('p', {}, 'passed the final test in'), h('strong', {}, about.title), h('p', {}, `with ${right} of ${total} right, on ${date(t)}`))),
      h('div', { class: 'desk-row no-print' }, field, about.print ? h('button', { class: 'btn', type: 'button', onclick: () => print() }, 'Print it') : h('span', { class: 'soft small' }, 'Take a screenshot to keep it.')));
  };
  const intro = () => put(h('section', { class: 'sheet stack' }, h('p', {}, `${about.covers ?? `${about.questions.length} questions from all ${about.chapters.length} units.`} There is no clock. You can go back and change answers, and nothing is marked until you hand it in.`), h('p', {}, `Get ${Math.ceil(about.questions.length * PASS)} right to ${about.plain ? 'be on track' : 'pass and earn a certificate'}.`), best && h('p', { class: 'soft' }, `Your best so far: ${best[0]} of ${best[1]}.`), h('div', {}, h('button', { class: 'btn go', type: 'button', onclick: run }, best ? 'Take it again' : 'Start'))), best && !about.plain && passed(...best) && paper(...best));
  function run() {
    const set = mix(about.questions), opts = set.map((q) => mix([q.b, ...q.w])), said = set.map(() => undefined); let i = 0;
    const dots = set.map((_, k) => h('button', { type: 'button', class: 'final-dot', onclick: () => { i = k; show(); } }, String(k + 1))), body = h('section', { class: 'sheet stack' }), left = () => said.filter((x) => x === undefined).length;
    const mark = () => dots.forEach((d, k) => { d.classList.toggle('said', said[k] !== undefined); d.setAttribute('aria-current', String(k === i)); d.setAttribute('aria-label', `Question ${k + 1}, ${said[k] === undefined ? 'not answered' : 'answered'}`); });
    const show = () => {
      const q = set[i], last = i === set.length - 1, bs = opts[i].map((o) => h('button', { class: 'drill-opt', type: 'button', 'aria-pressed': String(said[i] === o), onclick: () => { said[i] = o; bs.forEach((b, k) => b.setAttribute('aria-pressed', String(opts[i][k] === o))); hand.textContent = 'Hand it in'; hand.sure = false; mark(); } }, inline(o)));
      const hand = h('button', { class: last || !left() ? 'btn go' : 'btn', type: 'button', onclick: () => { if (left() && !hand.sure) { hand.sure = true; hand.textContent = `${left()} not answered. Hand it in anyway?`; return; } end(set, said); } }, 'Hand it in');
      body.replaceChildren(h('small', { class: 'soft' }, `Question ${i + 1} of ${set.length}`), h('p', { class: 'drill-q' }, inline(q.f)), h('div', { class: 'drill-opts' }, bs), h('div', { class: 'final-nav' }, h('button', { class: 'btn', type: 'button', disabled: i === 0, onclick: () => { i--; show(); } }, 'Back'), !last && h('button', { class: 'btn go', type: 'button', onclick: () => { i++; show(); } }, 'Next'), (last || !left()) && hand)); mark();
    };
    show(); put(body, h('nav', { class: 'final-dots', 'aria-label': 'Questions' }, dots));
  }
  function end(set, said) {
    const right = set.filter((q, i) => said[i] === q.b).length, ok = passed(right, set.length), t = Date.now(), title = (key) => { const [c, l] = key.split('-').map(Number); return about.chapters[c].lessons[l]; };
    if (!best || right > best[0]) best = [right, set.length, t]; about.save(right, set.length, set, said); if (ok) cheer?.();
    const missed = set.map((q, i) => ({ q, said: said[i] })).filter((x) => x.said !== x.q.b);
    put(h('section', { class: 'sheet stack final-end' }, pebble(ok ? 'cheer' : 'think'), h('h2', { role: 'status' }, `${right} of ${set.length} right`), h('p', {}, ok ? about.plain ? 'You’re ready for units like these.' : 'You passed. That is the whole book.' : `${Math.ceil(set.length * PASS) - right} more to ${about.plain ? 'be on track' : 'pass'}. Read the lessons below again, then come back in a day or two.`), h('div', { class: 'final-nav' }, h('button', { class: ok ? 'btn' : 'btn go', type: 'button', onclick: run }, 'Take it again'), h('a', { class: 'btn', href: about.back }, 'Back to the textbook'))),
      ok && !about.plain && paper(right, set.length, t),
      h('section', { class: 'sheet stack' }, h('h2', {}, 'Unit by unit'), units(about.chapters, set, said).map((u) => { const bar = h('i'); bar.style.width = `${u.right / u.total * 100}%`; return h('div', { class: 'final-unit' }, h('strong', {}, u.title), h('span', {}, `${u.right} of ${u.total}`), h('span', { class: 'medal-bar' }, bar), u.again.length > 0 && h('small', {}, 'Read again: ', u.again.flatMap((k, i) => [i > 0 && ', ', h('a', { href: about.lesson(k) }, title(k))]))); })),
      missed.length > 0 && h('section', { class: 'sheet stack' }, h('h2', {}, 'The ones you missed'), h('ul', { class: 'final-missed' }, missed.map(({ q, said: s }) => h('li', {}, h('strong', {}, inline(q.f)), h('span', {}, 'Answer: ', inline(q.b)), h('small', { class: 'soft' }, s === undefined ? 'You left it blank.' : ['You said: ', inline(s)]))))));
  }
  intro(); return box;
}
