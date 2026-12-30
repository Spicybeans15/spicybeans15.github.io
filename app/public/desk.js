// The Reference desk: things to look up, and small tools. Both versions of Cairn draw it, each passing in its own helpers.
// Also here: word lists and the short drill, because the desk, the textbooks and the pocket version all use them.
import { COUNTRIES, ELEMENTS, FRENCH, FRENCH_PEOPLE, KINDS, PEOPLE, ROOTS, SHEETS, SOLVERS, STATES, TIMELINES, UNITS, VERBS, cite, conjugate, conjugateFrench, convert, formula } from './deskdata.js';

const mix = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const svg = (tag, props = {}, ...kids) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(props)) e.setAttribute(k, v); e.append(...kids); return e; };
const flat = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
// Turns pairs into questions, with wrong answers borrowed from the other pairs.
export const askPairs = (pairs, n = 10) => mix(pairs).slice(0, n).map(([f, b]) => ({ f, b, w: mix([...new Set(pairs.map((p) => p[1]))].filter((x) => x !== b)).slice(0, 3) }));

// A short round of questions with the answer shown straight away.
export function drill({ h, inline }, make, { again = 'Go again', done, heard } = {}) {
  const box = h('div', { class: 'drill', 'aria-live': 'polite' });
  const begin = () => {
    const set = make(); let i = 0, right = 0;
    const ask = () => {
      const c = set[i], after = h('div', { class: 'drill-after' });
      const opts = mix([c.b, ...c.w]).map((o) => { const b = h('button', { class: 'drill-opt', type: 'button' }, inline(o)); b.onclick = () => {
        const ok = o === c.b; if (ok) right++; heard?.(c, ok); for (const x of opts) { x.disabled = true; if (x.what === c.b) x.classList.add('right'); } if (!ok) b.classList.add('wrong');
        after.append(h('strong', {}, ok ? 'Right' : 'Not quite'), c.why && h('p', { class: 'drill-why' }, inline(c.why)), h('button', { class: 'btn go', type: 'button', onclick: () => { i++; if (i < set.length) ask(); else end(); box.querySelector('button')?.focus({ preventScroll: true }); } }, i + 1 < set.length ? 'Next' : 'See your score')); after.lastChild.focus({ preventScroll: true });
      }; b.what = o; return b; });
      box.replaceChildren(h('small', {}, `Question ${i + 1} of ${set.length}${c.from ? ` · ${c.from}` : ''}`), h('p', { class: 'drill-q' }, inline(c.f)), h('div', { class: 'drill-opts' }, opts), after);
    };
    const end = () => { box.replaceChildren(h('p', { class: 'drill-q' }, `${right} of ${set.length} right`), h('p', {}, right === set.length ? 'All of them. Nice work.' : 'Another round will help the missed ones stick.'), h('button', { class: 'btn', type: 'button', onclick: begin }, again)); done?.(right, set.length); };
    if (set.length) ask();
  };
  begin(); return box;
}

// The key words of a textbook: look them up, or be asked about them.
export function wordList(kit, words, more, say = (m) => m) {
  const { h, inline } = kit, list = h('dl', { class: 'word-list' }), none = h('p', { class: 'soft', hidden: true }, 'Nothing like that here.');
  const draw = (q = '') => { const hit = words.filter(([w, m]) => flat(`${w} ${m}`).includes(flat(q))); list.replaceChildren(...hit.map(([w, m]) => h('div', {}, h('dt', {}, w), h('dd', {}, m)))); none.hidden = hit.length > 0; };
  draw(); const quiz = h('div', {}), start = h('button', { class: 'btn go', type: 'button', onclick: () => { start.hidden = true; quiz.replaceChildren(drill({ h, inline }, () => askPairs(words.map(([w, m]) => [say(m), w])))); quiz.querySelector('button').focus({ preventScroll: true }); } }, 'Quiz me on these');
  return h('div', { class: 'desk' }, h('div', { class: 'desk-row' }, h('input', { type: 'text', placeholder: 'Search this list', 'aria-label': 'Search this list', oninput: (e) => draw(e.target.value.trim()) }), start, more), quiz, list, none);
}

const TOOLS = [
  ['graph', 'Graphing calculator', 'Type a formula and see its shape', '#c8440f', 'M4 4v16h16M6 17c5 0 5-11 13-11'],
  ['convert', 'Unit converter', 'Length, mass, volume, temperature and more', '#1a7fa8', 'M4 8h14l-3-3M20 16H6l3 3'],
  ['elements', 'Periodic table', 'All 118 elements, and a symbol quiz', '#5a3f9e', 'M4 5h4v4H4zM4 11h4v4H4zM10 11h4v4h-4zM16 5h4v4h-4zM16 11h4v4h-4z'],
  ['timeline', 'History timelines', 'United States, world, Asia, Africa and science dates', '#7d5a1c', 'M4 12h16M7 12V7M12 12v5M17 12V7'],
  ['verbs', 'Spanish verbs', 'Any of the 20 most useful verbs, in two tenses', '#2c7a4b', 'M4 5h16v11h-8l-4 4v-4H4zM8 9h8M8 12h5'],
  ['french', 'French verbs', '20 useful verbs, now and in the past', '#2b4c9b', 'M4 5h16v11h-8l-4 4v-4H4zM8 9h8M8 12h5'],
  ['solve', 'Quick solvers', 'Quadratics, lines, averages and the grade you need', '#b8560b', 'M5 4h14v16H5zM8 7h8v3H8zM8 13h.1M12 13h.1M16 13h.1M8 17h.1M12 17h.1M16 17h.1'],
  ['states', 'States and capitals', 'All 50 United States, with a quiz', '#2f4a7c', 'M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14'],
  ['countries', 'World capitals', '56 countries, with a quiz', '#0f7d74', 'M12 3a9 9 0 1 0 .1 0M3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18'],
  ['roots', 'Word roots', 'Prefixes and roots that unlock long words', '#8c3f8f', 'M12 20v-9M12 14c-5 0-7-3-7-8 5 0 7 3 7 8M12 11c0-4 2-6 7-6 0 5-2 7-7 7'],
  ['cite', 'Citation maker', 'MLA and APA entries for your sources', '#a83d6b', 'M7 7h4v5c0 3-2 4-4 4M14 7h4v5c0 3-2 4-4 4'],
];

export function desk(kit) {
  const { h, inline, link } = kit;
  const mark = (d) => svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, svg('path', { d }));
  const tile = (id, title, about, color, d) => { const i = h('i', {}, d ? mark(d) : title[0]); i.style.background = color; return h('a', { class: 'desk-tile', href: link(id) }, i, h('span', {}, h('strong', {}, title), h('small', {}, about))); };
  const find = () => [...TOOLS.map(([id, title, about]) => ({ id, title, about })), ...SHEETS.map(({ id, title, about }) => ({ id, title, about }))];

  function index() {
    return h('div', { class: 'desk' }, h('h2', {}, 'Tools'), h('div', { class: 'desk-tiles' }, TOOLS.map((t) => tile(...t))), h('h2', {}, 'Formula and rule sheets'), h('div', { class: 'desk-tiles' }, SHEETS.map((s) => tile(s.id, s.title, s.about, s.color))));
  }

  function sheet(s) {
    const cell = (x) => (s.code ? h('pre', {}, h('code', {}, x)) : h('div', { class: 'desk-say' }, inline(x)));
    return h('div', { class: 'desk' }, kit.print && h('div', { class: 'desk-row' }, h('button', { class: 'btn', type: 'button', onclick: () => print() }, 'Print this sheet')) || '',
      s.parts.map(([title, rows]) => h('section', { class: 'desk-part' }, h('h2', {}, title), h('dl', { class: `desk-sheet${s.code ? ' code' : ''}` }, rows.map(([name, what, note]) => h('div', {}, h('dt', {}, name), h('dd', {}, cell(what), note && h('small', {}, note))))))));
  }

  function elements() {
    const info = h('div', { class: 'el-info', role: 'status' }), cells = [];
    const pick = (e) => { for (const c of cells) c.setAttribute('aria-pressed', String(c.n === e.n)); info.className = `el-info k-${e.kind}`; info.replaceChildren(h('b', {}, e.sym), h('div', {}, h('strong', {}, e.name), h('span', {}, `Number ${e.n} · ${KINDS[e.kind]}`), h('span', {}, `Atomic mass ${e.mass}${e.pull ? ` · Electronegativity ${e.pull}` : ''} · ${e.state} at room temperature${e.n > 103 ? ' (expected)' : ''}`))); };
    const table = h('div', { class: 'el-table' }, ELEMENTS.map((e) => { const b = h('button', { type: 'button', class: `el k-${e.kind}`, 'aria-label': `${e.name}, number ${e.n}`, 'aria-pressed': 'false', onclick: () => pick(e) }, h('small', {}, String(e.n)), e.sym); b.n = e.n; b.style.setProperty('--r', e.r); b.style.setProperty('--c', e.c); cells.push(b); return b; }));
    const seek = h('input', { type: 'text', placeholder: 'Find by name, symbol or number', 'aria-label': 'Find an element', oninput: () => { const q = seek.value.trim().toLowerCase(), hit = (e) => !q || e.name.toLowerCase().startsWith(q) || e.sym.toLowerCase() === q || String(e.n) === q; ELEMENTS.forEach((e, i) => cells[i].classList.toggle('off', !hit(e))); const one = q && (ELEMENTS.find((e) => e.sym.toLowerCase() === q) ?? ELEMENTS.find(hit)); if (one) pick(one); } });
    const quiz = h('div', {}), first = ELEMENTS.filter((e) => e.n <= 38 || [47, 50, 53, 56, 74, 78, 79, 80, 82, 86, 92].includes(e.n));
    const go = h('button', { class: 'btn go', type: 'button', onclick: () => { go.hidden = true; quiz.replaceChildren(drill(kit, () => (Math.random() < 0.5 ? askPairs(first.map((e) => [`What is the symbol for ${e.name}?`, e.sym])) : askPairs(first.map((e) => [`Which element is ${e.sym}?`, e.name]))))); } }, 'Quiz me on symbols');
    pick(ELEMENTS[0]);
    return h('div', { class: 'desk' }, h('div', { class: 'desk-row' }, seek, go), quiz, info, table, h('ul', { class: 'el-key' }, Object.entries(KINDS).map(([k, name]) => h('li', { class: `k-${k}` }, name))), h('p', { class: 'soft small' }, 'Values from PubChem, US National Library of Medicine. For elements with no stable form, the mass is that of one known isotope.'));
  }

  function converter() {
    const kinds = Object.keys(UNITS), units = (k) => (UNITS[k] ? Object.keys(UNITS[k]) : ['Celsius', 'Fahrenheit', 'Kelvin']);
    const START = { Length: ['miles', 'kilometers'], Mass: ['pounds', 'kilograms'], Volume: ['US gallons', 'liters'], Speed: ['miles per hour', 'kilometers per hour'], Energy: ['food Calories', 'kilojoules'], Pressure: ['atmospheres', 'kilopascals'], Time: ['days', 'seconds'], Temperature: ['Fahrenheit', 'Celsius'] };
    let kind = 'Length'; const pick = (label) => h('select', { 'aria-label': label, onchange: () => work() }), from = pick('From'), to = pick('To'), n = h('input', { type: 'text', inputmode: 'decimal', value: '1', 'aria-label': 'Amount', oninput: () => work() }); n.value = '1';
    const out = h('p', { class: 'big-answer', role: 'status' }), all = h('ul', { class: 'also' }), nice = (x) => (x !== 0 && (Math.abs(x) >= 1e9 || Math.abs(x) < 1e-4) ? x.toExponential(5).replace(/\.?0+e/, 'e').replace(/e\+?(-?\d+)/, ' × 10^$1') : Number(x.toPrecision(7)).toLocaleString('en', { maximumFractionDigits: 9 }));
    const show = (x) => { const [a, e] = nice(x).split('^'); return e ? [a, h('sup', {}, e)] : [a]; };
    const work = () => {
      const v = Number(n.value.replace(/,/g, '').replace('−', '-')); if (!n.value.trim() || !Number.isFinite(v)) { out.textContent = 'Type a number.'; all.replaceChildren(); return; }
      out.replaceChildren(...show(v), ` ${from.value} = `, h('strong', {}, show(convert(kind, v, from.value, to.value))), ` ${to.value}`);
      all.replaceChildren(...units(kind).filter((u) => u !== from.value && u !== to.value).map((u) => h('li', {}, show(convert(kind, v, from.value, u)), ` ${u}`)));
    };
    const tabs = kinds.map((k) => h('button', { type: 'button', class: 'pill-btn', onclick: () => set(k) }, k));
    const set = (k) => { kind = k; tabs.forEach((t, i) => t.setAttribute('aria-pressed', String(kinds[i] === k))); for (const [s, v] of [[from, START[k][0]], [to, START[k][1]]]) { s.replaceChildren(...units(k).map((u) => h('option', { value: u }, u))); s.value = v; } work(); };
    set('Length');
    return h('div', { class: 'desk' }, h('div', { class: 'pills', role: 'group', 'aria-label': 'Kind of unit' }, tabs), h('div', { class: 'converter' }, n, from, h('button', { type: 'button', class: 'btn', 'aria-label': 'Swap the units', onclick: () => { const a = from.value; from.value = to.value; to.value = a; work(); } }, '⇄'), to), out, all);
  }

  function graph() {
    const W = 720, H = 480, COLORS = ['g0', 'g1', 'g2'], rows = [], view = { x: 0, y: 0, s: 40 }; // s: pixels to one unit
    const plot = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plot', role: 'img', 'aria-label': 'Graph' }), read = h('p', { class: 'soft small', role: 'status' }, 'Drag to move. Tap or point at the graph to read a value.'); let at = null, queued = 0;
    const X = (x) => W / 2 + (x - view.x) * view.s, Y = (y) => H / 2 - (y - view.y) * view.s, back = (px) => view.x + (px - W / 2) / view.s, tidy = (v) => Number(v.toPrecision(4)).toString().replace('-', '−');
    const draw = () => {
      queued = 0; const raw = 70 / view.s, p = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 5, 10].map((k) => k * p).find((k) => k >= raw), kids = [], zeroX = Math.min(W - 34, Math.max(4, X(0))), zeroY = Math.min(H - 8, Math.max(16, Y(0)));
      for (let k = Math.ceil(back(0) / step); k * step <= back(W); k++) { const v = k * step, x = X(v); kids.push(svg('path', { d: `M${x} 0V${H}`, class: k ? 'grid' : 'axis' })); if (k) kids.push(svg('text', { x: x + 4, y: zeroY - 5 }, tidy(v))); }
      for (let k = Math.ceil((view.y - H / 2 / view.s) / step); k * step <= view.y + H / 2 / view.s; k++) { const v = k * step, y = Y(v); kids.push(svg('path', { d: `M0 ${y}H${W}`, class: k ? 'grid' : 'axis' })); if (k) kids.push(svg('text', { x: zeroX + 5, y: y - 4 }, tidy(v))); }
      const notes = [];
      rows.forEach((r, i) => {
        if (!r.f) return; let d = '', last = null;
        for (let px = 0; px <= W; px += 1) { const y = r.f(back(px)), py = Y(y); if (!Number.isFinite(y) || Math.abs(py) > 1e5) { last = null; continue; } const jump = last !== null && Math.abs(py - last) > H && (py < 0) !== (last < 0); d += `${last === null || jump ? 'M' : 'L'}${px} ${py.toFixed(1)}`; last = py; }
        if (d) kids.push(svg('path', { d, class: `curve ${COLORS[i]}` }));
        if (at !== null) { const y = r.f(at); if (Number.isFinite(y)) { kids.push(svg('circle', { cx: X(at), cy: Y(y), r: 6, class: `spot ${COLORS[i]}` })); notes.push(`${r.box.value.trim()} is ${tidy(y)}`); } }
      });
      plot.replaceChildren(...kids); if (at !== null && notes.length) read.textContent = `At x = ${tidy(at)}: ${notes.join('; ')}`;
    };
    const redraw = () => { queued ||= requestAnimationFrame(draw); };
    const addRow = (text = '') => {
      const r = { box: h('input', { type: 'text', 'aria-label': 'Formula', autocapitalize: 'off', spellcheck: 'false', placeholder: 'x^2 - 3' }), note: h('small', { class: 'bad-note', role: 'alert' }) }, name = COLORS[rows.length]; r.box.value = text;
      const run = () => { r.note.textContent = ''; r.f = null; if (r.box.value.trim()) try { r.f = formula(r.box.value); } catch (e) { r.note.textContent = e.message; } redraw(); }; r.box.oninput = run; rows.push(r);
      list.append(h('label', { class: `formula ${name}` }, h('span', {}, 'y ='), r.box, r.note)); more.hidden = rows.length === COLORS.length; run();
    };
    const list = h('div', { class: 'formulas' }), more = h('button', { class: 'btn', type: 'button', onclick: () => { addRow(); rows.at(-1).box.focus(); } }, 'Add another line');
    const zoom = (k) => { view.s = Math.min(4000, Math.max(0.05, view.s * k)); redraw(); }, spot = (e) => { const b = plot.getBoundingClientRect(); return [((e.clientX - b.left) / b.width) * W, ((e.clientY - b.top) / b.height) * H]; };
    let hold = null;
    plot.addEventListener('pointerdown', (e) => { const [x, y] = spot(e); hold = { x, y, vx: view.x, vy: view.y }; plot.setPointerCapture(e.pointerId); at = back(x); redraw(); });
    plot.addEventListener('pointermove', (e) => { const [x, y] = spot(e); if (hold && Math.hypot(x - hold.x, y - hold.y) > 5) { view.x = hold.vx - (x - hold.x) / view.s; view.y = hold.vy + (y - hold.y) / view.s; } at = back(x); redraw(); });
    for (const k of ['pointerup', 'pointercancel']) plot.addEventListener(k, () => { hold = null; });
    addRow('x^2 - 3'); addRow('2sin(x)');
    const examples = ['1/x', 'sqrt(x)', 'abs(x) - 2', '2^x', 'ln(x)', 'x^3 - 4x'].map((f) => h('button', { type: 'button', class: 'pill-btn', onclick: () => { rows[0].box.value = f; rows[0].box.oninput(); } }, f));
    return h('div', { class: 'desk' }, list, h('div', { class: 'desk-row' }, more, h('button', { class: 'btn', type: 'button', onclick: () => zoom(1.5) }, 'Zoom in'), h('button', { class: 'btn', type: 'button', onclick: () => zoom(1 / 1.5) }, 'Zoom out'), h('button', { class: 'btn', type: 'button', onclick: () => { Object.assign(view, { x: 0, y: 0, s: 40 }); redraw(); } }, 'Center')), plot, read, h('h2', {}, 'Try one'), h('div', { class: 'pills' }, examples), h('p', { class: 'soft small' }, 'You can use + − * / ^, brackets, pi, e, sqrt, abs, sin, cos, tan, ln, log and exp. Angles are in radians.'));
  }

  // Six events in a jumble: tap them from the earliest to the latest.
  function inOrder(rows, year) {
    const box = h('div', { class: 'drill', 'aria-live': 'polite' });
    const begin = () => {
      const years = new Map(mix(rows).map((r) => [r[0], r])), set = mix([...years.values()]).slice(0, 6), right = [...set].sort((a, b) => a[0] - b[0]), done = h('ol', { class: 'dates' }), note = h('p', { class: 'soft' }, 'Tap the earliest one first.'); let slips = 0;
      const left = h('div', { class: 'drill-opts' }, set.map((r) => { const b = h('button', { class: 'drill-opt', type: 'button', onclick: () => {
        const next = right[done.children.length]; if (r !== next) { slips++; b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 700); note.textContent = 'Something else came before that.'; return; }
        b.remove(); done.append(h('li', {}, h('b', {}, year(r[0])), h('span', {}, r[1]))); note.textContent = done.children.length < 6 ? 'Right. What came next?' : slips ? `All in order, with ${slips} ${slips === 1 ? 'slip' : 'slips'}.` : 'All in order, and not one slip!';
        if (done.children.length === 6) { const again = h('button', { class: 'btn go', type: 'button', onclick: begin }, 'Six more'); left.replaceChildren(again); again.focus({ preventScroll: true }); } else left.querySelector('button').focus({ preventScroll: true }); } }, r[1].replace(/, about this time$/, '')); return b; }));
      box.replaceChildren(h('p', { class: 'drill-q' }, 'Which came first?'), note, done, left);
    };
    begin(); return box;
  }
  function timeline() {
    const year = (y) => (y < 0 ? `${(-y).toLocaleString('en', { useGrouping: y <= -10000 })} BCE` : String(y)), body = h('div', { class: 'desk' }), tabs = TIMELINES.map((t) => h('button', { type: 'button', class: 'pill-btn', onclick: () => show(t) }, t.title));
    const show = (t) => {
      tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(TIMELINES[i] === t)));
      const quiz = h('div', { hidden: true }), list = h('ol', { class: 'dates' }, t.rows.map(([y, what]) => h('li', {}, h('b', {}, year(y)), h('span', {}, what))));
      // The dates are out of sight while a game is on.
      const play = (x) => { quiz.replaceChildren(x); quiz.hidden = false; list.hidden = true; back.hidden = false; }, back = h('button', { class: 'btn', type: 'button', hidden: true, onclick: () => { quiz.hidden = back.hidden = true; list.hidden = false; } }, 'Show the dates');
      const go = h('button', { class: 'btn go', type: 'button', onclick: () => play(drill(kit, () => mix(t.rows).slice(0, 8).map(([y, what]) => ({ f: what.replace(/, about this time$/, ''), b: year(y), w: [...new Set(t.rows.map((r) => r[0]))].filter((o) => o !== y).sort((a, b) => Math.abs(a - y) - Math.abs(b - y)).slice(0, 5).sort(() => Math.random() - 0.5).slice(0, 3).map(year) })))) }, 'Quiz me on these dates'), sort = h('button', { class: 'btn', type: 'button', onclick: () => play(inOrder(t.rows, year)) }, 'Put events in order');
      body.replaceChildren(h('div', { class: 'desk-row' }, go, sort, back), quiz, list);
    };
    show(TIMELINES[0]); return h('div', { class: 'desk' }, h('div', { class: 'pills', role: 'group', 'aria-label': 'Timeline' }, tabs), body);
  }

  function verbs(set = VERBS, people = PEOPLE, bend = conjugate, first = 'ser', past = 'Finished past', skip = 4) {
    const names = Object.keys(set), body = h('div', {}), tabs = names.map((v) => h('button', { type: 'button', class: 'pill-btn', onclick: () => show(v) }, v));
    const show = (v) => { tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(names[i] === v))); const c = bend(v); body.replaceChildren(h('h2', {}, v), h('p', {}, set[v][0], c.regular ? '. Regular: every verb ending the same way follows this pattern.' : /^(finir|vendre)$/.test(v) ? '. The model for many verbs with this ending.' : '. Irregular, so learn its forms.', c.etre ? ' Its past uses être, so the ending matches the person: add -e for a woman.' : ''), h('table', { class: 'verb' }, h('thead', {}, h('tr', {}, h('th', {}, 'Who'), h('th', {}, 'Now'), h('th', {}, past))), h('tbody', {}, people.map((p, i) => h('tr', {}, h('th', {}, p), h('td', {}, c.now[i]), h('td', {}, c.then[i])))))); };
    show(first); const real = names.filter((v) => v !== 'gustar'), quiz = h('div', {});
    const make = () => mix(real.flatMap((v) => people.map((p, i) => [v, p, i]).filter(([, , i]) => i !== skip))).slice(0, 10).map(([v, p, i], k) => { const tense = k % 2 ? 'then' : 'now', all = bend(v), b = all[tense][i]; return { f: `${v}, ${p.split(',')[0]}, ${k % 2 ? past.toLowerCase() : 'now'}`, b, w: mix([...new Set([...all.now, ...all.then])].filter((x) => x !== b)).slice(0, 3) }; });
    const go = h('button', { class: 'btn go', type: 'button', onclick: () => { go.hidden = true; quiz.replaceChildren(drill(kit, make)); } }, 'Quiz me on verb forms');
    return h('div', { class: 'desk' }, h('div', { class: 'desk-row' }, go), quiz, h('div', { class: 'pills', role: 'group', 'aria-label': 'Verb' }, tabs), body);
  }

  const list = (words, say) => wordList(kit, words, null, say);
  function solvers() {
    const num = (s) => Number(s.trim().replace('−', '-').replace(/,(?=\d{3}\b)/g, ''));
    return h('div', { class: 'desk solvers' }, SOLVERS.map((s) => {
      const out = h('ul', { class: 'solved', 'aria-live': 'polite' }), inputs = s.fields.map(([key, label, start, kind]) => [key, label, kind, h('input', { type: 'text', value: start, oninput: () => work() })]);
      const work = () => { const v = {}; let bad = false; for (const [key, , kind, i] of inputs) { const x = kind ? i.value.replace(/−/g, '-').split(/[\s,;]+/).filter(Boolean).map(Number) : num(i.value); if (kind ? x.some((n) => !Number.isFinite(n)) : !i.value.trim() || !Number.isFinite(x)) bad = true; v[key] = x; } out.replaceChildren(...(bad ? ['Fill in each box with a number.'] : s.solve(v)).map((l) => h('li', {}, l))); };
      for (const [, , , i] of inputs) i.value = i.getAttribute('value') ?? i.value; work();
      return h('section', { class: 'desk-part solver' }, h('h2', {}, s.title), h('p', { class: 'soft' }, s.about), h('div', { class: 'solver-row' }, inputs.map(([, label, kind, i]) => h('label', { class: kind ? 'wide' : '' }, label, i))), out);
    }));
  }

  function citations() {
    const KIND = { website: ['Web page', [['authors', 'Author', 'Maria Lopez'], ['title', 'Title of the page', ''], ['place', 'Name of the site', ''], ['date', 'Date it was put up', '', 'date'], ['url', 'Address', 'https://']]], book: ['Book', [['authors', 'Authors', 'Ann Lee and Raj Patel'], ['title', 'Title of the book', ''], ['place', 'Publisher', ''], ['date', 'Year', '2019']]], article: ['Journal article', [['authors', 'Authors', 'Ann Lee and Raj Patel'], ['title', 'Title of the article', ''], ['place', 'Name of the journal', ''], ['volume', 'Volume', ''], ['issue', 'Issue', ''], ['pages', 'Pages', '40-52'], ['date', 'Year', '2020'], ['url', 'Address or DOI', '']]] };
    const data = {}, form = h('div', { class: 'cite-form' }), out = h('div', { class: 'cite-out', 'aria-live': 'polite' }); let kind = 'website';
    const styled = (s) => s.split('_').map((x, i) => (i % 2 ? h('em', {}, x) : x));
    const work = () => { if (!data.title?.trim()) { out.replaceChildren(h('p', { class: 'soft' }, 'Fill in at least the title.')); return; } const c = cite(kind, data); out.replaceChildren(...[['MLA', c.mla], ['APA', c.apa]].map(([name, s]) => { const b = h('button', { class: 'btn', type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(s.replaceAll('_', '')); b.textContent = 'Copied'; } catch { b.textContent = 'Select the text to copy it'; } setTimeout(() => { b.textContent = 'Copy'; }, 2500); } }, 'Copy'); return h('div', { class: 'cite-entry' }, h('h3', {}, name), h('p', {}, styled(s)), b); })); };
    const tabs = Object.entries(KIND).map(([k, [name]]) => h('button', { type: 'button', class: 'pill-btn', onclick: () => set(k) }, name));
    const set = (k) => { kind = k; tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(Object.keys(KIND)[i] === k))); form.replaceChildren(...KIND[k][1].map(([key, label, hint, type]) => { const i = h('input', { type: type ?? 'text', placeholder: hint, oninput: () => { data[key] = i.value; work(); } }); if (key === 'date') data.date = ''; i.value = data[key] ?? ''; return h('label', {}, label, i); })); work(); };
    set('website');
    return h('div', { class: 'desk' }, h('div', { class: 'pills', role: 'group', 'aria-label': 'Kind of source' }, tabs), form, out, h('p', { class: 'soft small' }, 'Follows MLA 9 and APA 7. Type the title with the capitals you want: MLA capitalizes most words, APA only the first. Italics are lost when you copy, and it is worth checking against your teacher’s rules.'));
  }

  const make = { graph, convert: converter, elements, timeline, verbs: () => verbs(), cite: citations, solve: solvers, french: () => verbs(FRENCH, FRENCH_PEOPLE, conjugateFrench, 'être', 'Past', -1), states: () => list(STATES, (m) => `${m} is the capital of…`), countries: () => list(COUNTRIES, (m) => `${m} is the capital of…`), roots: () => list(ROOTS, (m) => m.replace(/ \(.*/, '')) };
  return { index, find, page(id) { const s = SHEETS.find((x) => x.id === id), t = TOOLS.find((x) => x[0] === id); return s ? { title: s.title, about: s.about, body: sheet(s) } : t ? { title: t[1], about: t[2], body: make[id]() } : null; } };
}

// A whole textbook on a page or two, for the evening before a test: goals, key words, and questions with the answers at the end.
// about: { chapters: [{ title, summary, lessons: [{ title, goal }] }], words: [[word, meaning]], questions: [{ f, b, ch }], print }
export function studySheet({ h, inline }, about) {
  const goal = (g) => { const t = String(g ?? '').replace(/^After this you can /, ''); return t.charAt(0).toUpperCase() + t.slice(1); }, list = about.chapters.flatMap((c, ch) => about.questions.filter((q) => q.ch === ch)); let n = 0;
  const answers = h('details', { class: 'sheet-answers' }, h('summary', {}, 'Show the answers'), h('ol', {}, list.map((q) => h('li', {}, inline(q.b)))));
  return h('div', { class: 'desk study-sheet' }, about.print && h('div', { class: 'desk-row' }, h('button', { class: 'btn go', type: 'button', onclick: () => { answers.open = true; print(); } }, 'Print it')),
    about.chapters.map((c, ch) => { const qs = about.questions.filter((q) => q.ch === ch), from = n + 1; n += qs.length; return h('section', {}, h('h2', {}, `${ch + 1}. ${c.title}`), c.summary && h('p', { class: 'soft' }, c.summary), h('h3', {}, 'Can you do this?'), h('ul', { class: 'can-do' }, c.lessons.map((l) => h('li', {}, goal(l.goal) || l.title))), qs.length > 0 && [h('h3', {}, 'Check yourself'), h('ol', { start: from }, qs.map((q) => h('li', {}, inline(q.f))))]); }),
    about.words.length > 0 && h('section', {}, h('h2', {}, 'Key words'), h('dl', { class: 'word-list' }, about.words.map(([w, m]) => h('div', {}, h('dt', {}, w), h('dd', {}, m))))), list.length > 0 && h('section', {}, h('h2', {}, 'Answers'), answers));
}
