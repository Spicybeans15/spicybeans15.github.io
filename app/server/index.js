import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAi } from './ai.js';
import { createSite } from './accounts.js';
import { createSpeech, hasSpeechModel } from './speech.js';
import { createVoice, hasVoiceModel } from './voice.js';
import { createLive, hasLiveModel } from './live.js';

const dataDir = process.env.CAIRN_DATA || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data');
const ai = createAi();
if (hasSpeechModel()) { ai.transcribe = createSpeech(); ai.localSpeech = true; }
if (hasVoiceModel()) ai.perform = createVoice();
if (hasLiveModel()) ai.hear = createLive();
const port = Number(process.env.PORT) || 4870;
createSite({ ai, dataDir, port, autoCards: true })
  .listen(port, '127.0.0.1', (err) => {
    if (err) { console.error(err.message); process.exit(1); }
    console.log(`Cairn is running at http://localhost:${port}`);
    if (!ai.ready) console.log('No OPENROUTER_API_KEY found: AI features are off.');
  });
