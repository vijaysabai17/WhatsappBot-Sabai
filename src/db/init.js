import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.resolve(__dirname, '../../data/bot.db');

let db = null;

export async function initDb() {
  if (db) return db;

  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  initTables();
  saveDb();
  return db;
}

function initTables() {
  db.run(`
    CREATE TABLE IF NOT EXISTS expenses (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      wa_message_id   TEXT NOT NULL UNIQUE,
      sender_jid      TEXT NOT NULL,
      sender_name     TEXT NOT NULL,
      amount          REAL NOT NULL,
      currency        TEXT NOT NULL DEFAULT 'USD',
      description     TEXT,
      original_message TEXT NOT NULL,
      expense_date    TEXT NOT NULL,
      created_at      TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  db.run(`
    CREATE INDEX IF NOT EXISTS idx_expenses_date
      ON expenses(expense_date)
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS run_logs (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      run_at          TEXT NOT NULL DEFAULT (datetime('now')),
      trigger_type    TEXT NOT NULL DEFAULT 'scheduled',
      income_count    INTEGER DEFAULT 0,
      expense_count   INTEGER DEFAULT 0,
      message_sent    INTEGER DEFAULT 0,
      error_message   TEXT
    )
  `);
}

export function getDb() {
  if (!db) throw new Error('Database not initialized. Call initDb() first.');
  return db;
}

export function saveDb() {
  if (!db) return;
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

export function closeDb() {
  if (db) {
    saveDb();
    db.close();
    db = null;
  }
}
