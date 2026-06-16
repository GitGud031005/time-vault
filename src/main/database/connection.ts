import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { app } from 'electron'
import { join } from 'path'
import * as schema from './schema'

let db: ReturnType<typeof drizzle<typeof schema>>

export function getDatabase() {
  if (!db) {
    const dbPath = join(app.getPath('userData'), 'time-vault.db')
    const sqlite = new Database(dbPath)

    // Optimize performance and enforce constraints
    sqlite.pragma('journal_mode = WAL')
    sqlite.pragma('foreign_keys = ON')

    db = drizzle(sqlite, { schema })

    initializeTables(sqlite)
  }
  return db
}

function initializeTables(sqlite: Database.Database) {
  // Direct creation queries to guarantee schema existence without complex migrations on initial load
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      category TEXT DEFAULT 'general',
      difficulty TEXT DEFAULT 'medium',
      points_reward INTEGER NOT NULL DEFAULT 10,
      is_permanent INTEGER DEFAULT 0,
      recurrence TEXT,
      status TEXT DEFAULT 'pending',
      created_at TEXT DEFAULT (datetime('now')),
      completed_at TEXT,
      due_date TEXT,
      evidence_type TEXT,
      evidence_path TEXT,
      evidence_notes TEXT,
      definition_of_done TEXT
    );

    -- Ensure schema updates for existing tables
    -- SQLite ALTER TABLE does not throw error if we catch it, safely adding columns
    -- These are wrapped by javascript catch in the actual code if needed, but sqlite exec can be split
  `)

  try {
    sqlite.exec(`ALTER TABLE tasks ADD COLUMN evidence_type TEXT;`)
  } catch (e) {}
  try {
    sqlite.exec(`ALTER TABLE tasks ADD COLUMN evidence_path TEXT;`)
  } catch (e) {}
  try {
    sqlite.exec(`ALTER TABLE tasks ADD COLUMN evidence_notes TEXT;`)
  } catch (e) {}
  try {
    sqlite.exec(`ALTER TABLE tasks ADD COLUMN definition_of_done TEXT;`)
  } catch (e) {}
  try {
    sqlite.exec(`ALTER TABLE installed_apps_cache ADD COLUMN icon TEXT;`)
  } catch (e) {}

  sqlite.exec(`

    CREATE TABLE IF NOT EXISTS time_points_ledger (
      id TEXT PRIMARY KEY,
      amount INTEGER NOT NULL,
      reason TEXT NOT NULL,
      reference_id TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS monitored_apps (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      process_name TEXT NOT NULL UNIQUE,
      category TEXT DEFAULT 'entertainment',
      icon_path TEXT,
      points_per_minute INTEGER DEFAULT 1,
      daily_threshold INTEGER DEFAULT 60,
      is_blocked INTEGER DEFAULT 0,
      is_tracked INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS usage_logs (
      id TEXT PRIMARY KEY,
      app_id TEXT NOT NULL,
      started_at TEXT NOT NULL DEFAULT (datetime('now')),
      ended_at TEXT,
      duration_seconds INTEGER DEFAULT 0,
      points_spent INTEGER DEFAULT 0,
      FOREIGN KEY (app_id) REFERENCES monitored_apps(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS loans (
      id TEXT PRIMARY KEY,
      principal INTEGER NOT NULL,
      interest INTEGER NOT NULL DEFAULT 0,
      status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT (datetime('now')),
      last_interest_applied_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS installed_apps_cache (
      path TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      process_name TEXT NOT NULL,
      icon TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `)
}
