import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createSite } from '../server/accounts.js';

async function setup(t) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cairn-')), ai = { ready: false, models: {}, text: async () => 'Clearer words.' };
  const site = createSite({ ai, dataDir }), server = site.listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  t.after(async () => { server.closeAllConnections(); await new Promise((r) => server.close(r)); site.shut(); fs.rmSync(dataDir, { recursive: true, force: true }); });
  const person = () => { let jar = ''; return async (method, url, body, headers = {}) => { const r = await fetch(`http://127.0.0.1:${server.address().port}/api${url}`, { method, body: body && JSON.stringify(body), headers: { 'Content-Type': 'application/json', cookie: jar, ...headers } }); const c = r.headers.get('set-cookie'); if (c) jar = c.split(';')[0]; return { status: r.status, json: await r.json().catch(() => null), cookie: c }; }; };
  return { person, dataDir, port: server.address().port };
}
const up = (name, more = {}) => ({ name, password: 'long enough 1', avatar: 'fox', agree: true, ...more });

test('each account has its own notebooks, and the first can keep what was there', async (t) => {
  const { person } = await setup(t), guest = person(), a = person(), b = person();
  const old = (await guest('POST', '/notebooks', { title: 'Old work' })).json;
  assert.equal((await a('GET', '/account')).json.work, true);
  assert.equal((await a('POST', '/account/signup', up('Ana', { keep: true }))).status, 201);
  assert.equal((await a('GET', '/notebooks')).json[0].title, 'Old work');
  assert.deepEqual((await guest('GET', '/notebooks')).json, []);
  await b('POST', '/account/signup', up('Ben', { keep: false }));
  assert.deepEqual((await b('GET', '/notebooks')).json, []);
  assert.equal((await b('GET', `/notebooks/${old.id}`)).status, 404);
  await b('POST', '/notebooks', { title: 'Ben’s' });
  await b('POST', '/account/signout'); assert.deepEqual((await b('GET', '/notebooks')).json, []);
  assert.equal((await b('POST', '/account/signin', { name: 'BEN', password: 'long enough 1' })).json.user.avatar, 'fox');
  assert.equal((await b('GET', '/notebooks')).json[0].title, 'Ben’s');
  assert.equal((await b('PATCH', '/account', { avatar: 'owl' })).json.user.avatar, 'owl');
});
test('bad sign-ups, wrong passwords and other sites are refused', async (t) => {
  const { person, dataDir } = await setup(t), a = person(), x = person();
  for (const bad of [up('A'), up('Ana', { password: 'short' }), up('Ana', { avatar: '../x' }), up('<b>hi</b>')]) assert.equal((await x('POST', '/account/signup', bad)).status, 400);
  const r = await a('POST', '/account/signup', up('Ana'));
  assert.match(r.cookie, /HttpOnly/); assert.match(r.cookie, /SameSite=Strict/);
  assert.equal((await x('POST', '/account/signup', up('ana'))).status, 409);
  assert.equal((await x('POST', '/account/signin', { name: 'nobody', password: 'x' })).status, 401);
  for (let i = 0; i < 5; i++) assert.equal((await x('POST', '/account/signin', { name: 'Ana', password: 'wrong' })).status, 401);
  assert.equal((await x('POST', '/account/signin', { name: 'Ana', password: 'long enough 1' })).status, 429);
  assert.equal((await x('PATCH', '/account', { avatar: 'owl' })).status, 401);
  assert.equal((await x('POST', '/account/signup', up('Eve'), { Origin: 'https://evil.example' })).status, 403);
  for (const f of fs.readdirSync(dataDir).filter((n) => n.startsWith('accounts.db'))) assert.ok(!fs.readFileSync(path.join(dataDir, f)).includes('long enough 1'));
});

// Over the private link. Node's fetch does not let a Host header through, so this uses http directly.
test('the private link needs a sign-in, and no other address gets in', async (t) => {
  const { person, dataDir, port } = await setup(t), home = person(), host = 'pc.tail1234.ts.net';
  const ask = (method, url, { body, ...headers } = {}) => new Promise((done, bad) => { const r = http.request({ host: '127.0.0.1', port, method, path: url, headers: { Host: host, 'Content-Type': 'application/json', ...headers } }, (x) => { let s = ''; x.on('data', (d) => { s += d; }).on('end', () => done({ status: x.statusCode, text: s, cookie: String(x.headers['set-cookie'] ?? '') })); }); r.on('error', bad); r.end(body && JSON.stringify(body)); });
  await home('POST', '/notebooks', { title: 'Mine' }); await home('POST', '/account/signup', up('Ana', { keep: true }));
  assert.equal((await ask('GET', '/')).status, 403); // not set up yet
  const file = path.join(dataDir, 'private-link.json');
  fs.writeFileSync(file, JSON.stringify({ host: 'evil.example' })); assert.equal((await ask('GET', '/', { Host: 'evil.example' })).status, 403);
  fs.writeFileSync(file, JSON.stringify({ host })); fs.utimesSync(file, 1, 1);
  assert.equal((await ask('GET', '/')).status, 200);
  for (const h of ['other.tail1234.ts.net', `${host}.evil.example`, `${host}:4870`, 'evil.example']) assert.equal((await ask('GET', '/', { Host: h })).status, 403, h);
  assert.equal((await ask('GET', '/', { 'Tailscale-Funnel-Request': '?1' })).status, 403);
  for (const u of ['/api/notebooks', '/api/home', '/api/status', '/API/notebooks']) assert.equal((await ask('GET', u)).status, 401, u);
  const me = JSON.parse((await ask('GET', '/api/account')).text); assert.deepEqual([me.user, me.work, me.link], [null, false, true]);
  const Origin = `https://${host}`, body = up('Ana');
  assert.equal((await ask('POST', '/api/account/signup', { Origin, body: up('Eve', { keep: true }) })).status, 403);
  for (const o of [`http://${host}`, 'https://evil.example']) assert.equal((await ask('POST', '/api/account/signin', { Origin: o, body })).status, 403);
  const r = await ask('POST', '/api/account/signin', { Origin, body }); assert.equal(r.status, 200); assert.match(r.cookie, /Secure/);
  assert.equal(JSON.parse((await ask('GET', '/api/notebooks', { Cookie: r.cookie.split(';')[0] })).text)[0].title, 'Mine');
  fs.rmSync(file); assert.equal((await ask('GET', '/', { Cookie: r.cookie.split(';')[0] })).status, 403);
});

async function withGoogle(t) {
  const people = new Map(), seen = [];
  const fake = http.createServer((q, r) => { let b = ''; q.on('data', (c) => { b += c; }).on('end', () => { const f = Object.fromEntries(new URLSearchParams(b)), p = people.get(f.code); seen.push(f); r.setHeader('Content-Type', 'application/json'); if (!p || p.challenge !== crypto.createHash('sha256').update(f.code_verifier).digest('base64url')) { r.statusCode = 400; return r.end('{"error":"invalid_grant"}'); } r.end(JSON.stringify({ id_token: `x.${Buffer.from(JSON.stringify(p.claims)).toString('base64url')}.x` })); }); });
  await new Promise((r) => fake.listen(0, '127.0.0.1', r));
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cairn-')), at = { auth: 'https://google.test/auth', token: `http://127.0.0.1:${fake.address().port}/token` };
  const site = createSite({ ai: { ready: false, models: {} }, dataDir, googleAt: at }), server = site.listen(0, '127.0.0.1'); await new Promise((r) => server.once('listening', r));
  t.after(async () => { for (const s of [server, fake]) { s.closeAllConnections(); await new Promise((r) => s.close(r)); } site.shut(); fs.rmSync(dataDir, { recursive: true, force: true }); });
  const port = server.address().port, ID = 'abc-1.apps.googleusercontent.com';
  // Node's fetch cannot set Host, so this uses http directly, as a browser at localhost would.
  const browser = (host = `localhost:${port}`) => { const jar = {}; const go = (method, url, body, headers = {}) => new Promise((ok, no) => { const q = http.request({ port, host: '127.0.0.1', method, path: url, headers: { Host: host, 'Content-Type': 'application/json', cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; '), ...headers } }, (r) => { let s = ''; for (const c of r.headers['set-cookie'] ?? []) { const [k, v] = c.split(';')[0].split('='); if (v) jar[k] = v; else delete jar[k]; } r.on('data', (c) => { s += c; }).on('end', () => { let json = null; try { json = JSON.parse(s); } catch { /* a page */ } ok({ status: r.statusCode, text: s, json, cookies: r.headers['set-cookie'] ?? [] }); }); }).on('error', no); if (body) q.write(JSON.stringify(body)); q.end(); }); go.jar = jar; return go; };
  const pass = async (b, sub, name, body = {}, bend = {}) => { const s = await b('POST', '/api/account/google', { agree: true, ...body }); const u = new URL(s.json.url).searchParams, code = crypto.randomUUID(); people.set(code, { challenge: u.get('code_challenge'), claims: { iss: 'https://accounts.google.com', aud: ID, exp: Date.now() / 1000 + 3600, nonce: u.get('nonce'), sub, given_name: name, ...bend } }); return { u, back: `/auth/google?${new URLSearchParams({ state: u.get('state'), code })}` }; };
  return { browser, pass, ID, dataDir, seen, port };
}
test('continue with Google makes an account, signs in again, and connects to an existing one', async (t) => {
  const { browser, pass, ID, dataDir } = await withGoogle(t), a = browser();
  assert.equal((await a('GET', '/api/account')).json.google, false); assert.equal((await a('POST', '/api/account/google', {})).status, 409);
  assert.equal((await a('POST', '/api/account/google/setup', { id: 'nope', secret: 'x' })).status, 400);
  assert.equal((await a('POST', '/api/account/google/setup', { id: ID, secret: 'GOCSPX-secretsecret' })).status, 200); assert.equal((await a('POST', '/api/account/google/setup', { id: ID, secret: 'GOCSPX-secretsecret' })).status, 409);
  await a('POST', '/api/notebooks', { title: 'Old work' });
  const one = await pass(a, 'g-1', 'Ana', { keep: true, avatar: 'owl' }); assert.equal(one.u.get('scope'), 'openid profile'); assert.match(one.u.get('redirect_uri'), /^http:\/\/localhost:\d+\/auth\/google$/);
  const done = await a('GET', one.back, null, { 'sec-fetch-site': 'cross-site' }); assert.equal(done.status, 200); assert.match(done.text, /http-equiv="refresh"/);
  assert.deepEqual((await a('GET', '/api/account')).json.user, { name: 'Ana', avatar: 'owl', google: true }); assert.equal((await a('GET', '/api/notebooks')).json[0].title, 'Old work');
  assert.equal((await a('GET', one.back)).status, 400); // a code works once
  const b = browser(); await b('GET', (await pass(b, 'g-1', 'Ana')).back); assert.equal((await b('GET', '/api/notebooks')).json[0].title, 'Old work');
  const c = browser(); await c('GET', (await pass(c, 'g-2', 'Ana')).back); assert.equal((await c('GET', '/api/account')).json.user.name, 'Ana 2'); assert.deepEqual((await c('GET', '/api/notebooks')).json, []);
  const d = browser(); await d('POST', '/api/account/signup', up('Dee')); await d('GET', (await pass(d, 'g-3', 'Other')).back); assert.deepEqual((await d('GET', '/api/account')).json.user, { name: 'Dee', avatar: 'fox', google: true });
  assert.equal((await d('GET', (await pass(d, 'g-1', 'Ana')).back)).status, 400); assert.equal((await d('GET', '/api/account')).json.user.name, 'Dee');
  assert.equal((await a('POST', '/api/account/signin', { name: 'Ana', password: '' })).status, 401);
  assert.ok(!JSON.stringify((await a('GET', '/api/account')).json).includes('GOCSPX')); assert.ok(fs.existsSync(path.join(dataDir, 'google.json')));
});
test('a Google sign-in is refused when anything about it does not match', async (t) => {
  const { browser, pass, ID, dataDir, port } = await withGoogle(t), a = browser(), z = browser();
  await a('POST', '/api/account/google/setup', { id: ID, secret: 'GOCSPX-secretsecret' });
  for (const bend of [{ aud: 'other' }, { iss: 'https://evil.test' }, { nonce: 'x' }, { exp: 1 }, { sub: '' }]) assert.equal((await a('GET', (await pass(a, 'g-9', 'Eve', {}, bend)).back)).status, 400, JSON.stringify(bend));
  assert.equal((await z('GET', (await pass(a, 'g-9', 'Eve')).back)).status, 400); // finished in another browser
  assert.equal((await a('GET', '/auth/google?state=x&code=y')).status, 400); assert.equal((await a('POST', '/api/account/google', {}, { origin: 'https://evil.test' })).status, 403);
  assert.equal((await browser(`127.0.0.1:${port}`)('POST', '/api/account/google', {})).status, 400);
  assert.equal((await a('GET', '/api/account')).json.user, null);
  // Over the private link Google only opens accounts that already exist, and setup stays on the main computer.
  fs.writeFileSync(path.join(dataDir, 'private-link.json'), JSON.stringify({ host: 'pc.tail1.ts.net' })); const far = browser('pc.tail1.ts.net');
  assert.equal((await far('GET', '/api/account/google')).status, 403);
  const p = await pass(far, 'g-5', 'Fay'); assert.equal(p.u.get('redirect_uri'), 'https://pc.tail1.ts.net/auth/google'); assert.equal((await far('GET', p.back)).status, 400);
  await a('GET', (await pass(a, 'g-5', 'Fay')).back); const r = await far('GET', (await pass(far, 'g-5', 'Fay')).back); assert.equal(r.status, 200); assert.ok(r.cookies.some((c) => /SameSite=Strict/i.test(c) && /Secure/i.test(c)));
});
test('the privacy policy and terms open without signing in, here and over the private link', async (t) => {
  const { dataDir, port } = await setup(t), host = 'pc.tail1234.ts.net'; fs.writeFileSync(path.join(dataDir, 'private-link.json'), JSON.stringify({ host }));
  const ask = (url, Host) => new Promise((done, bad) => http.get({ host: '127.0.0.1', port, path: url, headers: { Host } }, (x) => { let s = ''; x.on('data', (d) => { s += d; }).on('end', () => done({ status: x.statusCode, type: x.headers['content-type'], text: s })); }).on('error', bad));
  for (const Host of [host, `localhost:${port}`]) for (const [url, title, other] of [['/privacy', 'Privacy policy', '/terms'], ['/terms', 'Terms of service', '/privacy'], ['/cookies', 'Cookie policy', '/privacy'], ['/refunds', 'Refund policy', '/terms'], ['/licenses', 'Licenses', '/privacy']]) {
    const r = await ask(url, Host); assert.equal(r.status, 200); assert.match(r.type, /html/); assert.ok(r.text.includes(`<h1>${title}</h1>`) && r.text.includes(`href="${other}"`));
    for (const [, file] of r.text.matchAll(/(?:src|href)="(\/(?:vendor\/)?[\w./-]+\.(?:css|js|svg))"/g)) assert.equal((await ask(file, Host)).status, 200, file);
  }
});
test('an account needs an age check, and deleting it removes everything and nobody else’s work', async (t) => {
  const { person, dataDir } = await setup(t), a = person(), b = person();
  await a('POST', '/notebooks', { title: 'Old work' });
  assert.equal((await a('POST', '/account/signup', up('Ana', { agree: undefined }))).status, 400);
  await a('POST', '/account/signup', up('Ana', { keep: true })); await b('POST', '/account/signup', up('Ben')); await b('POST', '/notebooks', { title: 'Ben’s' });
  assert.equal((await person()('DELETE', '/account', { name: 'Ana', password: 'long enough 1' })).status, 401);
  assert.equal((await a('DELETE', '/account', { name: 'Ben', password: 'long enough 1' })).status, 400); assert.equal((await a('DELETE', '/account', { name: 'Ana', password: 'wrong' })).status, 401);
  assert.equal((await a('GET', '/notebooks')).json[0].title, 'Old work');
  assert.equal((await a('DELETE', '/account', { name: 'Ana', password: 'long enough 1' })).status, 200);
  assert.ok(!fs.existsSync(path.join(dataDir, 'fieldnote.db'))); assert.ok(fs.existsSync(path.join(dataDir, 'accounts.db')));
  assert.equal((await person()('POST', '/account/signin', up('Ana'))).status, 401); assert.deepEqual((await a('GET', '/notebooks')).json, []);
  assert.equal((await b('GET', '/notebooks')).json[0].title, 'Ben’s');
  const homes = () => fs.readdirSync(path.join(dataDir, 'users')).length, had = homes();
  assert.equal((await b('DELETE', '/account', { name: 'ben', password: 'long enough 1' })).status, 200); assert.equal(homes(), had - 1);
});
test('Google makes no new account without the age check, and such an account can be deleted without a password', async (t) => {
  const { browser, pass, ID, dataDir } = await withGoogle(t), a = browser(); await a('POST', '/api/account/google/setup', { id: ID, secret: 'GOCSPX-secretsecret' });
  assert.equal((await a('GET', (await pass(a, 'g-7', 'Kid', { agree: false })).back)).status, 400); assert.equal((await a('GET', '/api/account')).json.user, null);
  await a('GET', (await pass(a, 'g-7', 'Kim')).back);
  const d = new DatabaseSync(path.join(dataDir, 'accounts.db')); d.exec('UPDATE users SET own_password = NULL'); d.close(); assert.equal((await a('DELETE', '/api/account', { name: 'nope' }, { 'transfer-encoding': 'chunked' })).status, 400);
  assert.equal((await a('DELETE', '/api/account', { name: 'Kim' }, { 'transfer-encoding': 'chunked' })).status, 200); assert.equal((await a('GET', '/api/account')).json.user, null);
});
