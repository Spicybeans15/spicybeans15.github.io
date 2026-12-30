// Moonshine Base, about 67 MB. Run: npm run get-live-model
import { LIVE_DIR, LIVE_REPO } from '../server/live.js';
import { getModel } from './get-model.js';

await getModel({ repo: LIVE_REPO, revision: 'b1e9b6aae3c3c7298f10c3798393fdf38e8fbbad', dir: LIVE_DIR, files: ['config.json', 'generation_config.json',
  'preprocessor_config.json', 'special_tokens_map.json', 'tokenizer.json', 'tokenizer_config.json', 'onnx/encoder_model_quantized.onnx', 'onnx/decoder_model_merged_quantized.onnx'] });
