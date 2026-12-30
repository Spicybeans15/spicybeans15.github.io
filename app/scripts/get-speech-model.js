// Whisper Small, about 252 MB. Run: npm run get-speech-model
import { MODEL_DIR, REPO } from '../server/speech.js';
import { getModel } from './get-model.js';

await getModel({ repo: REPO, revision: '36050c46d777d46dc4b5f43f6d90574fc38f8732', dir: MODEL_DIR, files: ['config.json', 'generation_config.json',
  'preprocessor_config.json', 'tokenizer.json', 'tokenizer_config.json', 'onnx/encoder_model_quantized.onnx', 'onnx/decoder_model_merged_quantized.onnx'] });
