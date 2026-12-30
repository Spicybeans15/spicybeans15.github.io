// Focus timer: study sprints with short breaks, and a long one after every fourth. It lives in the sidebar and survives a reload.
const PLANS = [[15, 3, 'A short sprint'], [25, 5, 'The classic'], [50, 10, 'Deep work']];
const words = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export function createFocus({ h, icon, toast }) {
  const el = h('div', { class: 'focus' });
  let ctx = null, t = null;
  try { t = JSON.parse(localStorage.getItem('focus')); } catch { /* start fresh */ }
  if (!t || !PLANS.some(([m]) => m === t.work) || !['work', 'break', 'ready'].includes(t.phase)) t = null;
  const save = () => (t ? localStorage.setItem('focus', JSON.stringify(t)) : localStorage.removeItem('focus'));
  const left = () => (t.pausedLeft ?? t.endsAt - Date.now());
  function chime(notes) {
    try {
      ctx ??= new AudioContext(); ctx.resume();
      notes.forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(), at = ctx.currentTime + i * 0.22; o.frequency.value = f; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.18, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.6); o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + 0.65); });
    } catch { /* silent is fine */ }
  }
  const phase = (name, minutes) => { t.phase = name; t.pausedLeft = null; t.endsAt = Date.now() + minutes * 60000; save(); draw(); };
  const stop = () => { t = null; save(); draw(); };
  function choose() {
    const d = h('dialog', { class: 'goal', 'aria-labelledby': 'focus-title' });
    const pick = (work, rest) => { ctx ??= new AudioContext(); t = { work, rest, round: 1 }; d.close(); phase('work', work); };
    d.append(h('h2', { id: 'focus-title' }, 'How long do you want to focus?'), h('p', { class: 'soft' }, 'Study until the bell, then take a short break. After four sprints you get a longer one.'),
      h('div', { class: 'levels' }, PLANS.map(([w, r, label]) => h('button', { type: 'button', class: 'level', onclick: () => pick(w, r) }, h('b', {}, String(w), h('small', {}, ' min')), h('span', {}, h('strong', {}, label), h('small', {}, `then a ${r}-minute break`))))),
      h('button', { class: 'link', type: 'button', onclick: () => d.close() }, 'Cancel'));
    d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal();
  }
  const time = h('b', {});
  function draw() {
    if (!t) return el.replaceChildren(h('button', { class: 'theme quiet', type: 'button', onclick: choose }, icon('timer'), 'Focus timer'));
    if (t.phase === 'ready') return el.replaceChildren(h('button', { class: 'theme', type: 'button', onclick: () => { t.round++; phase('work', t.work); } }, icon('timer'), 'Start the next sprint'), h('button', { class: 'theme quiet', type: 'button', onclick: stop }, 'Finish for now'));
    time.textContent = words(left());
    const paused = t.pausedLeft !== null;
    el.replaceChildren(h('div', { class: `focus-on ${t.phase}`, role: 'timer', 'aria-label': t.phase === 'work' ? 'Focus time' : 'Break time' }, icon('timer'), h('span', {}, time, h('small', {}, paused ? 'Paused' : t.phase === 'work' ? `Focus, sprint ${t.round}` : 'Break')),
      h('button', { type: 'button', onclick: () => { if (paused) { t.endsAt = Date.now() + t.pausedLeft; t.pausedLeft = null; } else t.pausedLeft = left(); save(); draw(); } }, paused ? 'Resume' : 'Pause'), h('button', { type: 'button', 'aria-label': t.phase === 'work' ? 'Stop the timer' : 'Skip the break', onclick: () => { if (t.phase === 'break') { t.phase = 'ready'; save(); draw(); } else stop(); } }, t.phase === 'work' ? 'Stop' : 'Skip')));
  }
  function check() {
    if (!t || t.phase === 'ready' || t.pausedLeft !== null) return;
    const over = -left();
    if (over < 0) { time.textContent = words(left()); return; }
    // The app was closed for a long time: that sprint is over, so do not ring for it.
    if (over > 3600000) return stop();
    if (t.phase === 'work') {
      const rest = t.round % 4 ? t.rest : t.rest * 3;
      phase('break', rest); chime([659, 784, 988]); toast(`Sprint ${t.round} done. Take ${rest} minutes: stand up, drink some water.`);
    } else { t.phase = 'ready'; save(); draw(); chime([784, 659]); toast('Break over. Start the next sprint when you’re ready.'); }
  }
  setInterval(check, 500); draw(); check();
  return { el };
}
