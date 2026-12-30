// Draws map contour lines from a seed, so every notebook has its own landscape.
const still = matchMedia('(prefers-reduced-motion: reduce)');

function field(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  const waves = Array.from({ length: 6 }, (_, i) => {
    const k = 0.0075 + 0.005 * i * rnd() + 0.003 * rnd(), a = rnd() * Math.PI * 2;
    return [Math.cos(a) * k, Math.sin(a) * k * 1.4, rnd() * 6.3, (rnd() - 0.5) * 0.00022, 1 / (1 + i * 0.45)];
  });
  return (x, y, t) => waves.reduce((v, [kx, ky, p, w, a]) => v + a * Math.sin(kx * x + ky * y + p + w * t), 0);
}

addEventListener('themechange', () => document.querySelectorAll('canvas').forEach((c) => c.redraw?.()));

export function terrain(canvas, seed, moving = false) {
  const f = field(seed + 11), step = 10, levels = 14;
  let last = 0, theme, line, high;
  function draw(t) {
    const w = canvas.clientWidth, hgt = canvas.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
    if (!w || !hgt) return;
    if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(hgt * dpr); }
    if (theme !== document.documentElement.dataset.theme) {
      theme = document.documentElement.dataset.theme;
      const css = getComputedStyle(canvas); line = css.getPropertyValue('--contour'); high = css.getPropertyValue('--go');
    }
    const c = canvas.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, hgt); c.lineCap = 'round';
    const cols = Math.ceil(w / step) + 1, rows = Math.ceil(hgt / step) + 1, v = new Float32Array(cols * rows);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) v[y * cols + x] = f(x * step, y * step, t);
    for (let l = 0; l < levels; l++) {
      const at = -2.2 + l * (4.4 / (levels - 1));
      c.beginPath();
      for (let y = 0; y < rows - 1; y++) for (let x = 0; x < cols - 1; x++) {
        const a = v[y * cols + x], b = v[y * cols + x + 1], d = v[(y + 1) * cols + x + 1], e = v[(y + 1) * cols + x], pts = [];
        const cut = (p, q) => (at - p) / (q - p);
        if ((a > at) !== (b > at)) pts.push([x + cut(a, b), y]);
        if ((b > at) !== (d > at)) pts.push([x + 1, y + cut(b, d)]);
        if ((e > at) !== (d > at)) pts.push([x + cut(e, d), y + 1]);
        if ((a > at) !== (e > at)) pts.push([x, y + cut(a, e)]);
        for (let i = 0; i + 1 < pts.length; i += 2) { c.moveTo(pts[i][0] * step, pts[i][1] * step); c.lineTo(pts[i + 1][0] * step, pts[i + 1][1] * step); }
      }
      const peak = l === levels - 2;
      c.strokeStyle = peak ? high : line; c.globalAlpha = peak ? 0.85 : 0.3 + l * 0.05; c.lineWidth = peak ? 1.8 : 1.1; c.stroke();
    }
    c.globalAlpha = 1;
  }
  function frame(t) {
    if (!canvas.isConnected) return;
    if (t - last > 45) { last = t; draw(t); }
    if (moving && !still.matches) requestAnimationFrame(frame);
  }
  new ResizeObserver(() => draw(performance.now())).observe(canvas);
  if (moving && !still.matches) requestAnimationFrame(frame);
  else canvas.redraw = () => draw(0);
  return canvas;
}

// A small burst of survey triangles, for finishing a section.
export function burst(el) {
  if (still.matches || !el) return;
  const r = el.getBoundingClientRect();
  for (let i = 0; i < 16; i++) {
    const p = document.createElement('i'); p.className = 'spark'; p.style.left = `${r.left + r.width / 2}px`; p.style.top = `${r.top + 24}px`;
    document.body.append(p);
    const a = (i / 16) * Math.PI * 2, d = 50 + Math.random() * 70;
    p.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) rotate(${200 * (Math.random() - 0.5)}deg) scale(.3)`, opacity: 0 }], { duration: 800 + Math.random() * 400, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => p.remove();
  }
}
