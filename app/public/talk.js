// Hands-free listening: decides when someone starts and stops speaking, and hands over each utterance as WAV.
const FRAME = 512 / 16000;

export async function listen({ onStart, onEnd, onLevel, isTutorTalking, patience }) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  let ctx, tap;
  let muted = false, floor = 0.004, loud = 0, quiet = 0, talking = false, took = [], before = [];
  try {
    ctx = new AudioContext({ sampleRate: 16000 });
    await ctx.audioWorklet.addModule('worklet.js');
    if (ctx.state === 'suspended') await ctx.resume();
    tap = new AudioWorkletNode(ctx, 'tap', { numberOfOutputs: 0 });
    ctx.createMediaStreamSource(stream).connect(tap);
  } catch (e) { stream.getTracks().forEach((t) => t.stop()); ctx?.close(); throw e; }
  const reset = () => { talking = false; loud = quiet = 0; took = []; before = []; };
  tap.port.onmessage = ({ data }) => {
    if (muted) return onLevel(0);
    let sum = 0; for (const v of data) sum += v * v;
    const rms = Math.sqrt(sum / data.length), over = isTutorTalking();
    onLevel(Math.min(1, rms * 9));
    if (!talking) floor += (Math.min(rms, 0.03) - floor) * (rms < floor ? 0.2 : 0.008);
    // While the tutor speaks, it takes a clearer, longer sound to count as an interruption.
    const bar = Math.max(0.011, floor * 3) * (over ? 2.2 : 1);
    if (!talking) {
      before.push(data); if (before.length > 14) before.shift();
      loud = rms > bar ? loud + 1 : Math.max(0, loud - 1);
      if (loud >= (over ? 8 : 4)) { talking = true; quiet = 0; took = before; before = []; onStart(); }
      return;
    }
    took.push(data);
    quiet = rms > bar * 0.7 ? 0 : quiet + 1;
    if (quiet * FRAME > (patience?.() ?? 0.75) || took.length * FRAME > 30) { const said = took; const long = said.length - quiet > 9; reset(); onEnd(long ? wav(said) : null); }
  };
  return { mute(v) { muted = v; reset(); stream.getTracks().forEach((t) => { t.enabled = !v; }); }, stop() { tap.port.onmessage = null; stream.getTracks().forEach((t) => t.stop()); ctx.close(); } };
}

function wav(frames) {
  const n = frames.length * 512, v = new DataView(new ArrayBuffer(44 + n * 2)), put = (at, s) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
  put(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); put(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); put(36, 'data'); v.setUint32(40, n * 2, true);
  let at = 44; for (const f of frames) for (const s of f) { v.setInt16(at, Math.max(-1, Math.min(1, s)) * 32767, true); at += 2; }
  return new Blob([v], { type: 'audio/wav' });
}

// Contour rings that breathe with whoever is speaking.
export function orb(canvas, read) {
  let level = 0;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  requestAnimationFrame(function frame(t) {
    if (!canvas.isConnected) return;
    const { value, state } = read(), c = canvas.getContext('2d'), s = 160;
    if (canvas.width !== s) canvas.width = canvas.height = s;
    level += (value - level) * 0.25;
    const css = getComputedStyle(canvas), color = css.getPropertyValue(state === 'hearing' ? '--go' : state === 'speaking' ? '--b' : state === 'thinking' ? '--go-2' : '--contour');
    c.clearRect(0, 0, s, s); c.strokeStyle = color; c.lineWidth = 3;
    for (let r = 0; r < 5; r++) {
      const base = 14 + r * 11 + level * r * 5, sp = calm.matches ? 0 : t / (state === 'thinking' ? 260 : 900);
      c.globalAlpha = 1 - r * 0.17; c.beginPath();
      for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, k = base + Math.sin(a * 3 + sp + r) * (1.5 + level * 7) + Math.sin(a * 2 - sp * 0.7) * 1.6; c[i ? 'lineTo' : 'moveTo'](s / 2 + Math.cos(a) * k, s / 2 + Math.sin(a) * k); }
      c.closePath(); c.stroke();
    }
    c.globalAlpha = 1; requestAnimationFrame(frame);
  });
  return canvas;
}
