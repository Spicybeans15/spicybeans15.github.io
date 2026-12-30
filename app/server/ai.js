import { UserError, extractJson } from './lib.js';

const URL_ = 'https://openrouter.ai/api/v1/chat/completions';

export function createAi(env = process.env, fetchFn = fetch) {
  const key = env.OPENROUTER_API_KEY;
  const models = {
    text: env.CAIRN_MODEL || 'nvidia/nemotron-3-ultra-550b-a55b:free',
    fallback: env.CAIRN_FALLBACK_MODEL || 'nvidia/nemotron-3.5-super-vl:free',
    audio: env.CAIRN_AUDIO_MODEL || 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    video: env.CAIRN_VIDEO_MODEL || '',
  };

  function explain(status, detail) {
    if (status === 401) return new UserError('OpenRouter did not accept the API key. Check OPENROUTER_API_KEY and restart.', 502);
    if (status === 402) return Object.assign(new UserError('This request needs more OpenRouter credit than the account has.', 502), { code: 402 });
    if (status === 429) return new UserError('The AI model is busy or today\'s free limit is used up. Your work is saved; try again in a few minutes.', 503);
    return new UserError(`The AI service returned an error (${status}). ${String(detail || '').slice(0, 200)}`, 502);
  }

  async function call(model, messages, { stream = false, maxTokens = 16000, signal } = {}) {
    if (!key) throw new UserError('No OpenRouter key found. Set OPENROUTER_API_KEY and restart Cairn.', 503);
    const timeout = AbortSignal.timeout(240000);
    let res;
    try {
      res = await fetchFn(URL_, {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, messages, stream, max_tokens: maxTokens, reasoning: { effort: 'low' } }),
        signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
      });
    } catch (e) {
      throw new UserError(e.name === 'TimeoutError' ? 'The AI took too long to answer. Try again.' : 'Could not reach OpenRouter. Check your connection.', 504);
    }
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw explain(res.status, body.error?.message);
    }
    return res;
  }

  async function complete(model, messages, opts) {
    const res = await call(model, messages, opts);
    let body;
    try { body = await res.json(); } catch { throw new UserError('The AI reply was cut off. Try again.', 502); }
    if (body.error) throw explain(body.error.code, body.error.message);
    const choice = body.choices?.[0];
    if (choice?.finish_reason === 'length') throw new UserError('The AI ran out of room before finishing. Try a smaller request.', 502);
    const text = (choice?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();
    if (!text) throw new UserError('The AI returned an empty reply. Try again.', 502);
    return text;
  }

  async function withFallback(fn) {
    try { return await fn(models.text); } catch (e) {
      if (!models.fallback || models.fallback === models.text || !key) throw e;
      return fn(models.fallback);
    }
  }

  const hear = (wavBase64) => complete(models.audio, [{ role: 'user', content: [
      { type: 'text', text: 'Transcribe this recording of a class or study session. Output only the spoken words, with punctuation and paragraph breaks. Write [unclear] where you cannot make something out; never guess. If there is no speech, output exactly [no speech].' },
      { type: 'input_audio', input_audio: { data: wavBase64, format: 'wav' } },
    ] }]);

  return {
    ready: Boolean(key), models,
    text: (messages) => withFallback((m) => complete(m, messages)),
    // validate() throws if the reply is unusable, which also triggers the fallback model.
    json: (messages, validate) => withFallback(async (m) => {
      const reply = await complete(m, messages);
      try { return validate(extractJson(reply)); } catch (e) {
        if (e instanceof UserError) throw e;
        throw new UserError('The AI reply could not be used. Try again.', 502);
      }
    }),
    transcribe: async (wav) => {
      try { return await hear(wav.toString('base64')); } catch (e) {
        if (e.code !== 402) throw e;
        throw new UserError('OpenRouter needs at least $0.50 of credit on the account before it accepts audio, even for free models. The recording is saved here, so you can transcribe it later, or type the text yourself.', 502);
      }
    },
    video(url, prompt) {
      if (!models.video) throw new UserError('Reading videos directly needs a video model, which needs OpenRouter credit. Paste the text instead.');
      return complete(models.video, [{ role: 'user', content: [
        { type: 'text', text: prompt }, { type: 'video_url', video_url: { url } }] }]);
    },
    async *stream(messages, signal) {
      const res = await withFallback((m) => call(m, messages, { stream: true, signal }));
      const decoder = new TextDecoder();
      let buf = '';
      for await (const chunk of res.body) {
        buf += decoder.decode(chunk, { stream: true });
        let nl;
        while ((nl = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!line.startsWith('data:')) continue;
          const data = line.slice(5).trim();
          if (data === '[DONE]') return;
          let part;
          try { part = JSON.parse(data); } catch { continue; }
          if (part.error) throw explain(part.error.code, part.error.message);
          const t = part.choices?.[0]?.delta?.content;
          if (t) yield t;
        }
      }
    },
  };
}
