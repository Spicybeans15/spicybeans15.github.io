// Two card games. Both use the notebook's own flashcards.
import { pebble, celebrate } from './mascot.js';

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const best = (key, v, better) => { const old = Number(localStorage.getItem(key)) || null; if (v !== undefined && (old === null || better(v, old))) { localStorage.setItem(key, v); return v; } return old; };

export function gamesPage({ h, inline, nb, needCards, plural }) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const fresh = new Set(nb.sections.filter((s) => s.done_at >= today.getTime()).map((s) => s.id));
  const uniq = (list) => { const f = new Set(), b = new Set(); return list.filter((c) => { const x = c.front.toLowerCase(), y = c.back.toLowerCase(); if (f.has(x) || b.has(y)) return false; f.add(x); b.add(y); return true; }); };
  const all = uniq(nb.cards), mine = uniq(nb.cards.filter((c) => fresh.has(c.section_id)));
  if (all.length < 4) return [needCards()];
  const scope = h('select', { 'aria-label': 'Which cards' }, h('option', { value: 'all' }, `All ${all.length} cards`), mine.length >= 4 && h('option', { value: 'today' }, `Only today’s lessons (${mine.length})`));
  const deck = () => (scope.value === 'today' ? mine : all);
  const stage = h('div', {});
  const pick = (k) => { menu.hidden = true; stage.replaceChildren(k(deck())); stage.querySelector('button')?.focus(); };
  const back = () => { stage.replaceChildren(); grid.replaceChildren(...choices()); menu.hidden = false; };
  const pairKey = `pairs-${nb.id}`, climbKey = `climb-${nb.id}`;
  const card = (title, text, record, fn) => h('button', { class: 'game', type: 'button', onclick: () => pick(fn) }, h('strong', {}, title), h('span', {}, text), h('small', {}, record()));
  const choices = () => [
    card('Pair up', 'Match each question with its answer, as fast as you can.', () => (best(pairKey) ? `Best: ${plural(best(pairKey), 'second')}` : 'No record yet'), pairs),
    card('Climb', 'Answer to help Pebble up the mountain. Three slips and you slide back to camp.', () => (best(climbKey) ? `Best: ${best(climbKey)} points` : 'No record yet'), climb)];
  const grid = h('div', { class: 'books wide' }, choices());
  const menu = h('div', { class: 'stack wide' }, h('label', { class: 'field' }, 'Play with', scope), grid);
  const over = (title, text, again) => h('div', { class: 'sheet stack over-card' }, pebble(again ? 'happy' : 'cheer'), h('h2', { role: 'status' }, title), h('p', {}, text), h('div', { class: 'row' }, h('button', { class: 'btn go', onclick: again }, 'Play again'), h('button', { class: 'btn', onclick: back }, 'All games')));

  function pairs(cards) {
    const set = shuffle(cards).slice(0, 6), start = performance.now(), time = h('strong', {}, '0'), wrap = h('div', { class: 'stack wide' });
    let held = null, left = set.length, miss = 0, lock = false;
    const tiles = shuffle(set.flatMap((c, i) => [[i, c.front, 'q'], [i, c.back, 'a']])).map(([i, text, kind]) => {
      const b = h('button', { class: `tile ${kind}`, type: 'button', 'aria-pressed': 'false', onclick: () => {
        if (lock || b.classList.contains('gone')) return;
        if (!held) { held = b; b.setAttribute('aria-pressed', 'true'); return; }
        const a = held; held = null; a.setAttribute('aria-pressed', 'false');
        if (a === b) return;
        if (a.pair === i) { [a, b].forEach((x) => { x.classList.add('gone'); x.disabled = true; }); if (!--left) done(); return; }
        if (a.kind === kind) { held = b; b.setAttribute('aria-pressed', 'true'); return; }
        miss++; lock = true; [a, b].forEach((x) => x.classList.add('no')); setTimeout(() => { [a, b].forEach((x) => x.classList.remove('no')); lock = false; }, 420);
      } }, inline(text));
      b.pair = i; b.kind = kind; return b;
    });
    const secs = () => Math.round((performance.now() - start) / 1000 + miss * 2);
    const tick = setInterval(() => { if (!wrap.isConnected) return clearInterval(tick); time.textContent = secs(); }, 250);
    function done() {
      clearInterval(tick); const s = secs(), old = best(pairKey), rec = best(pairKey, s, (a, b) => a < b) === s && s !== old;
      wrap.replaceChildren(over(plural(s, 'second'), miss ? `That includes 2 extra seconds for each of ${miss} wrong ${miss === 1 ? 'pair' : 'pairs'}.` : 'Not one wrong pair.', () => pick(pairs)));
      celebrate(rec ? 'New record!' : 'All paired up!', `${set.length} pairs in ${plural(s, 'second')}.`);
    }
    wrap.append(h('div', { class: 'row between wide' }, h('span', {}, time, ' seconds'), h('button', { class: 'link', onclick: back }, 'Leave game')), h('div', { class: 'tiles' }, tiles));
    return wrap;
  }

  function climb(cards) {
    const top = 12; let pile = [], step = 0, slips = 0, points = 0, run = 0;
    const hill = h('div', { class: 'hill', 'aria-hidden': 'true' }), goat = pebble('happy'), info = h('span', { role: 'status' }), ask = h('div', { class: 'stack wide' }), wrap = h('div', { class: 'stack wide' });
    hill.innerHTML = '<svg viewBox="0 0 600 230" preserveAspectRatio="none"><path d="M0 230 90 190 170 200 260 130 330 145 430 60 480 75 545 22 600 60V230Z" class="far"/><path d="M0 230 60 214 545 40 600 80V230Z" class="near"/></svg><i class="flag"></i>';
    hill.append(goat);
    const move = () => { goat.style.left = `${5 + step / top * 82}%`; goat.style.bottom = `${3 + step / top * 72}%`; info.textContent = `${points} points · ${3 - slips} ${3 - slips === 1 ? 'slip' : 'slips'} left`; };
    function next() {
      if (!pile.length) pile = shuffle(cards);
      const c = pile.pop(), opts = shuffle([c, ...shuffle(cards.filter((x) => x !== c)).slice(0, 3)]);
      const buttons = opts.map((o) => h('button', { class: 'opt climb-opt', type: 'button', onclick: (e) => {
        const ok = o === c, b = e.currentTarget; buttons.forEach((x) => { x.disabled = true; }); buttons[opts.indexOf(c)].classList.add('right'); if (!ok) b.classList.add('wrong');
        if (ok) { run++; points += 10 + Math.min(run - 1, 5) * 2; step++; } else { run = 0; slips++; step = Math.max(0, step - 1); }
        goat.classList.remove('hop', 'slip'); void goat.getBoundingClientRect(); goat.classList.add(ok ? 'hop' : 'slip'); move();
        setTimeout(() => { if (!wrap.isConnected) return; if (step >= top || slips >= 3) end(); else { next(); ask.querySelector('button')?.focus({ preventScroll: true }); } }, ok ? 750 : 1900);
      } }, inline(o.back)));
      ask.replaceChildren(h('h2', { class: 'climb-q' }, inline(c.front)), h('div', { class: 'climb-opts' }, buttons));
    }
    function end() {
      const won = step >= top, old = best(climbKey), rec = points > (old ?? 0); best(climbKey, points, (a, b) => a > b);
      wrap.replaceChildren(over(won ? 'You reached the top!' : 'Back to camp', `${points} points.${rec ? ' That is a new record.' : old ? ` Your best is ${old}.` : ''}`, () => pick(climb)));
      if (won || (rec && points)) celebrate(won ? 'Summit!' : 'New record!', `${points} points.`, won);
    }
    wrap.append(h('div', { class: 'row between wide' }, info, h('button', { class: 'link', onclick: back }, 'Leave game')), hill, ask); move(); next();
    return wrap;
  }
  return [menu, stage];
}
