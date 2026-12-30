// Pebble, Cairn's mountain goat, and the confetti. Drawn from scratch for this app.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const NS = 'http://www.w3.org/2000/svg';

// Moods: happy, cheer, think, sleep, wave
export function pebble(mood = 'happy') {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 200 220'); s.setAttribute('class', `pebble ${mood}`); s.setAttribute('aria-hidden', 'true');
  const eyes = mood === 'cheer' ? '<path class="ln" d="M76 91q7-9 14 0M110 91q7-9 14 0"/>' : mood === 'sleep' ? '<path class="ln" d="M76 90q7 6 14 0M110 90q7 6 14 0"/>'
    : '<g class="eyes"><ellipse cx="83" cy="90" rx="6" ry="8" fill="#17332b"/><ellipse cx="117" cy="90" rx="6" ry="8" fill="#17332b"/><circle cx="85" cy="87" r="2.2" fill="#fff"/><circle cx="119" cy="87" r="2.2" fill="#fff"/></g>';
  const mouth = mood === 'cheer' ? '<path d="M90 117q10 16 20 0z" fill="#a83d2a"/>' : mood === 'think' ? '<path class="ln" d="M93 121q8-4 14 1"/>' : '<path class="ln" d="M91 118q9 8 18 0"/>';
  s.innerHTML = `<ellipse cx="100" cy="210" rx="66" ry="9" fill="#0002"/>
<path d="M42 209c0-13 24-18 58-18s58 5 58 18z" fill="#4fb79c"/>
<g class="body"><rect x="70" y="160" width="15" height="37" rx="7" fill="#e4dccb"/><rect x="115" y="160" width="15" height="37" rx="7" fill="#e4dccb"/><path d="M70 190h15v5a4 4 0 0 1-4 4h-7a4 4 0 0 1-4-4zM115 190h15v5a4 4 0 0 1-4 4h-7a4 4 0 0 1-4-4z" fill="#5a4a3f"/>
<path d="M58 152c0-24 18-36 42-36s42 12 42 36-18 32-42 32-42-8-42-32z" fill="#faf5ea"/><path d="M80 156q20 18 40 0-4 22-20 22t-20-22z" fill="#e4dccb"/>
<g class="arm l"><rect x="50" y="136" width="14" height="36" rx="7" fill="#f1e9d9"/><path d="M50 163h14v4a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5z" fill="#5a4a3f"/></g><g class="arm r"><rect x="136" y="136" width="14" height="36" rx="7" fill="#f1e9d9"/><path d="M136 163h14v4a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5z" fill="#5a4a3f"/></g></g>
<g class="head"><path d="M80 52C74 24 52 14 36 22c16 2 24 14 27 38zM120 52c6-28 28-38 44-30-16 2-24 14-27 38z" fill="#b98a5e"/><path d="M69 35l-9 5M75 43l-11 5M131 35l9 5M125 43l11 5" stroke="#8f6540" stroke-width="3" stroke-linecap="round"/>
<path d="M62 80C44 70 32 76 28 86c12 8 26 8 36 4zM138 80c18-10 30-4 34 6-12 8-26 8-36 4z" fill="#f1e9d9"/><path d="M54 82q-10-3-17 3 9 4 18 2zM146 82q10-3 17 3-9 4-18 2z" fill="#f0a890"/>
<path d="M60 84c0-24 16-38 40-38s40 14 40 38c0 28-16 50-40 50S60 112 60 84z" fill="#faf5ea"/><path d="M86 48q14-14 28 0-4 13-14 13T86 48z" fill="#fff"/><path d="M78 110c0-10 10-13 22-13s22 3 22 13-9 22-22 22-22-12-22-22z" fill="#f1e2cc"/>
<path d="M92 105q8-5 16 0-2 7-8 7t-8-7z" fill="#5a4a3f"/><circle cx="72" cy="106" r="6" fill="#f0a89077"/><circle cx="128" cy="106" r="6" fill="#f0a89077"/>${eyes}${mouth}<path d="M94 131q6 16 12 0z" fill="#e4dccb"/></g>
<path d="M66 128q34 18 68 0l3 11q-37 20-74 0z" fill="#ff8a4c"/><path class="tail" d="M118 138l14 24-12 3-9-23z" fill="#e8641f"/>${mood === 'sleep' ? '<text class="zz" x="150" y="50">z</text><text class="zz b" x="164" y="34">z</text>' : ''}`;
  return s;
}

export function confetti(ms = 2600) {
  if (calm.matches) return;
  const c = document.createElement('canvas'); c.className = 'confetti'; document.body.append(c);
  // Dialogs sit above everything else, so the confetti joins them on the top layer.
  if (c.showPopover) { c.popover = 'manual'; c.showPopover(); }
  const w = c.width = innerWidth, hgt = c.height = innerHeight, x = c.getContext('2d'), colors = ['#ff8a4c', '#ffb163', '#4fb79c', '#63d6a3', '#6cc9dc', '#faf5ea'];
  const bits = Array.from({ length: 130 }, (_, i) => { const left = i % 2; return { x: left ? -10 : w + 10, y: hgt * 0.75, vx: (left ? 1 : -1) * (4 + Math.random() * w / 95), vy: -9 - Math.random() * 13, r: Math.random() * 6, s: 6 + Math.random() * 8, spin: (Math.random() - 0.5) * 0.3, color: colors[i % 6], tri: Math.random() < 0.5 }; });
  const start = performance.now(); let last = start;
  requestAnimationFrame(function frame(t) {
    const dt = Math.min(3, Math.max(0, t - last) / 16.7), age = t - start; last = t;
    x.clearRect(0, 0, w, hgt); x.globalAlpha = Math.max(0, Math.min(1, (ms - age) / 600));
    for (const b of bits) {
      b.vy += 0.36 * dt; b.vx *= 0.985 ** dt; b.vy *= 0.985 ** dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.spin * dt;
      x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.scale(1, Math.cos(b.r * 2)); x.fillStyle = b.color;
      if (b.tri) { x.beginPath(); x.moveTo(0, -b.s / 1.6); x.lineTo(b.s / 1.8, b.s / 2); x.lineTo(-b.s / 1.8, b.s / 2); x.fill(); } else x.fillRect(-b.s / 2, -b.s / 3, b.s, b.s / 1.6);
      x.restore();
    }
    if (age < ms) requestAnimationFrame(frame); else c.remove();
  });
}

// Pebble pops up to cheer. It never blocks the page and leaves by itself.
let showing;
export function celebrate(title, text = '', big = false) {
  showing?.remove();
  const box = document.createElement('div'), words = document.createElement('div'), t = document.createElement('strong'), p = document.createElement('p'), x = document.createElement('button');
  box.className = `cheer${big ? ' big' : ''}`; words.setAttribute('role', 'status'); x.type = 'button'; x.className = 'link small'; x.textContent = 'Close';
  t.textContent = title; p.textContent = text; box.append(pebble('cheer'), words);
  document.body.append(box); showing = box;
  requestAnimationFrame(() => words.append(t, p, x));
  const bye = () => { if (!box.isConnected || box.classList.contains('bye')) return; box.classList.add('bye'); setTimeout(() => box.remove(), calm.matches ? 0 : 350); };
  x.onclick = bye; setTimeout(bye, big ? 9000 : 5200);
  confetti(big ? 3600 : 1900);
}
