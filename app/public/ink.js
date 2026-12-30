// The pen strokes behind the whiteboard's pictures. Turns named parts (a helix, a strand wrapped round something) into hand-drawn paths.
import { STAMPS } from './stamps.js';

const jig = (n) => (Math.random() - 0.5) * n;
const n1 = (v) => Math.round(v * 10) / 10;

export const line = (x1, y1, x2, y2, j = 5) => `M${n1(x1 + jig(j))} ${n1(y1 + jig(j))}Q${n1((x1 + x2) / 2 + jig(j * 2))} ${n1((y1 + y2) / 2 + jig(j * 2))} ${n1(x2 + jig(j))} ${n1(y2 + jig(j))}`;
export const rect = (x, y, w, h) => line(x, y, x + w, y) + line(x + w, y, x + w, y + h) + line(x + w, y + h, x, y + h) + line(x, y + h, x, y);
export function smooth(p) {
  let d = `M${n1(p[0][0])} ${n1(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(n1).join(' ')}`;
  }
  return d;
}
export function oval(cx, cy, rx, ry) {
  return smooth(Array.from({ length: 14 }, (_, i) => { const a = -1.7 + (i / 12.4) * Math.PI * 2, k = 1 + jig(0.035); return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; }));
}

const poly = (p) => p.map((q, i) => `${i ? 'L' : 'M'}${n1(q[0])} ${n1(q[1])}`).join('');
// A curve that passes smoothly back into its own start.
const ring = (p) => { const n = p.length, at = (i) => p[(i + n) % n]; let d = `M${n1(p[0][0])} ${n1(p[0][1])}`; for (let i = 0; i < n; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2); d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(n1).join(' ')}`; } return `${d}Z`; };
const head = (x, y, an, r = 24) => `M${n1(x - r * Math.cos(an + 0.5))} ${n1(y - r * Math.sin(an + 0.5))}L${n1(x)} ${n1(y)}L${n1(x - r * Math.cos(an - 0.5))} ${n1(y - r * Math.sin(an - 0.5))}`;
// Even points along a path, with the direction at each.
function along(p, gap) {
  const out = []; let left = gap / 2;
  for (let i = 1; i < p.length; i++) {
    const [x, y] = p[i - 1], dx = p[i][0] - x, dy = p[i][1] - y, l = Math.hypot(dx, dy); let at = left;
    for (; at <= l; at += gap) out.push([x + dx * at / l, y + dy * at / l, dx / l, dy / l]);
    left = at - l;
  }
  return out;
}
function dense(p, steps = 10) {
  const out = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    for (let s = 0; s < steps; s++) { const t = s / steps, f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t ** 3); out.push([f(0), f(1)]); }
  }
  return [...out, p.at(-1)];
}
const half = (x1, y1, x2, y2, b, n = 9) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1) * Math.PI, k = (1 - Math.cos(t)) / 2; return [x1 + (x2 - x1) * k, y1 + (y2 - y1) * k + b * Math.sin(t)]; });

// A strand drawn as a ladder seen from the side: two edges with rungs between them.
function tube(pts, c, w) {
  const d = smooth(pts), rungs = along(dense(pts), 24).map(([x, y, dx, dy]) => `M${n1(x - dy * w * 0.36)} ${n1(y + dx * w * 0.36)}L${n1(x + dy * w * 0.36)} ${n1(y - dx * w * 0.36)}`).join('');
  return [{ d, c: 'sheet', sw: w + 12 }, { d, c, sw: w }, { d, c: `t${c}`, sw: w - 9 }, { d: rungs, c, sw: 3, how: 'fade' }];
}
// Where a strand goes as it wraps: in front, behind, in front again.
export function wrapping({ x, y, w, h, turns = 2 }) {
  const rx = w / 2 + 14, rise = h * 0.72 / turns, top = y - h * 0.4, front = [], back = [];
  for (let i = 0; i < turns; i++) {
    const at = top + rise * i;
    front.push(half(x - rx, at, x + rx, at + rise * 0.5, h * 0.17));
    if (i < turns - 1) back.push(half(x + rx, at + rise * 0.5, x - rx, at + rise, -h * 0.13));
  }
  return { front, back };
}

const span = (p) => { const [x1, y1] = p.from, [x2, y2] = p.to, l = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / l, uy = (y2 - y1) / l; return { l, at: (s, o) => [x1 + ux * s - uy * o, y1 + uy * s + ux * o] }; };
const make = {
  line(p) {
    const j = p.pts.map(([x, y]) => [x + jig(3), y + jig(3)]), d = p.closed ? (p.straight ? `${poly(j)}Z` : ring(j)) : p.straight ? poly(j) : smooth(j), out = [{ ...p, d }];
    if (p.arrow) { const a = p.pts.at(-2), b = p.pts.at(-1); out.push({ d: head(b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0])), c: p.c, sw: p.sw }); }
    return out;
  },
  circle: (p) => [{ ...p, d: oval(p.x, p.y, p.w / 2, p.h / 2) }],
  box(p) { const { x, y, w, h } = p, r = Math.min(18, w / 4, h / 4), a = x - w / 2, b = y - h / 2, k = () => jig(3); return [{ ...p, d: `M${n1(a + r)} ${n1(b + k())}L${n1(a + w - r)} ${n1(b + k())}Q${a + w} ${b} ${a + w} ${b + r}L${n1(a + w + k())} ${b + h - r}Q${a + w} ${b + h} ${a + w - r} ${b + h}L${a + r} ${n1(b + h + k())}Q${a} ${b + h} ${a} ${b + h - r}L${n1(a + k())} ${b + r}Q${a} ${b} ${n1(a + r)} ${b}Z` }]; },
  arrow(p) {
    const [x1, y1] = p.from, [x2, y2] = p.to, l = Math.hypot(x2 - x1, y2 - y1) || 1, b = p.bend ?? 0, mx = (x1 + x2) / 2 - (y2 - y1) / l * b, my = (y1 + y2) / 2 + (x2 - x1) / l * b;
    return [{ c: p.c, sw: p.sw, dash: p.dash, d: `M${x1} ${y1}Q${n1(mx)} ${n1(my)} ${x2} ${y2}` }, { c: p.c, sw: p.sw, d: head(x2, y2, Math.atan2(y2 - my, x2 - mx)) }];
  },
  wave(p) { const s = span(p), n = Math.max(8, Math.round(p.turns * 8)); return [{ ...p, d: smooth(Array.from({ length: n + 1 }, (_, i) => s.at(s.l * i / n, -Math.sin(i / n * p.turns * Math.PI * 2) * p.w / 2))) }]; },
  coil(p) { const s = span(p), n = Math.round(p.turns * 12), r = p.w / 2, d = Math.min(r * 0.7, s.l / 4); return [{ ...p, d: smooth(Array.from({ length: n + 1 }, (_, i) => { const a = i / n * p.turns * Math.PI * 2; return s.at(d + (s.l - 2 * d) * i / n - Math.cos(a) * d, -Math.sin(a) * r); })) }]; },
  // Two strands that cross over and under each other, with the rungs that join them.
  helix(p) {
    const s = span(p), r = p.w / 2, halves = Math.max(2, Math.round(p.turns * 2)), len = s.l / halves, up = [[], []], down = [[], []], rungs = [];
    for (let k = 0; k < halves; k++) {
      const strand = (sign) => smooth(Array.from({ length: 9 }, (_, i) => s.at(len * (k + i / 8), sign * Math.cos((k + i / 8) * Math.PI) * r)));
      for (const f of [0.02, 0.18, 0.82]) { const o = Math.cos((k + f) * Math.PI) * r * 0.94, a = s.at(len * (k + f), o), b = s.at(len * (k + f), -o); rungs.push(`M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}`); }
      up[k % 2].push(strand(k % 2 ? -1 : 1)); down[k % 2].push(strand(k % 2 ? 1 : -1));
    }
    const a = p.c ?? 1, b = p.c2 ?? 3, sw = p.sw ?? 7;
    return [{ g: [{ d: rungs.join(''), c: 0, sw: 3.5 }, { d: down[0].join(''), c: b, sw }, { d: down[1].join(''), c: a, sw }, { d: up.flat().join(''), c: 'sheet', sw: sw + 11 }, { d: up[0].join(''), c: a, sw }, { d: up[1].join(''), c: b, sw }], weight: 5 }];
  },
  tube: (p) => [{ g: tube(p.pts, p.c ?? 1, p.w ?? 24), under: p.under, weight: p.weight ?? 3 }],
  // Something with a strand wound round it. Only the front turns cross over it; the rest passes behind.
  wrap(p) {
    const { front, back } = wrapping(p), c = p.c ?? 1, w = Math.min(26, p.h * 0.13), first = front[0][0], last = front.at(-1).at(-1);
    return [{ d: oval(p.x, p.y, p.w / 2, p.h / 2), c: p.c2 ?? 2, fill: 1, weight: 2 }, ...back.map((b) => ({ g: tube(b, c, w), under: true, weight: 1 })),
      ...front.map((f, i) => ({ g: tube([...(i ? [] : [[first[0] - 90, first[1] - 34], [first[0] - 34, first[1] - 34]]), ...f, ...(i === front.length - 1 ? [[last[0] + 34, last[1] + 26], [last[0] + 90, last[1] + 26]] : [])], c, w), weight: 3 }))];
  },
  // Balls threaded in a row.
  chain(p) { const path = dense(p.pts), total = path.slice(1).reduce((n, q, i) => n + Math.hypot(q[0] - path[i][0], q[1] - path[i][1]), 0), balls = along(path, total / p.n); return [{ d: smooth(p.pts), c: p.c, weight: 1 }, { g: balls.map(([x, y]) => ({ d: oval(x, y, p.r, p.r), c: p.c, fill: 1 })), weight: 2 }]; },
  // A small drawing, moved and scaled into place. Colour changes only the parts that have none of their own.
  stamp(p) {
    const s = p.size / 100, at = ([x, y]) => [p.x + x * s, p.y + y * s], pen = Math.max(0.6, Math.min(1.3, s));
    return [{ g: STAMPS[p.name].flatMap((q) => make[q.k]({ ...q, c: q.c ?? p.c, sw: (q.sw ?? 4.5) * pen, ...(q.pts ? { pts: q.pts.map(at) } : { x: p.x + q.x * s, y: p.y + q.y * s, w: q.w * s, h: q.h * s }) })), weight: 2.5 }];
  },
  dots: (p) => [{ dots: p, c: p.c, weight: 2 }],
};
// Every part becomes one or more strokes. A stroke is a path, a group drawn together, or a scatter of dots.
export const strokes = (p) => make[p.k]?.(p) ?? [];
