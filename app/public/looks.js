// How Cairn looks to one person: a set of colors, the size of the text, and roomier lines.
export const COLORS = [['', 'Mountain', '#1c6a5a', '#c8440f'], ['ocean', 'Ocean', '#17406e', '#0b63b5'], ['twilight', 'Twilight', '#43306f', '#7a35b8'], ['sunrise', 'Sunrise', '#7a2748', '#b8285f'], ['paper', 'Paper', '#5a4326', '#96480a']];
export const SIZES = [['small', 'Small'], ['', 'Normal'], ['large', 'Large'], ['larger', 'Largest']];
// Only known values reach the page, because saved settings may be old or edited.
export const clean = (l) => ({ color: COLORS.some(([id]) => id === l?.color) ? l.color : '', size: SIZES.some(([id]) => id === l?.size) ? l.size : '', roomy: Boolean(l?.roomy) });
export function wear(look, el = document.documentElement) {
  const l = clean(look); for (const [k, v] of [['look', l.color], ['size', l.size], ['roomy', l.roomy ? 'yes' : '']]) if (v) el.dataset[k] = v; else delete el.dataset[k];
}
export function lookPanel(h, look, keep, more) {
  let now = clean(look); const box = h('div', { class: 'desk looks' });
  const set = (what) => { now = { ...now, ...what }; wear(now); keep(now); dispatchEvent(new Event('themechange')); };
  const choice = (label, list, key, draw) => h('fieldset', {}, h('legend', {}, label), h('div', { class: 'look-row' }, list.map(([id, name, ...rest]) => { const i = h('input', { type: 'radio', name: `look-${key}`, checked: now[key] === id, onchange: () => set({ [key]: id }) }); return h('label', { class: 'wear' }, i, draw?.(...rest), h('span', {}, name)); })));
  const roomy = h('input', { type: 'checkbox', checked: now.roomy, onchange: (e) => set({ roomy: e.target.checked }) });
  box.append(...[choice('Colors', COLORS, 'color', (a, b) => { const s = h('i', { 'aria-hidden': 'true' }); s.style.background = `linear-gradient(120deg, ${a} 55%, ${b} 56%)`; return s; }), more, choice('Text size', SIZES, 'size'),
    h('fieldset', {}, h('legend', {}, 'Reading'), h('div', { class: 'look-row' }, h('label', { class: 'wear' }, roomy, h('span', {}, 'More space between lines and letters')))),
    h('section', { class: 'desk-part' }, h('h2', {}, 'How it reads'), h('p', {}, 'A cairn is a stack of stones that marks a mountain path. Each stone is small. Together they show the way, even in fog.'))].filter(Boolean));
  return box;
}
