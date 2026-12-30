import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
const lum = (hex) => { const n = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c) : hex.slice(1, 7).match(/../g), [r, g, b] = n.map((x) => { const v = parseInt(x, 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const vars = (css, i) => Object.fromEntries([...css.matchAll(/--([\w-]+):\s*(?:light-dark\((#\w+),\s*(#\w+)\)|(#\w+))/g)].map((m) => [m[1], m[4] ?? m[2 + i]]));
const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), main = read('public/styles.css'), blocks = main.match(/:root[^{]*\{[^}]*--ground[^}]*\}/g), looks = [...read('public/desk.css').matchAll(/:root\[data-look=(\w+)\] (\{[^}]*--ground[^}]*\})/g)];
test('words are easy to read against their background in every color theme (WCAG AA, 4.5 to 1)', () => {
  assert.equal(blocks.length, 2); assert.equal(looks.length, 4); const bad = [];
  for (const [i, theme] of ['light', 'dark'].entries()) for (const [name, base, css] of [['main', blocks[i], ''], ...looks.map((l) => [l[1], blocks[i], l[2]])]) {
    const v = { ...vars(base, i), ...vars(css, i) };
    for (const [a, on] of [...['ink', 'soft', 'go', 'ok', 'bad'].flatMap((x) => ['ground', 'paper', 'tint'].map((y) => [x, y])), ['go-ink', 'go']]) { assert.ok(v[a] && v[on], `${name} ${a} ${on}`); const r = ratio(v[a], v[on]); if (r < 4.5) bad.push(`${theme} ${name}: ${a} on ${on} ${r.toFixed(2)}`); }
  }
  assert.deepEqual(bad, []);
});
