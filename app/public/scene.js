// The landscape under every page, and Pebble's greeting on the home page. Motion stops for people who ask for less of it.
import { pebble } from './mascot.js';

const tree = (x, y, s, i) => `<g class="tree" style="animation-delay:${-i * 0.7}s" transform="translate(${x} ${y}) scale(${s})"><g><path d="M0 0v-9" stroke="#6b4a33" stroke-width="3"/><path d="M-11-7L0-27l11 20zM-9-17L0-35l9 18zM-6-27L0-43l6 16z"/></g></g>`;
const cloud = (x, y, s, t) => `<g class="cloud" style="animation-duration:${t}s;animation-delay:${-x / 12}s"><path transform="translate(0 ${y}) scale(${s})" d="M10 24a12 12 0 0 1 3-23 17 17 0 0 1 31-2 13 13 0 0 1 17 11 9 9 0 0 1-2 14z"/></g>`;
export function scene(el) {
  const stars = Array.from({ length: 34 }, (_, i) => `<circle class="star" cx="${(i * 137.5) % 1200}" cy="${(i * 53) % 110 + 4}" r="${1 + (i % 3) * 0.5}" style="animation-delay:${-(i % 7) * 0.6}s"/>`).join('');
  const trees = [[40, 226, 1], [72, 230, 0.8], [104, 228, 1.1], [330, 214, 0.8], [356, 216, 1], [610, 226, 0.9], [640, 229, 1.15], [668, 230, 0.75], [905, 214, 1], [934, 212, 0.8], [1110, 224, 1.1], [1142, 227, 0.85], [1172, 228, 1]].map(([x, y, s], i) => tree(x, y, s, i)).join('');
  el.innerHTML = `<svg viewBox="0 0 1200 260" preserveAspectRatio="xMidYMax slice"><g class="stars">${stars}</g><circle class="orb-sky" cx="980" cy="62" r="27"/>
${cloud(0, 40, 1.1, 95)}${cloud(500, 76, 0.8, 130)}${cloud(900, 22, 0.9, 110)}
<g class="birds"><path d="M0 0q6-7 11 0 5-7 11 0M30 13q5-6 9 0 4-6 9 0M-26 15q5-6 9 0 4-6 9 0"/></g>
<path class="far" d="M0 190l90-66 60 38 110-98 84 74 70-42 120 86 96-104 92 80 74-40 108 84 90-90 106 78 100-50v150H0z"/><path class="snow" d="M260 64l-34 30 16-2 12 10 12-12 16 8 8-10zM726 98l-30 32 16-4 10 9 12-11 14 6 6-8zM994 112l-25 25 14-3 10 7 10-9 14 4z"/>
<path class="mid" d="M0 214q120-54 250-18t230-6 240 14 230-26 250 20v62H0z"/><path class="near" d="M0 232q150-26 320-12t310 8 290-12 280 14v30H0z"/>${trees}
<g class="camp" transform="translate(790 224)"><path d="M-30 0L-8-30 14 0z" fill="#ff8a4c"/><path d="M-8-30L14 0H-2z" fill="#c8440f"/><path d="M-12 0l4-14 4 14z" fill="#3a1505"/><g class="fire" transform="translate(34 0)"><circle class="halo" r="24"/><path d="M0-17q9 8 6 15a7 7 0 0 1-12 0q-2-6 2-8 0 3 2 3 3-4 2-10z" fill="#ffb347"/><path d="M-9 0l18 4M9 0l-18 4" stroke="#6b4a33" stroke-width="3" stroke-linecap="round"/></g></g>
<g transform="translate(206 222)"><ellipse rx="17" ry="7" fill="#7f9c91"/><ellipse cy="-10" rx="12" ry="5.500" fill="#9db8ad"/><ellipse cy="-18" rx="7.500" ry="4.500" fill="#ff8a4c"/></g></svg>`;
  const walker = document.createElement('div'); walker.className = 'walker'; walker.append(pebble('happy')); el.append(walker);
  walker.onclick = () => { walker.classList.remove('hop'); void walker.offsetWidth; walker.classList.add('hop'); };
}

const TIPS = ['Two short sessions on different days beat one long one.', 'Close your notes and say it out loud. What you can’t say yet is what to study next.', 'Getting a card wrong, then checking, is how it sticks.', 'Sleep helps you keep what you learned today.', 'Mix two topics in one session. It feels harder and works better.', 'Stuck? Ask the tutor for a hint before the answer.', 'Highlight less than you want to. Pick the one line that matters.', 'Start with the smallest step. The rest gets easier.'];
export function greeting(h, name) {
  const hour = new Date().getHours(), hello = `${hour < 5 ? 'Still up' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}${name ? `, ${name}` : ''}${hour < 5 ? '?' : '!'}`;
  let i = Math.floor(Math.random() * TIPS.length); const tip = h('span', {}, TIPS[i]);
  const next = () => { i = (i + 1) % TIPS.length; tip.textContent = TIPS[i]; tip.getAnimations().forEach((a) => a.cancel()); tip.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 }); };
  const goat = h('button', { type: 'button', class: 'poke', 'aria-label': 'Another tip from Pebble', onclick: () => { goat.classList.remove('hop'); void goat.offsetWidth; goat.classList.add('hop'); next(); } }, pebble('wave'));
  const box = h('div', { class: 'hello' }, goat, h('p', { class: 'bubble' }, h('strong', {}, hello), ' ', tip));
  return box;
}
