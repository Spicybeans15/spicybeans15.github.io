// "Continue with Google": the server swaps Google's one-time code for the person's Google id and first name.
// Nothing from Google runs on the page, and Cairn never asks for the email address.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const TEN = 6e5, rand = () => crypto.randomBytes(32).toString('base64url'), sha = (t) => crypto.createHash('sha256').update(t).digest('base64url');
const same = (a, b) => { const x = Buffer.from(String(a ?? '')), y = Buffer.from(String(b ?? '')); return x.length === y.length && crypto.timingSafeEqual(x, y); };
export const BACK = '/auth/google';

export function googleKeys(dataDir) {
  const file = path.join(dataDir, 'google.json');
  const read = (v) => { const k = v?.web ?? v ?? {}, id = String(k.client_id ?? '').trim(), secret = String(k.client_secret ?? '').trim(); return /^[\w-]+\.apps\.googleusercontent\.com$/.test(id) && /^[\w-]{10,200}$/.test(secret) ? { id, secret } : null; };
  return {
    get() { try { return read(JSON.parse(fs.readFileSync(file, 'utf8'))); } catch { return null; } },
    save(v) { const k = read(v); if (k) fs.writeFileSync(file, JSON.stringify({ client_id: k.id, client_secret: k.secret }, null, 2), { mode: 0o600 }); return k; },
  };
}

export function createGoogle({ now, at = {} }) {
  const auth = at.auth ?? 'https://accounts.google.com/o/oauth2/v2/auth', token = at.token ?? 'https://oauth2.googleapis.com/token', waiting = new Map();
  return {
    // `ticket` goes in a cookie, so only the browser that started can finish.
    start(keys, redirect, note) {
      for (const [k, w] of waiting) if (w.until < now()) waiting.delete(k);
      if (waiting.size > 500) waiting.clear();
      const state = rand(), ticket = rand(), nonce = rand(), verifier = rand();
      waiting.set(state, { ticket, nonce, verifier, redirect, note, until: now() + TEN });
      const q = new URLSearchParams({ client_id: keys.id, redirect_uri: redirect, response_type: 'code', scope: 'openid profile', state, nonce, code_challenge: sha(verifier), code_challenge_method: 'S256', prompt: 'select_account' });
      return { ticket, url: `${auth}?${q}` };
    },
    async finish(keys, { state, code, ticket }) {
      const w = waiting.get(String(state ?? '')); if (!w || w.until < now() || !same(w.ticket, ticket)) return { problem: 'That sign-in took too long or was started somewhere else. Try again.' };
      waiting.delete(String(state));
      if (!code) return { problem: 'Google sign-in was cancelled.' };
      let who;
      try {
        const r = await fetch(token, { method: 'POST', body: new URLSearchParams({ code: String(code), client_id: keys.id, client_secret: keys.secret, redirect_uri: w.redirect, grant_type: 'authorization_code', code_verifier: w.verifier }), signal: AbortSignal.timeout(15000) });
        const j = await r.json(); if (!r.ok) { console.error('Google refused the sign-in:', j.error); return { problem: j.error === 'invalid_client' ? 'Google did not accept Cairn’s client ID and secret. Check the one-time setup.' : 'Google did not accept that sign-in. Try again.' }; }
        // The token comes straight from Google over HTTPS, so its claims are checked but its signature need not be.
        who = JSON.parse(Buffer.from(String(j.id_token).split('.')[1], 'base64url').toString('utf8'));
      } catch (e) { console.error('Google sign-in:', e.message); return { problem: 'Could not reach Google. Check the internet connection and try again.' }; }
      if (!['https://accounts.google.com', 'accounts.google.com'].includes(who.iss) || who.aud !== keys.id || !(who.exp * 1000 > now() - 6e4) || !same(who.nonce, w.nonce) || typeof who.sub !== 'string' || !who.sub) return { problem: 'Google’s answer did not match this sign-in. Try again.' };
      return { sub: who.sub, name: String(who.given_name || who.name || ''), note: w.note };
    },
  };
}
