# Phase 2: Database Layer

This phase covers setting up SQLite using `better-sqlite3` and configuring `drizzle-orm` for typed database access in the Electron main process.

---

## 1. Drizzle Schema Setup

Create `src/main/database/schema.ts` to define the database tables.

```typescript
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

// Tasks Table
export const tasks = sqliteTable('tasks', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  title: text('title').notNull(),
  description: text('description').default(''),
  category: text('category').default('general'), // 'work', 'study', 'health', 'personal', 'general'
  difficulty: text('difficulty').default('medium'), // 'easy', 'medium', 'hard', 'epic'
  pointsReward: integer('points_reward').notNull().default(10),
  isPermanent: integer('is_permanent').default(0), // 1 = true, 0 = false
  recurrence: text('recurrence'), // 'daily', 'weekly', 'monthly', or null
  status: text('status').default('pending'), // 'pending', 'in_progress', 'completed'
  createdAt: text('created_at').default(sql`(datetime('now'))`),
  completedAt: text('completed_at'),
  dueDate: text('due_date')
})

// Time Points Ledger Table
export const timePointsLedger = sqliteTable('time_points_ledger', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  amount: integer('amount').notNull(), // Positive for earned, negative for spent
  reason: text('reason').notNull(), // 'task_completed', 'app_usage', 'bonus', 'manual_adjust'
  referenceId: text('reference_id'), // Associated task_id or app_id
  createdAt: text('created_at').default(sql`(datetime('now'))`)
})

// Monitored Apps Table
export const monitoredApps = sqliteTable('monitored_apps', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text('name').notNull(),
  processName: text('process_name').notNull().unique(), // e.g., 'chrome.exe', 'discord.exe'
  category: text('category').default('entertainment'), // 'entertainment', 'social', 'gaming', 'other'
  iconPath: text('icon_path'),
  pointsPerMinute: integer('points_per_minute').default(1),
  dailyThreshold: integer('daily_threshold').default(60), // in minutes
  isBlocked: integer('is_blocked').default(0), // 1 = true, 0 = false
  isTracked: integer('is_tracked').default(1), // 1 = true, 0 = false
  createdAt: text('created_at').default(sql`(datetime('now'))`)
})

// Usage Logs Table
export const usageLogs = sqliteTable('usage_logs', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  appId: text('app_id')
    .notNull()
    .references(() => monitoredApps.id, { onDelete: 'cascade' }),
  startedAt: text('started_at')
    .default(sql`(datetime('now'))`)
    .notNull(),
  endedAt: text('ended_at'),
  durationSeconds: integer('duration_seconds').default(0),
  pointsSpent: integer('points_spent').default(0)
})

// Settings Table
export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull()
})
```

---

## 2. Database Connection Setup

Create `src/main/database/connection.ts` to manage the SQLite connection lifecycle, enforce foreign keys, enable WAL mode, and perform table setup on startup.

```typescript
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
      due_date TEXT
    );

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
  `)
}
```

---

## 3. Seed Default Data

Create `src/main/database/seed.ts` to populate settings and initial data.

```typescript
import { getDatabase } from './connection'
import { settings, timePointsLedger } from './schema'
import { eq } from 'drizzle-orm'

export async function seedDefaults() {
  const db = getDatabase()

  const defaultSettings = [
    { key: 'points.starting_balance', value: '30' },
    { key: 'monitor.poll_interval_ms', value: '5000' },
    { key: 'monitor.enabled', value: 'true' },
    { key: 'blocker.warning_threshold_points', value: '5' },
    { key: 'ui.theme', value: 'dark' }
  ]

  for (const item of defaultSettings) {
    const exists = db.select().from(settings).where(eq(settings.key, item.key)).get()
    if (!exists) {
      db.insert(settings).values(item).run()
    }
  }

  // Award initial starting balance if ledger is empty
  const ledgerCount = db.select({ id: timePointsLedger.id }).from(timePointsLedger).limit(1).all()
  if (ledgerCount.length === 0) {
    db.insert(timePointsLedger)
      .values({
        amount: 30,
        reason: 'bonus',
        referenceId: 'initial_signup'
      })
      .run()
  }
}
```

---

## 4. Verification

Make sure to export schema and connection types correctly. You can test imports in `src/main/index.ts` by initializing the database inside `app.whenReady()`.
