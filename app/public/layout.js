// Arranges a whiteboard diagram. The AI is good at saying what belongs where, and weak at spacing, so spacing is done here.
const BOXED = new Set(['box', 'circle']);

// Takes shapes in board units (1000 wide) and returns them with parents, room for labels, and no overlaps between neighbours.
export function arrange(shapes, size, arrows = []) {
  // Shapes joined by a labelled arrow need space for its words.
  const gap = (a, b) => arrows.reduce((n, x) => ((x.from === a.id && x.to === b.id) || (x.from === b.id && x.to === a.id) ? Math.max(n, 90, (x.label?.length ?? 0) * size * 0.46 + 50) : n), 28);
  const S = shapes.map((s) => ({ ...s, parent: null, top: 0, bottom: 0 }));
  const area = (s) => s.w * s.h;
  for (const s of S) {
    if (BOXED.has(s.kind) && s.label) { s.w = Math.max(s.w, Math.min(300, s.label.length * size * 0.32 + 50)); s.h = Math.max(s.h, size * 1.9); }
    if (s.kind === 'label') { s.w = Math.min(340, s.label.length * size * 0.52 + 10); s.h = size * 1.2 * Math.ceil((s.label.length * size * 0.52) / 340); }
  }
  for (const s of S) {
    const holders = S.filter((b) => b !== s && BOXED.has(b.kind) && area(b) > area(s) * 1.15 && Math.abs(s.x - b.x) < b.w / 2 && Math.abs(s.y - b.y) < b.h / 2);
    s.parent = holders.sort((a, b) => area(a) - area(b))[0] ?? null;
  }
  const depth = (s) => (s.parent ? 1 + depth(s.parent) : 0), under = (s, p) => s.parent && (s.parent === p || under(s.parent, p));
  for (const s of S) {
    s.holds = S.some((c) => c.parent === s);
    if (s.holds) { s.w = Math.max(s.w, 260); s.h = Math.max(s.h, 200); if (s.label) s.top = size * 1.35; }
    if (s.kind === 'dots' && s.label) s.bottom = size * 1.35;
  }
  const order = [...S].sort((a, b) => depth(a) - depth(b));
  for (const s of order) if (s.parent) {
    const p = s.parent, k = p.kind === 'circle' ? 0.68 : 0.86;
    s.w = Math.min(s.w, p.w * k); s.h = Math.max(20, Math.min(s.h, p.h * k / (s.kind === 'dots' ? S.filter((c) => c.parent === p).length : 1) - s.top - s.bottom));
  }
  // A shape holding several things grows tall enough to stack them.
  for (const p of [...order].reverse()) {
    const kids = S.filter((c) => c.parent === p);
    if (kids.length > 1) p.h = Math.max(p.h, (kids.reduce((n, c) => n + c.h + c.top + c.bottom + 18, 0)) / (p.kind === 'circle' ? 0.74 : 0.92));
  }
  const shift = (s, dx, dy) => { for (const c of S) if (c === s || under(c, s)) { c.x += dx; c.y += dy; } };
  const mid = (s) => s.y + (s.bottom - s.top) / 2, tall = (s) => s.h + s.top + s.bottom;
  for (let round = 0; round < 80; round++) {
    for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
      const a = S[i], b = S[j];
      if (a.parent !== b.parent) continue;
      const ox = (a.w + b.w) / 2 + gap(a, b) - Math.abs(a.x - b.x), oy = (tall(a) + tall(b)) / 2 + 18 - Math.abs(mid(a) - mid(b));
      if (ox <= 0 || oy <= 0) continue;
      if (ox < oy) { const m = (a.x <= b.x ? -1 : 1) * ox / 2; shift(a, m, 0); shift(b, -m, 0); } else { const m = (mid(a) <= mid(b) ? -1 : 1) * oy / 2; shift(a, 0, m); shift(b, 0, -m); }
    }
    for (const s of order) if (s.parent) {
      const p = s.parent, k = p.kind === 'circle' ? 0.74 : 0.92, rx = Math.max(0, (p.w * k - s.w) / 2), ry = Math.max(0, (p.h * k - tall(s)) / 2);
      shift(s, Math.max(p.x - rx, Math.min(p.x + rx, s.x)) - s.x, Math.max(p.y - ry, Math.min(p.y + ry, mid(s))) - mid(s));
    }
  }
  return S;
}

// Where an arrow leaves one shape and reaches another. Arrows between a shape and what it holds cross the outline.
export function route(a, b) {
  const nested = (x, y) => { for (let p = x.parent; p; p = p.parent) if (p === y) return true; return false; };
  const edge = (s, dx, dy, gap) => {
    const hw = s.w / 2 + gap, hh = s.h / 2 + gap;
    const k = s.kind === 'circle' || s.kind === 'dots' ? 1 / Math.hypot(dx / hw, dy / hh) : Math.min(hw / (Math.abs(dx) || 1e-6), hh / (Math.abs(dy) || 1e-6));
    return [s.x + dx * k, s.y + dy * k];
  };
  const way = (x1, y1, x2, y2) => { const l = Math.hypot(x2 - x1, y2 - y1); return l < 1 ? [1, 0] : [(x2 - x1) / l, (y2 - y1) / l]; };
  if (nested(a, b)) { const [dx, dy] = way(b.x, b.y, a.x, a.y); return [edge(a, dx, dy, 8), edge(b, dx, dy, 46)]; }
  if (nested(b, a)) { const [dx, dy] = way(a.x, a.y, b.x, b.y); return [edge(a, dx, dy, 46), edge(b, dx, dy, 8)]; }
  const [dx, dy] = way(a.x, a.y, b.x, b.y);
  return [edge(a, dx, dy, 8), edge(b, -dx, -dy, 8)];
}

// Evenly spread particles inside an oval.
export const scatter = (s) => Array.from({ length: s.n }, (_, i) => { const r = Math.sqrt((i + 0.5) / s.n) * 0.94, a = i * 2.39996 + s.n; return [s.x + Math.cos(a) * r * s.w / 2, s.y + Math.sin(a) * r * s.h / 2]; });

// Picks the first spot for a label that clears those already placed.
export function clear(spots, w, h, taken) {
  const hit = ([x, y]) => taken.reduce((n, t) => n + Math.max(0, Math.min(x + w / 2, t.x + t.w / 2) - Math.max(x - w / 2, t.x - t.w / 2)) * Math.max(0, Math.min(y + h / 2, t.y + t.h / 2) - Math.max(y - h / 2, t.y - t.h / 2)), 0);
  const best = spots.map((p) => [hit(p), p]).reduce((a, b) => (b[0] < a[0] - 1 ? b : a))[1];
  taken.push({ x: best[0], y: best[1], w, h });
  return best;
}
