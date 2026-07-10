import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// Reuse a single connection across hot reloads in dev
const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

const dbPath = path.join(dataDir, 'app.db');

/**
 * An SQLite database for the app.
 * @type {import('better-sqlite3').Database}
 */
const db = global._insightDb || new Database(dbPath);
if (process.env.NODE_ENV !== 'production') global._insightDb = db;

db.exec(`
  CREATE TABLE IF NOT EXISTS uploads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    original_name TEXT NOT NULL,
    stored_name TEXT NOT NULL,
    mime_type TEXT,
    file_category TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    word_count INTEGER,
    char_count INTEGER,
    line_count INTEGER,
    width INTEGER,
    height INTEGER,
    format TEXT,
    extra_json TEXT,
    created_at TEXT NOT NULL
  )
`);

export default db;