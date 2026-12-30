// Local text-to-speech with Kokoro. Turns a two-host script into one WAV file.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const VOICE_REPO = 'onnx-community/Kokoro-82M-v1.0-ONNX';
const MODELS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'models');
export const VOICE_DIR = path.join(MODELS, 'k');
export const HOSTS = { A: { name: 'Maya', voice: 'af_heart' }, B: { name: 'Theo', voice: 'am_michael' } };
const RATE = 24000;

export const hasVoiceModel = () => ['config.json', 'tokenizer.json', 'model_quantized.onnx'].every((f) => fs.existsSync(path.join(VOICE_DIR, f)));

// The model cuts off very long input, so each turn is spoken a sentence or two at a time.
export function speakable(text, max = 240) {
  const out = [];
  for (const s of text.match(/[^.!?]+(?:[.!?]+["')\]]*|$)\s*/g) || [text]) {
    const pieces = s.length <= max ? [s] : s.match(new RegExp(`.{1,${max}}(?:\\s|$)|.{1,${max}}`, 'gs'));
    for (const p of pieces) {
      if (out.length && out.at(-1).length + p.length <= max) out[out.length - 1] += p;
      else out.push(p);
    }
  }
  return out.map((s) => s.trim()).filter((s) => /[\p{L}\p{N}]/u.test(s));
}

export function toWav(chunks) {
  const n = chunks.reduce((a, c) => a + c.length, 0), b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  let at = 44;
  for (const c of chunks) for (const v of c) { b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), at); at += 2; }
  return b;
}

export function createVoice() {
  let model, line = Promise.resolve();
  const load = () => {
    model ??= (async () => {
      const { StyleTextToSpeech2Model, AutoTokenizer, env } = await import('@huggingface/transformers');
      const { KokoroTTS } = await import('kokoro-js');
      env.allowRemoteModels = false;
      env.localModelPath = MODELS;
      const threads = Math.min(4, os.availableParallelism());
      return new KokoroTTS(
        await StyleTextToSpeech2Model.from_pretrained('k', { dtype: 'q8', device: 'cpu', subfolder: '', session_options: { intraOpNumThreads: threads, interOpNumThreads: 1 } }),
        await AutoTokenizer.from_pretrained('k'));
    })().catch((e) => { model = undefined; throw e; });
    return model;
  };
  // One sentence at a time, and live conversation goes ahead of episodes waiting in line.
  const waiting = [];
  let busy = false;
  async function next() {
    if (busy || !waiting.length) return;
    busy = true;
    const at = waiting.findIndex((w) => w.live), job = waiting.splice(at < 0 ? 0 : at, 1)[0];
    if (job.signal?.aborted) { busy = false; job.done(new Float32Array()); return next(); }
    try { job.done((await (await load()).generate(job.text, { voice: job.voice })).audio); } catch (e) { job.failed(e); }
    busy = false;
    next();
  }
  const speak = (text, voice, live, signal) => new Promise((done, failed) => { waiting.push({ text, voice, live, signal, done, failed }); next(); });

  // onLine(i) runs before each turn; return false from it to stop early.
  function perform(lines, onLine = () => true) {
    const job = line.then(async () => {
      const chunks = [], starts = [];
      let samples = 0;
      const put = (c) => { chunks.push(c); samples += c.length; };
      for (let i = 0; i < lines.length; i++) {
        if (onLine(i) === false) return null;
        if (i) put(new Float32Array(RATE * (lines[i].speaker === lines[i - 1].speaker ? 0.2 : 0.35)));
        starts.push(Math.round(samples / RATE * 100) / 100);
        for (const s of speakable(lines[i].text)) put(await speak(s, HOSTS[lines[i].speaker].voice, false));
      }
      return { wav: toWav(chunks), starts, seconds: Math.round(samples / RATE) };
    });
    line = job.catch(() => {});
    return job;
  }
  perform.say = async (text, signal) => {
    const out = [];
    for (const s of speakable(text)) out.push(await speak(s, HOSTS.A.voice, true, signal));
    return toWav(out);
  };
  perform.warm = load;
  return perform;
}
