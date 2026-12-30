// Kokoro voices, about 92 MB. Run: npm run get-voice-model
import { VOICE_DIR, VOICE_REPO } from '../server/voice.js';
import { getModel } from './get-model.js';

await getModel({ repo: VOICE_REPO, revision: '1939ad2a8e416c0acfeecc08a694d14ef25f2231', dir: VOICE_DIR,
  files: ['config.json', 'tokenizer.json', 'tokenizer_config.json', 'onnx/model_quantized.onnx'] });
