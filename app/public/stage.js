// The conversation screen: whiteboard on top, voice controls below.
import { createBoard } from './board.js';
import { listen, orb } from './talk.js';
import { asksStudent, givesUp } from './pictures.js';

export function openStage({ h, icon, api, book, cite, live, voices, mic = false, question = '', replay = null, lesson = null, onKeep, onClose }) {
  const sheet = h('div', { class: 'board', tabindex: 0, 'aria-label': 'Whiteboard' }), board = createBoard(sheet);
  const caption = h('p', { class: 'caption', 'aria-live': 'polite' }), said = h('p', { class: 'said soft' });
  let state = 'ready', ear = null, level = 0, turn = null, muted = false, closed = false, unanswered = '', taught = false, begun = false;
  const rings = orb(h('canvas', { class: 'orb', 'aria-hidden': 'true' }), () => ({ value: state === 'speaking' ? ((turn?.sub ?? turn)?.loudness?.() ?? 0) : level, state }));
  const label = h('strong', { role: 'status' });
  const names = { starting: 'Getting ready', ready: lesson ? lesson.title : 'Ask me anything', listening: 'Listening', hearing: 'I hear you', thinking: 'Thinking', speaking: 'Talk any time to interrupt', asking: 'Your turn. Take your time.', muted: 'Microphone off' };
  const set = (s) => { state = s; label.textContent = s === 'speaking' && !ear ? 'Explaining' : names[s]; dialog.dataset.state = s; keep.hidden = !onKeep || !kept.length || !['ready', 'listening', 'muted'].includes(s); };
  const rest = () => { asking(false); set(ear ? (muted ? 'muted' : 'listening') : 'ready'); if (lesson) { onward.hidden = taught; onward.textContent = begun ? 'Carry on with the lesson' : 'Start the lesson'; end.textContent = taught ? 'Try the questions' : 'End'; } };
  const box = h('input', { type: 'text', placeholder: lesson ? 'Ask about this lesson any time' : 'Or type a question', 'aria-label': 'Type a question' });
  const micButton = h('button', { class: 'btn', type: 'button', onclick: toggleMic }), end = h('button', { class: 'btn go', type: 'button', onclick: () => leave() }, 'End');
  // Everything drawn so far can be kept in a folder, once nothing is playing.
  const kept = [], keep = h('button', { class: 'btn', type: 'button', onclick: () => onKeep([...kept], lesson?.title ?? '') }, 'Save whiteboard'); keep.hidden = true;
  const onward = h('button', { class: 'btn go', type: 'button', onclick: () => { const w = waiting(); if (w) w.go(); else { interrupt(); teach(begun); } } }, 'Start the lesson'); onward.hidden = true;
  const send = h('button', { class: 'btn', type: 'submit' }, 'Ask');
  const form = h('form', { class: 'typed', onsubmit: (e) => { e.preventDefault(); const q = box.value.trim(); if (q) { box.value = ''; if (waiting()) return answer(q); interrupt(); unanswered = ''; ask(q); } } }, box, send);
  // A question from the tutor holds the lesson until the student answers or asks to see the answer. There is no time limit.
  const waiting = () => (turn?.waiting && !turn.waiting.busy ? turn.waiting : null);
  function asking(on) {
    box.placeholder = on ? 'Type your answer' : lesson ? 'Ask about this lesson any time' : 'Or type a question'; box.setAttribute('aria-label', on ? 'Type your answer' : 'Type a question'); send.textContent = on ? 'Answer' : 'Ask';
    onward.hidden = !on; if (!on) return;
    onward.textContent = 'Show me the answer'; set('asking'); if (matchMedia('(pointer: fine)').matches) box.focus({ preventScroll: true });
  }
  const dialog = h('dialog', { class: 'stage', 'aria-label': 'Talk with the tutor' }, sheet, h('div', { class: 'console' }, rings, h('div', { class: 'words' }, label, said, caption), h('div', { class: 'row' }, live && micButton, onward, keep, form, end)));

  function drawMic() { micButton.replaceChildren(icon('record'), !ear ? 'Talk' : muted ? 'Unmute' : 'Mute'); }
  async function toggleMic() { if (!ear) return startMic(); muted = !muted; ear.mute(muted); drawMic(); if (!turn) rest(); }
  async function startMic() {
    const before = state;
    set('starting'); micButton.disabled = true;
    try {
      const warm = api('POST', '/voice/warm');
      const got = await listen({
        isTutorTalking: () => state === 'speaking', onLevel: (v) => { level = v; },
        // Thinking aloud has pauses in it, so an answer may take a longer breath than a question.
        patience: () => (waiting() ? 2.2 : 0.75),
        onStart: () => { if (!waiting()) interrupt(true); set('hearing'); },
        onEnd: async (wav) => {
          if (closed) return;
          const w = waiting();
          if (w) {
            if (!wav) return set('asking');
            set('thinking');
            try {
              const { text } = await api('POST', '/voice/hear', wav);
              if (closed || waiting() !== w) return;
              if (!/\p{L}/u.test(text) || /^\W*((ok(ay)?|please|wait|hold on|pause|hang on|hm+|um+|uh+|let me (think|see)|give me|one (second|moment)|a (second|moment|minute))\W*)+$/i.test(text)) set('asking'); else answer(text);
            } catch (e) { if (waiting() === w) { set('asking'); caption.textContent = e.message; } }
            return;
          }
          if (!wav) return turn ? undefined : rest();
          interrupt(true); set('thinking');
          const mine = { hearing: true }; turn = mine;
          try {
            const { text } = await api('POST', '/voice/hear', wav);
            if (closed) return;
            if (turn !== mine) { if (mine.carryOn && /\p{L}/u.test(text)) unanswered = `${unanswered} ${text}`.trim(); return; }
            turn = null;
            // "Stop" or "wait" on its own just pauses the tutor.
            if (/^\W*((ok(ay)?|please|stop|wait|hold on|pause|hang on|one (second|moment))\W*)+$/i.test(text)) { unanswered = ''; said.textContent = ''; caption.textContent = 'Paused. Go ahead when you’re ready.'; rest(); } else if (lesson && begun && !taught && /^\W*((ok(ay)?|please|yes|now|you can|the lesson|with)\W+)*(go on|go ahead|continue|carry on|keep going)(\W+(please|now|with|the|lesson|teaching))*\W*$/i.test(text)) { unanswered = ''; teach(true); } else if (/\p{L}/u.test(text)) ask(text); else rest();
          } catch (e) { if (turn === mine) { turn = null; problem(e); } }
        },
      });
      if (closed) return got.stop();
      ear = got;
      await warm;
      if (state === 'starting') { if (turn) set(before); else rest(); }
    } catch (e) { ear?.stop(); ear = null; if (turn) set(before); else set('ready'); caption.textContent = ['NotAllowedError', 'NotFoundError'].includes(e.name) ? 'The microphone is blocked or missing. Allow it in your browser, or type your question.' : e.message; } finally { micButton.disabled = false; drawMic(); }
  }
  const problem = (e) => { caption.textContent = e.message; rest(); };

  // Stops the current answer. What was already said stays in the conversation; the rest is dropped.
  // bySpeech: the student is still talking, so an unanswered question carries on into the next one.
  function interrupt(bySpeech = false) {
    const t = turn; turn = null;
    if (t?.hearing) t.carryOn = bySpeech;
    if (!t?.stop) return;
    t.stop(); board.settle(); asking(false);
    if (t.sub?.id && !t.sub.finished) api('PATCH', `/notebooks/${book.id}/messages/${t.sub.id}`, { steps: t.sub.shown }).catch(() => {});
    if (t.lesson && t.shown) begun = true;
    if (!t.shown && bySpeech && !t.lesson) unanswered = t.question ?? '';
    if (t.id && !t.finished) api('PATCH', `/notebooks/${book.id}/messages/${t.id}`, { steps: t.shown }).catch(() => {});
  }

  function play(steps, more, t) {
    // steps grows while the answer streams in; audio for the next step is fetched ahead so there is no gap.
    const sound = new Map(), gain = { v: 0 };
    let audio = null, meter = null, ctx = null, stopped = false, wake = () => {}, arrived = () => {};
    // A new step only wakes the wait for steps. It must never cut short the sentence being spoken.
    t.wake = () => arrived();
    t.loudness = () => { if (!meter || !audio || audio.paused) return 0; const d = new Uint8Array(meter.fftSize); meter.getByteTimeDomainData(d); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x - 128)); return m / 90; };
    const fetchSound = (i) => {
      if (!voices || !steps[i]?.say || sound.has(i)) return;
      sound.set(i, fetch('/api/voice/say', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: steps[i].say }), signal: t.abort.signal }).then((r) => (r.ok ? r.blob() : null)).catch(() => null));
    };
    t.fetchSound = fetchSound;
    t.halt = () => { stopped = true; if (audio) { audio.pause(); URL.revokeObjectURL(audio.src); } ctx?.close().catch(() => {}); ctx = null; wake(); };
    return (async () => {
      for (let i = 0; !stopped; i++) {
        while (!steps[i] && more() && !stopped) await new Promise((r) => { wake = arrived = r; });
        if (stopped || !steps[i]) break;
        const step = steps[i];
        fetchSound(i); fetchSound(i + 1);
        const blob = await sound.get(i);
        if (stopped) break;
        set('speaking'); t.shown = i + 1;
        caption.replaceChildren(step.say, ' ', ...step.passages.map((n) => cite(n)));
        let length = Math.max(1400, step.say.length * 62), ended;
        if (blob) {
          audio = new Audio(URL.createObjectURL(blob));
          await new Promise((r) => { audio.onloadedmetadata = r; audio.onerror = r; });
          if (stopped) break;
          if (Number.isFinite(audio.duration)) length = audio.duration * 1000;
          ctx ??= new AudioContext(); const src = ctx.createMediaElementSource(audio); meter = ctx.createAnalyser(); src.connect(meter); meter.connect(ctx.destination);
          ended = new Promise((r) => { audio.onended = r; audio.onerror = r; wake = r; });
          await audio.play().catch(() => { ended = new Promise((r) => { wake = r; setTimeout(r, length); }); });
          if (stopped) break;
        } else ended = new Promise((r) => { wake = r; setTimeout(r, length); });
        kept.push(...step.draw);
        const drawn = Promise.all(step.draw.map((d) => board.draw(d, Math.min(d.op === 'picture' || d.op === 'sketch' ? 8000 : 3200, length * 0.85 / step.draw.length))));
        await ended;
        if (audio) URL.revokeObjectURL(audio.src);
        if (!stopped) await Promise.race([drawn, new Promise((r) => { wake = r; })]);
        if (!stopped && t.asks && i && asksStudent(step) && (steps[i + 1] || more())) {
          await new Promise((r) => { wake = r; t.waiting = { question: step.say, go: r }; asking(true); });
          t.waiting = null; if (!stopped) { asking(false); set('thinking'); }
        }
      }
      ctx?.close().catch(() => {}); ctx = null;
    })();
  }

  async function teach(resume = false) {
    unanswered = ''; onward.hidden = true;
    const t = await ask(resume ? 'Carry on with the lesson' : `Teach me “${lesson.title}”`, { section: lesson.id, resume });
    if (t.shown) begun = true;
    if (t.finished) taught = true;
    if (!turn && !closed) rest();
  }
  // Says how the answer was, then the lesson goes on and explains it.
  async function answer(text) {
    const t = turn, w = t.waiting;
    said.textContent = `“${text}”`;
    if (givesUp(text)) return w.go();
    w.busy = true; asking(false); set('thinking'); caption.textContent = '';
    const sub = t.sub = { abort: new AbortController(), shown: 0, id: null, finished: false }, steps = []; let open = true;
    sub.stop = () => { sub.abort.abort(); sub.halt?.(); };
    const playing = play(steps, () => open, sub);
    try { await read({ message: text, answering: w.question }, steps, sub); open = false; sub.wake(); await playing; sub.finished = true; }
    catch { open = false; sub.halt(); if (turn === t) caption.textContent = 'Your answer could not be checked. Here is how it goes.'; }
    if (turn !== t) return;
    t.sub = null; said.textContent = lesson?.title ?? ''; w.go();
  }
  // Reads the steps of a reply as they arrive.
  async function read(body, steps, t) {
    const r = await fetch(`/api/notebooks/${book.id}/explain`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: t.abort.signal });
    if (!r.ok) throw new Error((await r.json()).error);
    const reader = r.body.pipeThrough(new TextDecoderStream()).getReader(); let buf = '';
    for (;;) {
      const { value, done } = await reader.read(); if (done) break;
      buf += value; const lines = buf.split('\n'); buf = lines.pop();
      for (const l of lines) { const x = JSON.parse(l); if (x.error) throw new Error(x.error); if (x.step) { t.id = x.id; steps.push(x.step); if (steps.length < 3) t.fetchSound(steps.length - 1); t.wake(); } }
    }
  }
  async function ask(text, body) {
    const question = `${unanswered} ${text}`.trim(); unanswered = '';
    const t = { question, lesson: Boolean(body), asks: Boolean(body), abort: new AbortController(), shown: 0, id: null, finished: false }, steps = [];
    let open = true;
    turn = t; set('thinking'); said.textContent = body ? lesson.title : `“${question}”`; caption.textContent = body && !body.resume ? 'Getting your lesson ready' : ''; onward.hidden = true;
    t.stop = () => { t.abort.abort(); t.halt?.(); t.sub?.stop(); };
    const playing = play(steps, () => open, t);
    try {
      await read(body ?? { message: question }, steps, t);
      open = false; t.wake();
      await playing;
      t.finished = true;
      if (turn === t) { turn = null; rest(); }
    } catch (e) {
      open = false; t.halt?.();
      if (turn === t) { turn = null; problem(e); }
    }
    return t;
  }

  dialog.addEventListener('close', () => { closed = true; interrupt(); ear?.stop(); ear = null; removeEventListener('hashchange', leave); dialog.remove(); onClose({ taught }); });
  dialog.addEventListener('cancel', (e) => { if (e.target !== dialog) e.stopPropagation(); });
  const leave = () => { interrupt(); dialog.close(); }; // quiet at once: the close event can come late
  addEventListener('hashchange', leave);
  if (voices) api('POST', '/voice/warm').catch(() => {});
  document.body.append(dialog); dialog.showModal(); drawMic(); set('ready');
  if (replay) {
    const t = { abort: new AbortController(), shown: 0, finished: true, asks: true }; turn = t; t.stop = () => { t.abort.abort(); t.halt(); t.sub?.stop(); };
    play(replay, () => false, t).then(() => { if (turn === t) { turn = null; rest(); } });
  } else if (mic) startMic(); else if (lesson) teach(); else if (question) ask(question);
  return dialog;
}
