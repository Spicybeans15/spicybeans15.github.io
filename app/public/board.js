// The tutor's whiteboard. Takes checked drawing steps and draws them by hand, stroke by stroke.
import katex from 'katex';
import { arrange, route, scatter, clear } from './layout.js';
import { line, rect, oval, smooth, strokes } from './ink.js';
import { PICTURES } from './pictures.js';
import { LAND } from './stamps.js';

const NS = 'http://www.w3.org/2000/svg';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const svg = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };
const jig = (n) => (Math.random() - 0.5) * n;

let maps = 0;
export function createBoard(root) {
  let queue = Promise.resolve(), run = 0;

  const wipe = (node, ms) => (ms && !calm.matches ? node.animate([{ clipPath: 'inset(-20% 100% -20% -2%)' }, { clipPath: 'inset(-20% -2% -20% -2%)' }], { duration: ms, easing: 'linear', fill: 'backwards' }).finished.catch(() => {}) : Promise.resolve());
  const stroke = (path, ms) => {
    if (!ms || calm.matches) return Promise.resolve();
    const len = path.getTotalLength();
    return path.animate([{ strokeDasharray: `${len} ${len}`, strokeDashoffset: len, fillOpacity: 0 }, { fillOpacity: 0, offset: 0.55 }, { strokeDasharray: `${len} ${len}`, strokeDashoffset: 0, fillOpacity: 1 }], { duration: ms, easing: 'ease-in-out', fill: 'backwards' }).finished.catch(() => {});
  };
  const fade = (n, ms) => (ms && !calm.matches ? n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, fill: 'backwards' }).finished.catch(() => {}) : Promise.resolve());
  function add(node) { root.append(node); return node; }
  // Keeps what is being drawn in view. Scrolling back by hand pauses that until the next drawing.
  let now = null, away = false;
  function follow(node, smooth = true) {
    now = node;
    if (away || !node?.isConnected) return;
    const a = node.getBoundingClientRect(), b = root.getBoundingClientRect(), pad = 28, room = b.height - pad * 2;
    // Something taller than the board is read from its top.
    const by = a.height > room || a.top < b.top + pad ? a.top - b.top - pad : Math.max(0, a.bottom - b.bottom + pad);
    if (Math.abs(by) > 1) root.scrollTo({ top: root.scrollTop + by, behavior: smooth && !calm.matches ? 'smooth' : 'auto' });
  }
  for (const e of ['wheel', 'touchmove', 'pointerdown', 'keydown']) root.addEventListener(e, () => { away = true; }, { passive: true });
  // A longer caption makes the board shorter, which would push the newest line out of sight.
  new ResizeObserver(() => follow(now, false)).observe(root);
  // Everything is hidden first, then revealed in order, so the layout never jumps while drawing.
  async function reveal(parts, ms, mine) {
    if (calm.matches) ms = 0;
    parts.forEach(([n]) => { n.style.visibility = 'hidden'; });
    const total = parts.reduce((a, [, w]) => a + w, 0) || 1;
    const block = parts.on ?? root.lastElementChild, whole = block && block.getBoundingClientRect().height <= root.clientHeight - 56;
    away = false;
    if (whole) follow(block);
    const start = performance.now(); let owed = 0, spent = 0, last;
    for (const [n, w, how] of parts) {
      if (mine !== run) return;
      n.style.visibility = '';
      if (!whole && !parts.on) follow(n);
      // Small strokes overlap: waiting for each one to end would make a detailed picture crawl.
      const slot = ms * w / total, done = ({ stroke, fade }[how] ?? wipe)(n, Math.max(slot, ms ? 160 : 0));
      last = done; owed += slot;
      if (owed >= 90) { if (ms) await Promise.race([done, new Promise((r) => { setTimeout(r, Math.max(0, start + spent + owed - performance.now())); })]); spent += owed; owed = 0; }
    }
    if (ms) await Promise.race([last, new Promise((r) => { setTimeout(r, 160); })]);
  }

  function words(text, x, y, { size, width, cls = '', anchor = 'middle' }) {
    const max = Math.max(5, Math.floor(width / (size * 0.52))), rows = [''];
    for (const w of text.split(' ')) { if (rows.at(-1) && (rows.at(-1) + ' ' + w).length > max) rows.push(w); else rows[rows.length - 1] = `${rows.at(-1)} ${w}`.trim(); }
    const t = svg('text', { x, y, 'font-size': size, 'text-anchor': anchor, class: cls });
    rows.forEach((r, i) => { const s = svg('tspan', { x, y: y + (i - (rows.length - 1) / 2) * size * 1.08 + size * 0.34 }); s.textContent = r; t.append(s); });
    return t;
  }
  const canvas = (h) => svg('svg', { viewBox: `0 0 1000 ${h}`, class: 'sketch' });
  const fontSize = () => Math.min(46, Math.max(27, 15 * 1000 / (root.clientWidth || 900)));

  const draws = {
    title(d) { const n = add(el('h3', 'b-title')); const t = el('span', '', d.text); n.append(t); const s = canvas(18); s.setAttribute('preserveAspectRatio', 'xMinYMid meet'); const p = svg('path', { d: line(4, 9, Math.min(980, d.text.length * 26 + 60), 9, 7), class: 'pen hot' }); s.append(p); n.append(s); return [[t, 3], [p, 1, 'stroke']]; },
    write(d) { const n = add(el('p', 'b-write')), t = el('span', '', d.text); n.append(t); return [[t, 1]]; },
    key(d) { const n = add(el('p', 'b-key')), t = el('span', '', d.text); n.append(t); return [[n, 1]]; },
    math(d) { const n = add(el('div', 'b-math')); katex.render(d.tex, n, { throwOnError: false, displayMode: true }); return [[n, 1]]; },
    flow(d) {
      const n = add(el('div', 'b-flow')), parts = [];
      d.items.forEach((t, i) => {
        if (i) { const a = svg('svg', { viewBox: '0 0 60 30', class: 'b-arrow' }), p = svg('path', { d: `${line(4, 15, 52, 15, 3)}M42 6L54 15L42 24`, class: 'pen hot' }); a.append(p); n.append(a); parts.push([p, 1, 'stroke']); }
        const b = el('div', 'b-box', t); n.append(b); parts.push([b, 2]);
      });
      return parts;
    },
    compare(d) {
      const n = add(el('div', 'b-compare')), parts = [];
      for (const [k, s] of [['l', d.left], ['r', d.right]]) { const c = el('div', `side ${k}`), h = el('h4', '', s.title); c.append(h); parts.push([h, 1]); for (const p of s.points) { const r = el('p', '', p); c.append(r); parts.push([r, 2]); } n.append(c); }
      return parts;
    },
    plot(d) {
      const curves = d.curves ?? [{ points: d.points, label: '' }], marks = d.marks ?? [], all = [...curves.flatMap((c) => c.points), ...marks.map((m) => [m.x, m.y])];
      const H = 500, s = add(canvas(H)), size = fontSize(), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]), taken = [];
      const lo = (a, z) => Math.min(...a, z), hi = (a, z) => Math.max(...a, z), x0 = lo(xs, 0), x1 = hi(xs, 0) || 1, y0 = lo(ys, 0), y1 = hi(ys, 0) || 1;
      const X = (v) => 130 + (v - x0) / (x1 - x0 || 1) * 700, Y = (v) => H - 90 - (v - y0) / (y1 - y0 || 1) * (H - 190);
      const axes = svg('path', { d: `${line(120, Y(0), 900, Y(0), 3)}M888 ${Y(0) - 9}L904 ${Y(0)}L888 ${Y(0) + 9}${line(X(0), H - 80, X(0), 50, 3)}M${X(0) - 9} 64L${X(0)} 48L${X(0) + 9} 64`, class: 'pen' });
      const lx = words(d.x || 'x', 870, Math.min(H - 24, Y(0) + size), { size, width: 500, anchor: 'end' }), ly = words(d.y || 'y', X(0) + 18, 26, { size, width: 600, anchor: 'start' });
      s.append(axes, lx, ly);
      const parts = [[axes, 2, 'stroke'], [lx, 1], [ly, 1]];
      const put = (text, spots, cls) => { const w = text.length * size * 0.52 + 10, [x, y] = clear(spots.map(([a, b]) => [Math.max(w / 2, Math.min(1000 - w / 2, a)), b]), w, size * 1.15, taken), n = words(text, x, y, { size, width: 420, cls }); s.append(n); parts.push([n, 1]); };
      curves.forEach((c, i) => {
        const cls = ['hot', 'c1', 'c2'][i], [ex, ey] = c.points.at(-1), at = c.points.map(([x, y]) => [X(x), Y(y)]);
        const p = svg('path', { d: at.length < 3 ? `M${at.map((q) => q.join(' ')).join('L')}` : smooth(at), class: `pen ${cls} thick` });
        s.append(p); parts.push([p, 4, 'stroke']);
        if (c.label) put(c.label, [[X(ex) + 20, Y(ey) - size * 0.8], [X(ex) + 20, Y(ey) + size * 0.9], [X(ex) - 150, Y(ey) - size * 0.8]], cls);
      });
      for (const m of marks) {
        const c = svg('circle', { cx: X(m.x), cy: Y(m.y), r: 11, class: 'spot' }); s.append(c); parts.push([c, 1, 'fade']);
        if (m.label) put(m.label, [[X(m.x), Y(m.y) - size], [X(m.x), Y(m.y) + size], [X(m.x) + 140, Y(m.y)], [X(m.x) - 140, Y(m.y)]], '');
      }
      return parts;
    },
    bars(d) {
      const n = add(el('div', 'b-bars')), top = Math.max(...d.items.map((i) => i.value)) || 1, parts = [];
      d.items.forEach((i, k) => {
        const l = el('span', '', i.label), t = el('span', 'track'), f = el('i', `c${1 + k % 3}`), v = el('b', '', `${i.value.toLocaleString('en-US')}${d.unit ? (/^[%°]/.test(d.unit) ? '' : ' ') + d.unit : ''}`);
        f.style.width = `${i.value ? Math.max(1.5, i.value / top * 100) : 0}%`; t.append(f); n.append(l, t, v); parts.push([l, 1], [f, 3], [v, 1]);
      });
      return parts;
    },
    timeline(d) {
      const n = add(el('ol', 'b-time')), parts = [];
      for (const e of d.events) { const r = el('li'); r.append(el('b', '', e.when), el('span', '', e.what)); n.append(r); parts.push([r, 1, 'fade']); }
      return parts;
    },
    // A ready-made picture from the shelf. One that is already on the board is shown again, not drawn twice.
    picture(d) {
      const p = PICTURES[d.name], on = root.querySelector(`[data-picture="${d.name}"]`);
      if (!p || on) return Object.assign([], { on });
      const parts = draws.sketch({ parts: p.parts, title: d.title, fixed: true }); root.lastElementChild.dataset.picture = d.name;
      return parts;
    },
    // A picture made of named parts. Words keep their place in ready-made ones, and find a free spot in the tutor's own.
    sketch(d) {
      const size = Math.min(44, Math.max(27, 14.5 * 1000 / (root.clientWidth || 900))), parts = [], taken = [], box = [Infinity, Infinity, -Infinity, -Infinity];
      const fig = add(el('figure', 'b-pic'));
      if (d.title) { const c = el('figcaption', '', d.title); fig.append(c); parts.push([-1, [c, 2]]); }
      const s = svg('svg', { class: 'sketch picture' }), low = svg('g'), mid = svg('g'), top = svg('g'); s.append(low, mid, top); fig.append(s);
      const cls = (c) => (c === 'sheet' ? 'bare' : c === 'hot' ? c : /^t/.test(c) ? (c === 'thot' ? 'th' : c) : `c${c ?? 0}`);
      const path = (q) => { const p = svg('path', { d: q.d, class: `pen ${cls(q.c)}${q.fill ? ` fill${q.fill}` : ''}` }); if (q.sw) p.style.strokeWidth = q.sw; if (q.dash) p.style.strokeDasharray = '14 14'; return p; };
      const grow = (x1, y1, x2, y2) => { box[0] = Math.min(box[0], x1); box[1] = Math.min(box[1], y1); box[2] = Math.max(box[2], x2); box[3] = Math.max(box[3], y2); };
      // The tutor's own words must also keep clear of the small things it drew.
      if (!d.fixed) for (const p of d.parts) { const w = p.size ?? p.w, h = p.size ?? p.h; if (p.x !== undefined && w <= 260 && h <= 260) taken.push({ x: p.x, y: p.y, w: w * 0.9, h: h * 0.9 }); }
      d.parts.forEach((p, i) => {
        if (p.k !== 'label') {
          for (const q of strokes(p)) {
            let n;
            if (q.dots) { n = svg('g', { class: `dots ${cls(q.c)}` }); for (const [cx, cy] of scatter(q.dots)) n.append(svg('circle', { cx: cx + jig(6), cy: cy + jig(6), r: q.dots.r ?? 8 })); }
            else if (q.g) { n = svg('g'); n.append(...q.g.map(path)); } else n = path(q);
            (q.under ? low : mid).append(n);
            const b = n.getBBox(), e = (q.sw ?? 5) / 2 + 3; grow(b.x - e, b.y - e, b.x + b.width + e, b.y + b.height + e);
            parts.push([i, [n, q.weight ?? 1 + Math.min(3, (b.width + b.height) / 400), q.d ? 'stroke' : q.how]]);
          }
          return;
        }
        // Words go on top, so a later stroke never covers them.
        const z = size * (p.z ?? 1), max = p.width ?? 330, rows = Math.max(1, Math.ceil(p.text.length * z * 0.5 / max)), w = Math.min(max, p.text.length * z * 0.5 + 8), hi = rows * z * 1.08;
        const spots = [[0, 0], [0, -1.2], [0, 1.2], [0, -2.3], [0, 2.3], [-0.6, 0], [0.6, 0], [0, -3.4], [0, 3.4], [-0.9, -1.2], [0.9, -1.2], [-0.9, 1.2], [0.9, 1.2]].map(([a, b]) => [Math.max(w / 2 + 6, Math.min(994 - w / 2, p.at[0] + a * w)), p.at[1] + b * hi]);
        const [x, y] = d.fixed ? p.at : clear(spots, w, hi, taken), g = svg('g', { class: 'b-says', 'data-says': p.text.toLowerCase() });
        if (p.to) {
          const dx = p.to[0] - x, dy = p.to[1] - y, k = Math.min((w / 2 + 10) / (Math.abs(dx) || 1e-6), (hi / 2 + 4) / (Math.abs(dy) || 1e-6));
          if (k < 0.92 && Math.hypot(dx, dy) * (1 - k) > 22) g.append(svg('path', { d: line(x + dx * k, y + dy * k, p.to[0], p.to[1], 2), class: 'pen lead' }), svg('circle', { cx: p.to[0], cy: p.to[1], r: 6, class: 'spot ink' }));
        }
        g.append(words(p.text, x, y, { size: z, width: max, cls: `${cls(p.c)}${p.to && d.fixed ? '' : ' lit'}` })); top.append(g);
        const b = g.getBBox(); grow(b.x - 6, b.y, b.x + b.width + 6, b.y + b.height);
        parts.push([i, [g, 1.2]]);
      });
      const wide = Math.max(box[2] - box[0], 640) + 20;
      s.setAttribute('viewBox', `${(box[0] + box[2] - wide) / 2} ${box[1] - 10} ${wide} ${box[3] - box[1] + 20}`);
      return parts.sort((a, b) => a[0] - b[0]).map(([, x]) => x);
    },
    // Places at their real position on a rough world map, with arrows between them.
    map(d) {
      const lon = d.places.map((p) => p.lon), lat = d.places.map((p) => p.lat), wide = Math.min(360, Math.max(110, (Math.max(...lon) - Math.min(...lon)) * 1.5, (Math.max(...lat) - Math.min(...lat)) * 2.4)), k = 1000 / wide, H = 600;
      const mx = Math.max(-180 + wide / 2, Math.min(180 - wide / 2, (Math.max(...lon) + Math.min(...lon)) / 2)), my = (Math.max(...lat) + Math.min(...lat)) / 2, X = (v) => 500 + (v - mx) * k, Y = (v) => H / 2 - (v - my) * k * 1.15;
      const size = Math.min(42, Math.max(26, 14 * 1000 / (root.clientWidth || 900))), fig = add(el('figure', 'b-pic')), parts = [], taken = [], id = `m${++maps}`;
      if (d.title) { const c = el('figcaption', '', d.title); fig.append(c); parts.push([c, 2]); }
      const s = svg('svg', { viewBox: `0 0 1000 ${H}`, class: 'sketch picture map' }), clip = svg('clipPath', { id }), land = svg('g', { 'clip-path': `url(#${id})` }); clip.append(svg('rect', { x: 4, y: 4, width: 992, height: H - 8, rx: 22 })); s.append(clip, svg('rect', { x: 4, y: 4, width: 992, height: H - 8, rx: 22, class: 'sea' }), land); fig.append(s);
      for (const c of LAND) for (const q of strokes({ k: 'line', pts: c.map(([a, b]) => [X(a), Y(b)]), closed: true })) land.append(svg('path', { d: q.d, class: 'pen c2 fill1' }));
      parts.push([s, 4]);
      const at = Object.fromEntries(d.places.map((p) => [p.name, [X(p.lon), Y(p.lat)]]));
      for (const [x, y] of Object.values(at)) taken.push({ x, y, w: 30, h: 30 });
      for (const r of d.routes) for (const q of strokes({ k: 'arrow', from: at[r.from], to: at[r.to], c: 'hot', bend: 0.16 })) { const p = svg('path', { d: q.d, class: 'pen hot' }); s.append(p); parts.push([p, 2, 'stroke']); }
      for (const p of d.places) {
        const [x, y] = at[p.name], w = Math.min(330, p.name.length * size * 0.5 + 8), hi = size * 1.1 * Math.max(1, Math.ceil(p.name.length * size * 0.5 / 330)), inside = ([a, b]) => [Math.max(w / 2 + 12, Math.min(988 - w / 2, a)), Math.max(hi / 2 + 10, Math.min(H - hi / 2 - 10, b))];
        const dot = svg('circle', { cx: x, cy: y, r: 11, class: 'spot' }), spot = clear([[x, y - size * 0.95], [x, y + size * 0.95], [x + w / 2 + 20, y], [x - w / 2 - 20, y], [x, y - size * 2.1], [x, y + size * 2.1]].map(inside), w, hi, taken), g = svg('g', { class: 'b-says', 'data-says': p.name.toLowerCase() });
        g.append(words(p.name, spot[0], spot[1], { size, width: 330, cls: 'lit' })); s.append(dot, g); parts.push([dot, 0.6, 'fade'], [g, 1]);
      }
      return parts;
    },
    // Rings a word in a picture already on the board, so the tutor can go back to it.
    point(d) {
      const all = [...root.querySelectorAll('.b-says')].reverse(), t = d.text.toLowerCase(), g = all.find((x) => x.dataset.says === t) ?? all.find((x) => x.dataset.says.includes(t) || t.includes(x.dataset.says));
      if (!g) return [];
      root.querySelectorAll('.b-ring').forEach((r) => r.remove());
      const b = g.querySelector('text').getBBox(), p = svg('path', { d: oval(b.x + b.width / 2, b.y + b.height / 2, b.width / 2 + 22, b.height / 2 + 9), class: 'pen hot thick b-ring' });
      g.append(p);
      return Object.assign([[p, 1, 'stroke']], { on: g.closest('svg') });
    },
    diagram(d) {
      const scale = Math.min((root.clientWidth || 900) / 1000, (root.clientHeight || 560) * 0.72 / 600), size = Math.min(48, Math.max(27, 21 / scale));
      const S = arrange(d.shapes.map((s) => ({ ...s, x: s.x * 10, y: s.y * 10, w: s.w * 10, h: s.h * 10 })), size, d.arrows), by = Object.fromEntries(S.map((x) => [x.id, x]));
      const arrows = d.arrows.map((a) => ({ ...a, at: route(by[a.from], by[a.to]) })), ends = arrows.flatMap((a) => a.at);
      const l = Math.min(...S.map((s) => s.x - s.w / 2), ...ends.map((p) => p[0])) - 30, r = Math.max(...S.map((s) => s.x + s.w / 2), ...ends.map((p) => p[0])) + 30;
      const t = Math.min(...S.map((s) => s.y - s.h / 2 - s.top), ...ends.map((p) => p[1])) - 24, b = Math.max(...S.map((s) => s.y + s.h / 2 + s.bottom), ...ends.map((p) => p[1])) + 24;
      const vw = Math.max(1000, r - l), s = svg('svg', { viewBox: `${(l + r - vw) / 2} ${t} ${vw} ${b - t}`, class: 'sketch' }), parts = [], taken = [];
      add(s);
      const label = (text, spots, cls, z = size, width = 340) => {
        const w = Math.min(width, text.length * z * 0.52 + 10), h = z * 1.15 * Math.max(1, Math.ceil(text.length * z * 0.52 / width)), [x, y] = clear(spots, w, h, taken);
        const n = words(text, x, y, { size: z, width, cls }); s.append(n); parts.push([n, 1]);
      };
      S.map((x, i) => [x, i]).sort(([x], [y]) => y.w * y.h - x.w * x.h).forEach(([x, i]) => {
        const c = `c${i % 4}`;
        if (x.kind === 'circle' || x.kind === 'box') { const p = svg('path', { d: x.kind === 'box' ? rect(x.x - x.w / 2, x.y - x.h / 2, x.w, x.h) : oval(x.x, x.y, x.w / 2, x.h / 2), class: `pen ${c}` }); s.append(p); parts.push([p, 3, 'stroke']); }
        if (x.kind === 'dots') { const g = svg('g', { class: `dots ${c}` }); for (const [cx, cy] of scatter(x)) g.append(svg('circle', { cx: cx + jig(6), cy: cy + jig(6), r: 8 })); s.append(g); parts.push([g, 2]); }
        if (!x.label) return;
        const over = [x.x, x.y - x.h / 2 - size * 0.7], below = [x.x, x.y + x.h / 2 + size * 0.75];
        label(x.label, x.kind === 'dots' ? [below, over] : x.holds ? [over, below] : [[x.x, x.y]], c, size, x.kind === 'label' || x.holds || x.kind === 'dots' ? 340 : Math.max(120, x.w - 20));
      });
      for (const a of arrows) {
        const [[x1, y1], [x2, y2]] = a.at, an = Math.atan2(y2 - y1, x2 - x1), z = size * 0.85;
        const head = [0.5, -0.5].map((o) => `M${x2} ${y2}L${x2 - 22 * Math.cos(an + o)} ${y2 - 22 * Math.sin(an + o)}`).join('');
        const p = svg('path', { d: line(x1, y1, x2, y2, 3) + head, class: 'pen hot' }); s.append(p); parts.push([p, 2, 'stroke']);
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, side = a.label.length * z * 0.26 + 22;
        if (a.label) label(a.label, Math.abs(Math.cos(an)) > 0.6 ? [[mx, my - z * 0.8], [mx, my + z * 0.9], [x2 + side, y2]] : [[mx + side, my], [mx - side, my], [x2, y2 + z]], 'hot', z, 260);
      }
      return parts;
    },
    clear() { root.replaceChildren(); return []; },
  };

  return {
    // ms = 0 draws at once. Drawings queue, so each finishes before the next begins.
    draw(d, ms = 1200) {
      const mine = run;
      queue = queue.then(async () => { if (mine === run) await reveal(draws[d.op]?.(d) ?? [], d.op === 'clear' ? 0 : ms, mine); }).catch((e) => console.error(e));
      return queue;
    },
    wipe() { run++; root.replaceChildren(); },
    // Finish whatever is half drawn, for when the student interrupts.
    settle() { run++; root.getAnimations({ subtree: true }).forEach((a) => a.finish()); root.querySelectorAll('[style*="visibility"]').forEach((n) => { n.style.visibility = ''; }); },
  };
}
