// A whiteboard the student keeps: the tutor's drawing underneath, and their own ink and words on top.
// The sheet always has the same width, so ink stays on the right spot on every screen; the view only zooms.
import { createBoard } from './board.js';

export const WIDE = 720;
const NS = 'http://www.w3.org/2000/svg', GAP = 280;
// A kept board is one long sheet: nothing is wiped, and the tutor's passing rings are left out.
export const keepable = (draws) => draws.filter((d) => d.op !== 'clear' && d.op !== 'point').slice(0, 60);

const PATHS = {
  pen: 'M4 20l1-4L16 5l3 3L8 19zM13.5 7.500l3 3', marker: 'M4 20h7M14 4l6 6-9 9H7l-2-2v-4zM11 7l6 6', words: 'M5 6V4h14v2M12 4v16M9 20h6', rubber: 'M8 20h12M5 14l8-9 7 6-8 9H9zM9 9.500l7 6.500', move: 'M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3',
  undo: 'M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3', redo: 'M15 5l5 5-5 5M20 10H10a6 6 0 0 0 0 12h3', out: 'M5 12h14', in: 'M12 5v14M5 12h14',
};
const svg = (tag, attrs = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); e.append(...kids); return e; };
const sign = (k) => svg('svg', { viewBox: '0 0 24 24', class: 'icon', 'aria-hidden': 'true' }, svg('path', { d: PATHS[k] }));
const half = (n) => Math.round(n * 2) / 2;

function curve(p) {
  if (p.length < 4) return `M${p[0]} ${p[1]}h.1`;
  let d = `M${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length - 2; i += 2) d += `Q${p[i]} ${p[i + 1]} ${half((p[i] + p[i + 2]) / 2)} ${half((p[i + 1] + p[i + 3]) / 2)}`;
  return `${d}L${p.at(-2)} ${p.at(-1)}`;
}
function rows(x) {
  const max = Math.max(4, Math.floor((WIDE - 12 - x.x) / (x.s * 0.5))), out = [];
  for (const l of x.t.split('\n')) { let row = ''; for (const w of l.split(' ')) { if (row && `${row} ${w}`.length > max) { out.push(row); row = w; } else row = row ? `${row} ${w}` : w; } out.push(row); }
  return out;
}
function shape(x) {
  if (x.k !== 't') return svg('path', { d: curve(x.p), class: `ik ${x.k === 'm' ? 'mk ' : ''}i${x.c}`, 'stroke-width': x.w });
  const t = svg('text', { 'font-size': x.s, class: `iw i${x.c}` });
  rows(x).forEach((r, i) => { const s = svg('tspan', { x: x.x, y: x.y + x.s * (0.95 + i * 1.2) }); s.textContent = r; t.append(s); });
  return t;
}
const bottom = (x) => { if (x.k === 't') return x.y + rows(x).length * x.s * 1.2; let m = 0; for (let i = 1; i < x.p.length; i += 2) m = Math.max(m, x.p[i]); return m; };
// How far a point is from an ink stroke or a piece of text.
function away(x, a, b) {
  if (x.k === 't') { const r = rows(x), w = Math.max(...r.map((l) => l.length)) * x.s * 0.5, dx = Math.max(x.x - a, 0, a - x.x - w), dy = Math.max(x.y - b, 0, b - x.y - r.length * x.s * 1.2); return Math.hypot(dx, dy); }
  let best = Infinity;
  for (let i = 0; i < x.p.length; i += 2) {
    const x1 = x.p[i], y1 = x.p[i + 1], x2 = x.p[i + 2] ?? x1, y2 = x.p[i + 3] ?? y1, l = (x2 - x1) ** 2 + (y2 - y1) ** 2, t = l ? Math.max(0, Math.min(1, ((a - x1) * (x2 - x1) + (b - y1) * (y2 - y1)) / l)) : 0;
    best = Math.min(best, Math.hypot(a - x1 - t * (x2 - x1), b - y1 - t * (y2 - y1)));
  }
  return best - x.w / 2;
}

// Draws the tutor's part at once and lays the ink over it. Returns the ink layer.
async function layOut(sheet, draws, ink) {
  const board = createBoard(sheet);
  await document.fonts?.ready;
  await Promise.all(draws.map((d) => board.draw(d, 0)));
  const last = sheet.lastElementChild, drawn = last ? last.offsetTop + last.offsetHeight : 0, layer = svg('svg', { class: 'inkpad' });
  layer.append(...ink.map(shape)); sheet.append(layer);
  return { layer, drawn };
}
// A small still picture of a board, for a card.
export async function preview(box, draws, ink) {
  const sheet = document.createElement('div'); sheet.className = 'board kept'; sheet.style.width = `${WIDE}px`;
  box.replaceChildren(sheet);
  await layOut(sheet, draws, ink);
  sheet.style.transform = `scale(${box.clientWidth / WIDE})`;
}

export function openEasel({ h, title, draws = [], ink = [], save, extra = [], full = 380000, onClose = () => {} }) {
  let items = ink, tool = 'pen', color = 1, size = 1, zoom = 1, drawn = 0, layer = null, past = [], future = [], closed = false, sure = false;
  const sheet = h('div', { class: 'board kept' }), room = h('div', { class: 'room' }, sheet), view = h('div', { class: 'easel-view', tabindex: '0', 'aria-label': 'Whiteboard' }, room);
  const state = h('span', { class: 'soft small', role: 'status' }), done = h('button', { class: 'btn go', type: 'button', onclick: () => shut() }, 'Done');
  const name = h('input', { type: 'text', class: 'easel-name', maxlength: '80', 'aria-label': 'Whiteboard name', onchange: () => { const t = name.value.trim(); if (t) later({ title: t }); else name.value = title; } }); name.value = title;
  const button = (k, label, run) => { const b = h('button', { class: 'tool', type: 'button', 'aria-label': label, title: label, onclick: run }); b.append(sign(k)); return b; };
  const TOOLS = [['pen', 'Pen'], ['marker', 'Highlighter'], ['words', 'Type words'], ['rubber', 'Eraser'], ['move', 'Move around']];
  const tools = TOOLS.map(([k, label]) => { const b = button(k, label, () => use(k)); b.dataset.tool = k; b.append(h('span', {}, { pen: 'Pen', marker: 'Highlight', words: 'Type', rubber: 'Erase', move: 'Move' }[k])); return b; });
  const colors = ['Ink', 'Orange', 'Blue', 'Green', 'Purple', 'Yellow'].map((label, i) => { const b = h('button', { class: `swatch i${i}`, type: 'button', 'aria-label': label, title: label, onclick: () => { color = i; if (tool === 'rubber' || tool === 'move') tool = 'pen'; show(); } }); return b; });
  const sizes = ['Thin', 'Medium', 'Thick'].map((label, i) => h('button', { class: `tool dot d${i}`, type: 'button', 'aria-label': label, title: label, onclick: () => { size = i; show(); } }, h('i', {})));
  const undo = button('undo', 'Undo', () => step(past, future)), redo = button('redo', 'Redo', () => step(future, past));
  const dialog = h('dialog', { class: 'easel', 'aria-label': `Whiteboard: ${title}` }, h('header', { class: 'row' }, name, state, ...extra, done), view,
    h('div', { class: 'tools', role: 'toolbar', 'aria-label': 'Drawing tools' }, h('div', {}, tools), h('div', {}, colors), h('div', {}, sizes), h('div', {}, undo, redo, button('out', 'Zoom out', () => scaleTo(zoom / 1.3)), button('in', 'Zoom in', () => scaleTo(zoom * 1.3)))));

  function use(k) { finishText(); tool = k; show(); }
  function show() {
    for (const b of tools) b.setAttribute('aria-pressed', String(b.dataset.tool === tool));
    colors.forEach((b, i) => b.setAttribute('aria-pressed', String(i === color))); sizes.forEach((b, i) => b.setAttribute('aria-pressed', String(i === size)));
    undo.disabled = !past.length; redo.disabled = !future.length; sheet.dataset.tool = tool;
  }

  // --- Size: the sheet grows as it fills, and is only ever scaled, never laid out again ---
  const fit = () => Math.min(1.5, (view.clientWidth - 2) / WIDE);
  function grow() {
    const high = Math.ceil(Math.max(drawn + GAP, ...items.map((x) => bottom(x) + GAP), view.clientHeight / zoom));
    sheet.style.height = `${high}px`; layer?.setAttribute('viewBox', `0 0 ${WIDE} ${high}`);
    sheet.style.transform = `scale(${zoom})`; room.style.width = `${WIDE * zoom}px`; room.style.height = `${high * zoom}px`;
  }
  function scaleTo(z, at = [view.clientWidth / 2, view.clientHeight / 2]) {
    const low = Math.min(fit(), 1), was = zoom, left = (view.scrollLeft + at[0]) / was, top = (view.scrollTop + at[1]) / was;
    zoom = Math.max(low, Math.min(4, z)); grow(); view.scrollTo(left * zoom - at[0], top * zoom - at[1]);
  }

  // --- Saving: a moment after each change, and again before closing ---
  let wanted = null, timer = null, busy = null;
  const later = (what) => { wanted = { ...wanted, ...what }; state.textContent = 'Saving'; sure = false; clearTimeout(timer); timer = setTimeout(flush, 700); };
  async function flush() {
    clearTimeout(timer); if (busy) await busy; if (!wanted) return true;
    const now = wanted; wanted = null;
    const go = (async () => { try { await save(now); if (!wanted) state.textContent = 'Saved'; return true; } catch (e) { wanted = { ...now, ...wanted }; state.textContent = e.message || 'Not saved yet'; return false; } })();
    busy = go; const ok = await go; busy = null; return ok;
  }
  const change = (next) => { past.push(items); if (past.length > 200) past.shift(); future = []; items = next; paint(); later({ ink: items }); };
  const step = (from, to) => { finishText(); if (!from.length) return; to.push(items); items = from.pop(); paint(); later({ ink: items }); };
  function paint() { layer.replaceChildren(...items.map(shape)); grow(); show(); }
  const weight = () => items.reduce((n, x) => n + (x.p ? x.p.length * 5 + 40 : x.t.length + 60), 0);
  const roomLeft = () => { if (weight() < full) return true; state.textContent = 'This board is full. Erase something, or start a new one.'; return false; };

  // --- Words ---
  let typing = null;
  function finishText(keep = true) {
    if (!typing) return; const { box, x, old } = typing; typing = null; const t = box.value.replace(/\s+$/, '').slice(0, 600), here = document.activeElement === box; box.remove(); if (here) view.focus({ preventScroll: true });
    if (!keep || (old ? t === old.t : !t)) { paint(); return; }
    const rest = items.filter((i) => i !== old); change(t ? [...rest, { ...x, t }] : rest);
  }
  function type(a, b) {
    const old = items.findLast((i) => i.k === 't' && away(i, a, b) < 6), s = [20, 26, 36][size], x = old ?? { k: 't', c: color, x: half(Math.max(8, Math.min(WIDE - 90, a))), y: half(Math.max(4, b - s * 0.6)), s };
    if (!old && !roomLeft()) return;
    const box = h('textarea', { class: `typed-on i${x.c}`, rows: '1', maxlength: '600', 'aria-label': 'Words on the board' }); box.value = old?.t ?? '';
    Object.assign(box.style, { left: `${x.x - 4}px`, top: `${x.y - 2}px`, width: `${WIDE - x.x - 4}px`, fontSize: `${x.s}px` });
    const high = () => { box.style.height = 'auto'; box.style.height = `${box.scrollHeight}px`; };
    box.oninput = high; box.onblur = () => finishText(); box.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); finishText(false); } else if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); finishText(); } };
    if (old) layer.children[items.indexOf(old)].style.visibility = 'hidden';
    sheet.append(box); typing = { box, x, old }; high(); box.focus({ preventScroll: true });
  }

  // --- Pointers: a mouse, a finger or a pen draws. Two fingers move and zoom. Once a pen is used, fingers only move the sheet. ---
  const fingers = new Map(); let stroke = null, wipe = null, grip = null, pen = false;
  const spot = (e) => { const r = layer.getBoundingClientRect(); return [(e.clientX - r.left) / zoom, (e.clientY - r.top) / zoom]; };
  const hold = () => { const p = [...fingers.values()], n = p.length; return { x: p.reduce((a, q) => a + q[0], 0) / n, y: p.reduce((a, q) => a + q[1], 0) / n, gap: n > 1 ? Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) : 0 }; };
  function rub(a, b) { const reach = [6, 11, 20][size], left = wipe.left.filter((x) => away(x, a, b) > reach); if (left.length !== wipe.left.length) { wipe.left = left; layer.replaceChildren(...left.map(shape)); } }
  function down(e) {
    if (e.button > 0 || tool === 'move') return;
    if (e.pointerType === 'pen') pen = true;
    if (e.pointerType === 'touch') {
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      if (fingers.size > 1 || pen) { if (stroke) { stroke.path.remove(); stroke = null; } if (wipe) { wipe = null; paint(); } grip = { ...hold(), zoom }; layer.setPointerCapture(e.pointerId); return; }
    }
    if (stroke || wipe) return;
    e.preventDefault(); const [a, b] = spot(e);
    if (tool === 'words') { if (typing) finishText(); else type(a, b); return; }
    layer.setPointerCapture(e.pointerId);
    if (tool === 'rubber') { wipe = { id: e.pointerId, left: items }; rub(a, b); return; }
    if (!roomLeft()) return;
    const x = { k: tool === 'marker' ? 'm' : 'p', c: color, w: tool === 'marker' ? [14, 22, 34][size] : [2.5, 4.5, 8][size], p: [half(a), half(b)] };
    stroke = { id: e.pointerId, x, path: shape(x) }; layer.append(stroke.path);
  }
  function move(e) {
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (grip && fingers.size) {
      const n = hold(), r = view.getBoundingClientRect();
      if (grip.gap && n.gap) scaleTo(grip.zoom * n.gap / grip.gap, [n.x - r.left, n.y - r.top]);
      view.scrollBy(grip.x - n.x, grip.y - n.y); grip.x = n.x; grip.y = n.y; return;
    }
    if (wipe?.id === e.pointerId) return rub(...spot(e));
    if (stroke?.id !== e.pointerId) return;
    const p = stroke.x.p, list = e.getCoalescedEvents?.() ?? [];
    for (const q of list.length ? list : [e]) { const [a, b] = spot(q).map(half); if (Math.hypot(a - p.at(-2), b - p.at(-1)) >= 1.5 && p.length < 6000) p.push(Math.max(0, Math.min(WIDE, a)), Math.max(0, b)); }
    stroke.path.setAttribute('d', curve(p));
  }
  function up(e) {
    fingers.delete(e.pointerId); if (grip) { grip = fingers.size ? { ...hold(), zoom } : null; return; }
    if (wipe?.id === e.pointerId) { const { left } = wipe; wipe = null; if (left.length !== items.length) change(left); return; }
    if (stroke?.id !== e.pointerId) return;
    const { x, path } = stroke; stroke = null; path.remove(); if (e.type === 'pointercancel' && x.p.length < 6) return; change([...items, x]);
  }

  const keys = (e) => {
    if (e.target === name) return; const k = e.key.toLowerCase();
    if (e.ctrlKey || e.metaKey) { if (k === 'z') { e.preventDefault(); step(...(e.shiftKey ? [future, past] : [past, future])); } else if (k === 'y') { e.preventDefault(); step(future, past); } return; }
    const pick = { p: 'pen', h: 'marker', t: 'words', e: 'rubber', v: 'move' }[k]; if (pick && !e.altKey) { e.preventDefault(); use(pick); }
  };
  async function shut() {
    if (closed) return; finishText(); if (document.activeElement === name) name.blur();
    // Unsaved ink keeps the board open once, so it is not lost without a word.
    if (!(await flush()) && !sure) { sure = true; state.textContent = 'Your last changes are not saved. Try again, or press Done once more to leave.'; return; }
    if (closed) return; closed = true; watch.disconnect(); document.removeEventListener('visibilitychange', hide); removeEventListener('hashchange', shut); dialog.close(); dialog.remove(); onClose();
  }
  const hide = () => { if (document.hidden) { finishText(); flush(); } };
  let wide = 0; const watch = new ResizeObserver(() => { if (!layer) return; const w = view.clientWidth; if (w !== wide) { const whole = !wide || Math.abs(zoom - fitWas) < 0.01; wide = w; fitWas = fit(); if (whole) zoom = fitWas; } grow(); }); let fitWas = 1;
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); shut(); }); dialog.addEventListener('keydown', keys); document.addEventListener('visibilitychange', hide); addEventListener('hashchange', shut);
  document.body.append(dialog); dialog.showModal(); show();
  sheet.style.width = `${WIDE}px`;
  const ready = layOut(sheet, draws, items).then((r) => {
    ({ layer, drawn } = r); zoom = fitWas = fit(); wide = view.clientWidth; grow(); show();
    layer.addEventListener('pointerdown', down); layer.addEventListener('pointermove', move); layer.addEventListener('pointerup', up); layer.addEventListener('pointercancel', up);
    watch.observe(view); view.focus({ preventScroll: true });
  });
  return { dialog, ready, close: shut };
}
