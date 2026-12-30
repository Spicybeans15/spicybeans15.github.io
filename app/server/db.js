import { DatabaseSync } from 'node:sqlite';

export function openDb(file) {
  const db = new DatabaseSync(file);
  // AUTOINCREMENT: ids are never reused, so a slow AI job cannot write into a newer notebook.
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS notebooks (
      id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, goal TEXT NOT NULL DEFAULT '', notes TEXT NOT NULL DEFAULT '',
      passage_top INTEGER NOT NULL DEFAULT 0,
      created INTEGER NOT NULL, opened INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS sources (
      id INTEGER PRIMARY KEY AUTOINCREMENT, notebook_id INTEGER NOT NULL REFERENCES notebooks ON DELETE CASCADE,
      kind TEXT NOT NULL, name TEXT NOT NULL, url TEXT, media TEXT, mime TEXT, text TEXT NOT NULL DEFAULT '',
      parts TEXT, approved INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS passages (
      notebook_id INTEGER NOT NULL REFERENCES notebooks ON DELETE CASCADE,
      source_id INTEGER NOT NULL REFERENCES sources ON DELETE CASCADE,
      n INTEGER NOT NULL, text TEXT NOT NULL, PRIMARY KEY (notebook_id, n));
    CREATE TABLE IF NOT EXISTS sections (
      id INTEGER PRIMARY KEY AUTOINCREMENT, notebook_id INTEGER NOT NULL REFERENCES notebooks ON DELETE CASCADE,
      position INTEGER NOT NULL, title TEXT NOT NULL, objective TEXT NOT NULL,
      body TEXT, checks TEXT, done INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS quizzes (
      id INTEGER PRIMARY KEY AUTOINCREMENT, notebook_id INTEGER NOT NULL REFERENCES notebooks ON DELETE CASCADE,
      topic TEXT NOT NULL, questions TEXT NOT NULL, best INTEGER, created INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS cards (
      id INTEGER PRIMARY KEY AUTOINCREMENT, notebook_id INTEGER NOT NULL REFERENCES notebooks ON DELETE CASCADE,
      front TEXT NOT NULL, back TEXT NOT NULL, passage INTEGER, ease REAL NOT NULL DEFAULT 2.5,
      interval REAL NOT NULL DEFAULT 0, reps INTEGER NOT NULL DEFAULT 0, due INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT, notebook_id INTEGER NOT NULL REFERENCES notebooks ON DELETE CASCADE,
      role TEXT NOT NULL, content TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS episodes (
      id INTEGER PRIMARY KEY AUTOINCREMENT, notebook_id INTEGER NOT NULL REFERENCES notebooks ON DELETE CASCADE,
      title TEXT NOT NULL, lines TEXT NOT NULL, starts TEXT, seconds INTEGER, audio TEXT, created INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS study_days (day TEXT PRIMARY KEY, seconds REAL NOT NULL DEFAULT 0, met INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS guides (
      id INTEGER PRIMARY KEY AUTOINCREMENT, notebook_id INTEGER NOT NULL REFERENCES notebooks ON DELETE CASCADE,
      video TEXT NOT NULL, lines TEXT NOT NULL, filled TEXT NOT NULL DEFAULT '[]', UNIQUE (notebook_id, video));
    CREATE TABLE IF NOT EXISTS book_days (day TEXT NOT NULL, notebook_id INTEGER NOT NULL REFERENCES notebooks ON DELETE CASCADE, seconds REAL NOT NULL, PRIMARY KEY (day, notebook_id));
    CREATE TABLE IF NOT EXISTS highlights (
      id INTEGER PRIMARY KEY AUTOINCREMENT, notebook_id INTEGER NOT NULL REFERENCES notebooks ON DELETE CASCADE,
      section_id INTEGER REFERENCES sections ON DELETE CASCADE, start INTEGER NOT NULL, quote TEXT NOT NULL, created INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS misses (
      id INTEGER PRIMARY KEY AUTOINCREMENT, notebook_id INTEGER NOT NULL REFERENCES notebooks ON DELETE CASCADE,
      question TEXT NOT NULL, item TEXT NOT NULL, times INTEGER NOT NULL DEFAULT 1, at INTEGER NOT NULL, UNIQUE (notebook_id, question));
    CREATE TABLE IF NOT EXISTS attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT, notebook_id INTEGER NOT NULL REFERENCES notebooks ON DELETE CASCADE,
      score INTEGER NOT NULL, total INTEGER NOT NULL, at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, about TEXT NOT NULL DEFAULT '', due TEXT NOT NULL DEFAULT '', done INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS folders (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS boards (
      id INTEGER PRIMARY KEY AUTOINCREMENT, folder_id INTEGER REFERENCES folders ON DELETE SET NULL, title TEXT NOT NULL, source TEXT NOT NULL DEFAULT '',
      draws TEXT NOT NULL DEFAULT '[]', ink TEXT NOT NULL DEFAULT '[]', created INTEGER NOT NULL, changed INTEGER NOT NULL);
  `);
  // Columns added after the first release, for databases that already exist.
  const add = (table, column, type) => {
    if (db.prepare(`PRAGMA table_info(${table})`).all().some((c) => c.name === column)) return false;
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
    return true;
  };
  add('notebooks', 'folder_id', 'INTEGER REFERENCES folders ON DELETE SET NULL');
  add('messages', 'board', 'TEXT');
  add('notebooks', 'course', 'TEXT');
  add('notebooks', 'pace', 'INTEGER NOT NULL DEFAULT 0');
  add('notebooks', 'tags', "TEXT NOT NULL DEFAULT '[]'");
  add('notebooks', 'test_date', 'TEXT');
  add('sections', 'chapter', 'TEXT');
  add('sections', 'done_at', 'INTEGER');
  if (add('sections', 'started_at', 'INTEGER')) db.exec('UPDATE sections SET started_at = (SELECT opened FROM notebooks b WHERE b.id = notebook_id) WHERE body IS NOT NULL AND done = 0');
  add('cards', 'section_id', 'INTEGER REFERENCES sections ON DELETE SET NULL');
  add('quizzes', 'minutes', 'INTEGER');
  add('quizzes', 'kind', 'TEXT');
  let closed = false; // a job that ends after its account was deleted finds nothing, instead of failing
  const none = { get: () => undefined, all: () => [], run: () => ({ changes: 0, lastInsertRowid: 0 }) }, q = (sql) => (closed ? none : db.prepare(sql));
  return {
    raw: db,
    get: (sql, ...a) => q(sql).get(...a),
    all: (sql, ...a) => q(sql).all(...a),
    run: (sql, ...a) => q(sql).run(...a),
    tx(fn) {
      if (closed) return fn();
      db.exec('BEGIN');
      try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; }
    },
    close: () => { if (!closed) { closed = true; db.close(); } },
  };
}
