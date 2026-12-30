// Accounts. Each one has its own folder and database, so nobody can reach another person's notebooks through a missed check.
// Passwords are stored as salted scrypt hashes, sessions as hashes of a random token.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import { DatabaseSync } from 'node:sqlite';
import express from 'express';
import { openDb } from './db.js';
import { createApp, guard } from './app.js';
import { linkReader } from './link.js';
import { UserError } from './lib.js';
import { BACK, createGoogle, googleKeys } from './google.js';

export const AVATARS = ['goat', 'fox', 'owl', 'bear', 'frog', 'cat', 'penguin', 'rabbit', 'panda', 'koala', 'octopus', 'dragon'];
const scrypt = promisify(crypto.scrypt), MONTH = 30 * 864e5;
const hashOf = (pw, salt) => scrypt(pw.normalize('NFKC'), salt, 64, { N: 32768, r: 8, p: 1, maxmem: 128 * 1024 * 1024 });
const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');
const fail = (m, status = 400) => { throw new UserError(m, status); };

export function createSite({ ai, dataDir, port = 4870, now = Date.now, autoCards = false, googleAt }) {
  fs.mkdirSync(dataDir, { recursive: true });
  const linkOf = linkReader(dataDir), sameSite = guard(linkOf), keys = googleKeys(dataDir), google = createGoogle({ now, at: googleAt });
  const db = new DatabaseSync(path.join(dataDir, 'accounts.db'));
  db.exec(`PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, key TEXT NOT NULL UNIQUE, salt BLOB NOT NULL, hash BLOB NOT NULL, avatar TEXT NOT NULL, home TEXT NOT NULL UNIQUE, created INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);`);
  if (!db.prepare('PRAGMA table_info(users)').all().some((c) => c.name === 'google')) db.exec('ALTER TABLE users ADD COLUMN google TEXT');
  // When the person said they are old enough and agreed to the terms, and whether they ever chose a password.
  for (const c of ['agreed', 'own_password']) if (!db.prepare('PRAGMA table_info(users)').all().some((x) => x.name === c)) db.exec(`ALTER TABLE users ADD COLUMN ${c} INTEGER`);
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS users_google ON users (google)');
  const one = (sql, ...a) => db.prepare(sql).get(...a), run = (sql, ...a) => db.prepare(sql).run(...a);
  run('DELETE FROM sessions WHERE expires < ?', now());

  // '.' is where notebooks lived before there were accounts. Whoever claims it keeps it; guests then get a new, empty folder.
  const guestHome = () => one("SELECT value FROM meta WHERE key = 'guest'")?.value ?? '.';
  const open = new Map();
  const homeFor = (home) => {
    if (!open.has(home)) {
      const dir = path.join(dataDir, home); fs.mkdirSync(dir, { recursive: true });
      const store = openDb(path.join(dir, 'fieldnote.db'));
      open.set(home, { store, app: createApp({ db: store, ai, dataDir: dir, now, autoCards, sameSite }) });
    }
    return open.get(home);
  };

  const COOKIE = `cairn_${port}`;
  const tokenOf = (q) => (q.headers.cookie ?? '').split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  const userOf = (q) => { const t = tokenOf(q); return t ? one('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expires > ?', sha(t), now()) : undefined; };
  const cookie = (r, value, age) => r.cookie(COOKIE, value, { httpOnly: true, sameSite: 'strict', secure: r.req.viaLink, path: '/', maxAge: age });
  const begin = (r, id) => { const t = crypto.randomBytes(32).toString('base64url'); run('INSERT INTO sessions (token, user_id, expires) VALUES (?, ?, ?)', sha(t), id, now() + MONTH); cookie(r, t, MONTH); };
  const hasWork = () => Boolean(homeFor(guestHome()).store.get('SELECT 1 FROM notebooks'));
  const out = (u, link = false) => ({ user: u ? { name: u.name, avatar: u.avatar, google: Boolean(u.google) } : null, google: Boolean(keys.get()), avatars: AVATARS, work: u || link ? false : hasWork(), link });

  const site = express();
  site.disable('x-powered-by');
  const api = express.Router();
  site.use('/api/account', sameSite, express.json({ limit: '10kb' }), api);
  api.get('/', (q, r) => r.json(out(userOf(q), q.viaLink)));
  const nameOf = (v) => { const s = String(v ?? '').trim(); if (!/^[\p{L}\p{N}][\p{L}\p{N} _.-]{1,23}$/u.test(s)) fail('Use 2 to 24 letters or numbers for your username.'); return s; };
  const keyOf = (s) => s.normalize('NFKC').toLowerCase();
  const avatarOf = (v) => (AVATARS.includes(v) ? v : fail('Pick one of the pictures.'));

  function create({ name, salt, hash, avatar, keep, sub = null, own = 1 }) {
    db.exec('BEGIN');
    try {
      if (one('SELECT 1 FROM users WHERE key = ?', keyOf(name))) fail('That username is taken. Pick another one, or sign in.', 409);
      const fresh = () => `users/${crypto.randomUUID()}`, home = keep ? guestHome() : fresh();
      if (keep) run("INSERT INTO meta (key, value) VALUES ('guest', ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value", fresh());
      const id = Number(run('INSERT INTO users (name, key, salt, hash, avatar, home, created, google, agreed, own_password) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', name, keyOf(name), salt, hash, avatar, home, now(), sub, now(), own).lastInsertRowid);
      db.exec('COMMIT'); return id;
    } catch (e) { db.exec('ROLLBACK'); throw e; }
  }

  // --- Continue with Google ---
  const TICKET = `cairn_google_${port}`, addressOf = (q) => `${q.viaLink ? 'https' : 'http'}://${q.headers.host.toLowerCase()}${BACK}`;
  api.get('/google', (q, r) => { if (q.viaLink) fail('Set this up in Cairn on the main computer.', 403); r.json({ ready: Boolean(keys.get()), addresses: [`http://localhost:${port}${BACK}`, ...(linkOf() ? [`https://${linkOf()}${BACK}`] : [])] }); });
  api.post('/google/setup', (q, r) => {
    if (q.viaLink) fail('Set this up in Cairn on the main computer.', 403);
    if (keys.get()) fail('Google sign-in is already set up. To change it, delete google.json in Cairn’s data folder first.', 409);
    if (!keys.save({ client_id: q.body.id, client_secret: q.body.secret })) fail('That does not look right. The client ID ends in .apps.googleusercontent.com, and the secret is the shorter code next to it.');
    r.json({ ready: true });
  });
  api.post('/google', (q, r) => {
    const k = keys.get() ?? fail('Google sign-in is not set up yet.', 409);
    if (/^127\./.test(q.headers.host)) fail(`Open Cairn at http://localhost:${port} to use Google.`);
    const { url, ticket } = google.start(k, addressOf(q), { user: userOf(q)?.id ?? null, keep: q.body.keep === true, agree: q.body.agree === true, avatar: AVATARS.includes(q.body.avatar) ? q.body.avatar : AVATARS[0] });
    r.cookie(TICKET, ticket, { httpOnly: true, sameSite: 'lax', secure: q.viaLink, path: BACK, maxAge: 6e5 }).json({ url });
  });
  // The browser comes back from another site, so it gets a small page that opens Cairn itself: only then is the strict session cookie sent.
  const page = (r, problem) => r.status(problem ? 400 : 200).set('Cache-Control', 'no-store').type('html').send(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Cairn</title>${problem ? '' : '<meta http-equiv="refresh" content="0;url=/">'}<style>body{font:18px/1.5 system-ui;display:grid;place-content:center;min-height:90vh;padding:1.5rem;color-scheme:light dark;text-align:center}</style><p>${problem ?? 'Signed in. Opening Cairn…'}</p><p><a href="/">${problem ? 'Back to Cairn' : 'Open Cairn'}</a></p></html>`);
  site.get(BACK, sameSite, async (q, r) => {
    const k = keys.get(), ticket = (q.headers.cookie ?? '').split(/;\s*/).find((c) => c.startsWith(`${TICKET}=`))?.slice(TICKET.length + 1);
    r.clearCookie(TICKET, { path: BACK });
    if (!k) return page(r, 'Google sign-in is not set up yet.');
    const got = await google.finish(k, { state: q.query.state, code: q.query.code, ticket }); if (got.problem) return page(r, got.problem);
    let u = one('SELECT * FROM users WHERE google = ?', got.sub); const mine = got.note.user;
    if (mine) {
      if (u && u.id !== mine) return page(r, 'That Google account already opens a different Cairn account.');
      run('UPDATE users SET google = ? WHERE id = ?', got.sub, mine); u = one('SELECT * FROM users WHERE id = ?', mine); if (!u) return page(r, 'That account no longer exists.');
    } else if (!u) {
      if (q.viaLink) return page(r, 'No Cairn account uses that Google account yet. Continue with Google once on the main computer, then it works here too.');
      if (!got.note.agree) return page(r, 'No Cairn account uses that Google account yet. In Cairn, choose “Create an account”, tick the box about your age and the terms, then continue with Google.');
      const base = got.name.replace(/[^\p{L}\p{N} _.-]/gu, '').replace(/^[^\p{L}\p{N}]+/u, '').trim().slice(0, 20), word = base.length > 1 ? base : 'Student'; let name = word;
      for (let i = 2; one('SELECT 1 FROM users WHERE key = ?', keyOf(name)); i++) name = `${word} ${i}`;
      // No password: only Google opens this account.
      u = one('SELECT * FROM users WHERE id = ?', create({ name, salt: crypto.randomBytes(16), hash: crypto.randomBytes(64), avatar: got.note.avatar, keep: got.note.keep, sub: got.sub, own: 0 }));
    }
    begin(r, u.id); page(r);
  });

  api.post('/signup', async (q, r) => {
    if (q.viaLink) fail('Make the account in Cairn on the main computer first, then sign in here.', 403);
    const name = nameOf(q.body.name), pw = String(q.body.password ?? ''), avatar = avatarOf(q.body.avatar);
    if (q.body.agree !== true) fail('Tick the box about your age and the terms first.');
    if (pw.length < 8) fail('Use at least 8 characters for your password.');
    if (pw.length > 200) fail('That password is too long.');
    if (one('SELECT 1 FROM users WHERE key = ?', keyOf(name))) fail('That username is taken. Pick another one, or sign in.', 409);
    const salt = crypto.randomBytes(16), hash = await hashOf(pw, salt);
    const id = create({ name, salt, hash, avatar, keep: q.body.keep === true });
    begin(r, id);
    r.status(201).json(out(one('SELECT * FROM users WHERE id = ?', id)));
  });

  // Five wrong passwords for a name, then a minute's wait.
  const misses = new Map();
  const wait = (key) => { const m = misses.get(key); if (m && m.n >= 5 && now() < m.until) fail('Too many tries. Wait a minute, then try again.', 429); };
  const missed = (key) => { if (misses.size > 5000) misses.clear(); const old = misses.get(key); misses.set(key, { n: old && now() < old.until ? old.n + 1 : 1, until: now() + 60000 }); };
  api.post('/signin', async (q, r) => {
    const key = keyOf(String(q.body.name ?? '').trim()).slice(0, 60), pw = String(q.body.password ?? '').slice(0, 200); wait(key);
    const u = one('SELECT * FROM users WHERE key = ?', key);
    // Unknown names take as long as wrong passwords, so the answer does not reveal who has an account.
    const got = await hashOf(pw, u ? Buffer.from(u.salt) : Buffer.alloc(16));
    if (!u || !crypto.timingSafeEqual(got, Buffer.from(u.hash))) {
      missed(key); fail('That username and password don’t match.', 401);
    }
    misses.delete(key); begin(r, u.id);
    r.json(out(u, q.viaLink));
  });
  api.post('/signout', (q, r) => { const t = tokenOf(q); if (t) run('DELETE FROM sessions WHERE token = ?', sha(t)); cookie(r, '', 0); r.json(out(null, q.viaLink)); });
  // Deletes the account, its sign-ins and everything in its folder. '.' also holds other people's files, so only its own are removed there.
  api.delete('/', async (q, r) => {
    const u = userOf(q) ?? fail('Sign in first.', 401), said = q.body ?? {};
    if (keyOf(String(said.name ?? '').trim()) !== u.key) fail(`Type ${u.name} to confirm.`);
    // Accounts from before this was recorded: one that is connected to Google may have no password to ask for.
    if (u.own_password ?? !u.google) { wait(u.key); if (!crypto.timingSafeEqual(await hashOf(String(said.password ?? '').slice(0, 200), Buffer.from(u.salt)), Buffer.from(u.hash))) { missed(u.key); fail('That password isn’t right.', 401); } }
    const dir = path.join(dataDir, u.home), bin = (f, more) => fs.rmSync(path.join(dir, f), { force: true, maxRetries: 5, retryDelay: 100, ...more });
    if (u.home !== '.' && !/^users\/[0-9a-f-]{36}$/.test(u.home)) throw new Error('Unexpected folder');
    run('DELETE FROM users WHERE id = ?', u.id); open.get(u.home)?.store.close(); open.delete(u.home);
    if (u.home === '.') { for (const f of ['fieldnote.db', 'fieldnote.db-wal', 'fieldnote.db-shm']) bin(f); bin('media', { recursive: true }); } else bin('.', { recursive: true });
    cookie(r, '', 0); r.json(out(null, q.viaLink));
  });
  api.patch('/', (q, r) => {
    const u = userOf(q) ?? fail('Sign in first.', 401);
    run('UPDATE users SET avatar = ? WHERE id = ?', avatarOf(q.body.avatar), u.id);
    r.json(out(userOf(q), q.viaLink));
  });
  api.use((e, q, r, next) => { if (r.headersSent) return next(e); if (!(e instanceof UserError)) console.error(e); r.status(e.status || 500).json({ error: e instanceof UserError ? e.message : 'Something went wrong. Try again.' }); });

  // Over the private link there is no guest: nothing is shown until someone signs in.
  site.use('/api', sameSite, (q, r, next) => (q.viaLink && !userOf(q) ? r.status(401).json({ error: 'Sign in to open your notebooks.' }) : next()));
  site.use((q, r, next) => homeFor(userOf(q)?.home ?? guestHome()).app(q, r, next));
  site.shut = () => { for (const { store } of open.values()) store.close(); db.close(); };
  return site;
}
