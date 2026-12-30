// Daily goal, streak, and the time counter behind them.
import { pebble, celebrate } from './mascot.js';

const LEVELS = { 5: ['Stroll', 'A light start'], 10: ['Easy walk', 'A little every day'], 15: ['Day hike', 'A steady habit'], 30: ['Uphill', 'Real progress each week'], 45: ['Steep climb', 'For a class you want to ace'], 90: ['Summit push', 'A heavy session'] };
export let study = null;
const flame = () => { const s = document.createElement('span'); s.className = 'flame'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2.500-7 2 1 2.500 2.500 2.500 4 1.500-2 2-5 1-9z"/></svg>'; return s; };

export function daily({ h, api, toast, icon }) {
  const changed = () => dispatchEvent(new Event('studychange'));
  async function load() { study = await api('GET', '/study'); return study; }
  function chooseGoal(first = false) {
    const d = h('dialog', { class: 'goal', 'aria-labelledby': 'goal-title' });
    const pick = async (m) => { try { study = await api('PUT', '/study/goal', { minutes: m }); d.close(); changed(); } catch (e) { toast(e.message); } };
    d.append(h('div', { class: 'row goal-top' }, pebble('wave'), h('div', {}, h('h2', { id: 'goal-title' }, first ? 'Hi, I’m Pebble. How much do you want to study each day?' : 'Change your daily goal'), h('p', { class: 'soft' }, first ? 'Pick what you can keep up. You can change it whenever you like.' : 'It takes effect today.'))),
      h('div', { class: 'levels' }, study.goals.map((m) => h('button', { type: 'button', class: 'level', 'aria-pressed': String(m === study.goal), onclick: () => pick(m) }, h('b', {}, String(m), h('small', {}, ' min')), h('span', {}, h('strong', {}, LEVELS[m][0]), h('small', {}, LEVELS[m][1]))))),
      h('button', { class: 'link', type: 'button', onclick: () => { sessionStorage.setItem('goal-later', '1'); d.close(); } }, first ? 'Decide later' : 'Cancel'));
    d.addEventListener('close', () => d.remove());
    document.body.append(d); d.showModal();
  }
  function card() {
    const s = study; if (!s) return null;
    if (!s.goal) return h('section', { class: 'today unset' }, pebble('happy'), h('div', {}, h('h2', {}, 'Set a daily goal'), h('p', { class: 'soft' }, 'Even five minutes a day adds up.'), h('button', { class: 'btn go', onclick: () => chooseGoal() }, 'Choose a goal')));
    const part = Math.min(1, s.minutes / s.goal), ring = h('div', { class: 'dial', role: 'img', 'aria-label': `${s.minutes} of ${s.goal} minutes today` });
    ring.innerHTML = '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="got" cx="60" cy="60" r="52" pathLength="1"/></svg>';
    ring.querySelector('.got').style.setProperty('--got', s.met ? 1 : part);
    ring.append(h('div', {}, h('b', {}, String(s.minutes)), h('small', {}, `of ${s.goal} min`)));
    return h('section', { class: 'today' }, ring, h('div', { class: 'stack' }, h('div', { class: 'row between wide' }, h('h2', {}, s.met ? 'Goal reached. Nice work.' : s.minutes ? 'Keep going' : 'Today’s session'), h('button', { class: 'link small', onclick: () => chooseGoal() }, 'Change goal')),
      h('div', { class: 'row' }, h('span', { class: `streak${s.streak ? '' : ' none'}` }, flame(), h('strong', {}, s.streak ? `${s.streak}-day streak` : 'Reach your goal to start a streak')), h('span', { class: 'week', role: 'img', 'aria-label': `Goal reached on ${s.week.filter((d) => d.met).length} of the last 7 days` }, s.week.map((d) => h('i', { class: d.met ? 'met' : '' }, new Date(`${d.day}T12:00`).toLocaleDateString('en', { weekday: 'narrow' }))))),
      s.plan.length > 0 ? h('ol', { class: 'plan' }, s.plan.map((p) => h('li', {}, h('a', { href: p.href }, icon(p.kind), h('span', {}, p.title), h('small', {}, `${p.minutes} min`))))) : s.met ? h('p', { class: 'soft' }, 'Anything more today is a bonus.') : h('p', {}, 'Nothing to study yet. ', h('a', { href: '#/textbooks' }, 'Pick a textbook'), ' or add your own material below.')));
  }
  const chip = () => (study?.goal ? h('a', { class: 'chip', href: '#/', title: 'Today' }, flame(), study.streak > 0 && h('strong', {}, String(study.streak)), h('span', {}, study.met ? 'Goal reached' : `${study.minutes} of ${study.goal} min today`)) : null);

  // Counts time only while someone is really here: on a study page, visible, and active or listening.
  let active = Date.now(), last = performance.now(), due = 0;
  for (const e of ['pointermove', 'pointerdown', 'keydown', 'scroll', 'input']) addEventListener(e, () => { active = Date.now(); }, { passive: true, capture: true });
  setInterval(async () => {
    const t = performance.now(), gap = Math.min(6, (t - last) / 1000); last = t;
    const busy = document.querySelector('.stage') || document.querySelector('.deck')?.closest('.playing') || document.querySelector('.watch iframe');
    const here = /^#\/(n\/|review|mix|textbooks\/)/.test(location.hash) && !document.hidden && (Date.now() - active < (busy ? 600000 : 90000));
    if (here) due += gap;
    if (due < 20 || !study) return;
    const seconds = due; due = 0;
    try { const s = await api('POST', '/study/time', { seconds, notebook: Number(/^#\/n\/(\d+)/.exec(location.hash)?.[1]) || undefined }); study = s; if (s.justMet) celebrate('Goal reached!', s.streak > 1 ? `That is ${s.streak} days in a row.` : 'Your streak starts today.', true); changed(); } catch { due += seconds; }
  }, 5000);
  return { load, card, chip, chooseGoal };
}
