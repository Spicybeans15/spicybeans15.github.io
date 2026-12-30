// Local speech-to-text with Whisper. Audio never leaves the computer.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { UserError } from './lib.js';

export const REPO = 'onnx-community/whisper-small';
const MODELS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'models');
// Short and flat on purpose: the speech library cannot open paths over 260 characters on Windows.
export const MODEL_DIR = path.join(MODELS, 'w');
// Using every core stalls on processors that mix fast and slow cores; 4 was the quickest measured.
const THREADS = Math.min(4, os.availableParallelism());
export const LANGUAGES = { en: 'English', es: 'Spanish', fr: 'French', de: 'German', it: 'Italian', pt: 'Portuguese', nl: 'Dutch', pl: 'Polish', ru: 'Russian', uk: 'Ukrainian', tr: 'Turkish', ar: 'Arabic', hi: 'Hindi', zh: 'Chinese', ja: 'Japanese', ko: 'Korean' };
const NEEDED = ['config.json', 'tokenizer.json', 'encoder_model_quantized.onnx', 'decoder_model_merged_quantized.onnx'];

export const hasSpeechModel = () => NEEDED.every((f) => fs.existsSync(path.join(MODEL_DIR, f)));

// The page always sends 16 kHz mono 16-bit WAV with a plain 44-byte header.
export function wavSamples(buf) {
  const ok = buf.length > 44 && buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 36, 40) === 'data'
    && buf.readUInt16LE(22) === 1 && buf.readUInt32LE(24) === 16000 && buf.readUInt16LE(34) === 16;
  if (!ok) throw new UserError('That recording part is not in the expected audio format.');
  const out = new Float32Array((buf.length - 44) >> 1);
  for (let i = 0; i < out.length; i++) out[i] = buf.readInt16LE(44 + i * 2) / 32768;
  return out;
}

// Whisper invents words when given silence, so any pause over a second is shortened to half a second.
// Returns an empty array when there is nothing to hear.
export function dropSilence(samples) {
  const win = 1600, keep = [];
  let quiet = 0, heard = false;
  for (let i = 0; i < samples.length; i += win) {
    const part = samples.subarray(i, i + win);
    let sum = 0;
    for (const v of part) sum += v * v;
    if (Math.sqrt(sum / part.length) > 0.003) { quiet = 0; heard = true; keep.push(part); continue; }
    quiet++;
    if (quiet <= 10) keep.push(part);
    else if (quiet === 11) keep.length -= 5;
  }
  if (!heard) return new Float32Array(0);
  const out = new Float32Array(keep.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of keep) { out.set(p, at); at += p.length; }
  return out;
}

export function createSpeech() {
  let model, line = Promise.resolve();
  async function load() {
    const { pipeline, env } = await import('@huggingface/transformers');
    env.allowRemoteModels = false;
    env.localModelPath = MODELS;
    return pipeline('automatic-speech-recognition', 'w', { dtype: 'q8', device: 'cpu', subfolder: '', session_options: { intraOpNumThreads: THREADS, interOpNumThreads: 1 } });
  }
  return function transcribe(wav, language = 'en') {
    const job = line.then(async () => {
      const samples = dropSilence(wavSamples(wav));
      if (!samples.length) return '[no speech]';
      try {
        model ??= load();
        const out = await (await model)(samples, { chunk_length_s: 30, stride_length_s: 5, task: 'transcribe', language });
        return out.text.trim() || '[no speech]';
      } catch (e) {
        model = undefined;
        console.error(e);
        throw new UserError('The speech model could not read this part. The recording is saved, so you can try again.', 500);
      }
    });
    line = job.catch(() => {}); // one part at a time: each already uses most of the processor
    return job;
  };
}
