// Turns any recording the browser can play into 16 kHz mono WAV parts the audio model accepts.
const RATE = 16000, PART_SECONDS = 180;

export async function toParts(arrayBuffer) {
  const ctx = new AudioContext({ sampleRate: RATE });
  try {
    const audio = await ctx.decodeAudioData(arrayBuffer);
    const size = RATE * PART_SECONDS;
    const total = Math.max(1, Math.ceil(audio.length / size));
    const channels = Array.from({ length: audio.numberOfChannels }, (_, i) => audio.getChannelData(i));
    return { total, part: (i) => wav(channels, i * size, Math.min(audio.length, (i + 1) * size)) };
  } finally { ctx.close(); }
}

function wav(channels, from, to) {
  const n = to - from, view = new DataView(new ArrayBuffer(44 + n * 2));
  const put = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  put(0, 'RIFF'); view.setUint32(4, 36 + n * 2, true); put(8, 'WAVEfmt '); view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, RATE, true); view.setUint32(28, RATE * 2, true);
  view.setUint16(32, 2, true); view.setUint16(34, 16, true); put(36, 'data'); view.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    let v = 0;
    for (const c of channels) v += c[from + i];
    v = Math.max(-1, Math.min(1, v / channels.length));
    view.setInt16(44 + i * 2, v * 32767, true);
  }
  return new Blob([view], { type: 'audio/wav' });
}
