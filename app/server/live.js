// Fast local speech-to-text for conversation, with Moonshine. English only; long recordings use Whisper instead.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { UserError } from './lib.js';
import { wavSamples, dropSilence } from './speech.js';

export const LIVE_REPO = 'onnx-community/moonshine-base-ONNX';
const MODELS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'models');
export const LIVE_DIR = path.join(MODELS, 'm');

export const hasLiveModel = () => ['config.json', 'tokenizer.json', 'encoder_model_quantized.onnx', 'decoder_model_merged_quantized.onnx'].every((f) => fs.existsSync(path.join(LIVE_DIR, f)));

export function createLive() {
  let model, line = Promise.resolve();
  const load = () => {
    model ??= (async () => {
      const { pipeline, env } = await import('@huggingface/transformers');
      env.allowRemoteModels = false;
      env.localModelPath = MODELS;
      return pipeline('automatic-speech-recognition', 'm', { dtype: 'q8', device: 'cpu', subfolder: '', session_options: { intraOpNumThreads: Math.min(4, os.availableParallelism()), interOpNumThreads: 1 } });
    })().catch((e) => { model = undefined; throw e; });
    return model;
  };
  function hear(wav) {
    const job = line.then(async () => {
      const samples = dropSilence(wavSamples(wav));
      if (samples.length < 3200) return '';
      try { return (await (await load())(samples)).text.trim(); } catch (e) {
        console.error(e);
        throw new UserError('I could not make that out. Please say it again.', 500);
      }
    });
    line = job.catch(() => {});
    return job;
  }
  hear.warm = load;
  return hear;
}
