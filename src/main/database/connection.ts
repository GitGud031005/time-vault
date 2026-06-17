import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { app } from 'electron'
import { join } from 'path'
import * as schema from './schema'
import { randomUUID } from 'crypto'
import { sql } from 'drizzle-orm'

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
    seedMockData(db)
  }
  return db
}

function seedMockData(database: typeof db) {
  try {
    const ledgerCount = database.select({ count: sql<number>`COUNT(*)` }).from(schema.timePointsLedger).get()
    const appCount = database.select({ count: sql<number>`COUNT(*)` }).from(schema.monitoredApps).get()
    
    if ((ledgerCount && ledgerCount.count > 2) || (appCount && appCount.count > 0)) {
      // Database already has real data, skip seeding
      return
    }

    console.log('Seeding mock data for Time Vault dashboard...')

    // Clear any leftover rows (except settings) to ensure clean seeding
    database.delete(schema.timePointsLedger).run()
    database.delete(schema.usageLogs).run()
    database.delete(schema.monitoredApps).run()
    database.delete(schema.tasks).run()
    database.delete(schema.loans).run()

    // 1. Insert Monitored Apps
    const apps = [
      { id: randomUUID(), name: 'Microsoft Edge', processName: 'msedge.exe', category: 'entertainment', pointsPerMinute: 2 },
      { id: randomUUID(), name: 'Epic Games Launcher', processName: 'epicgameslauncher.exe', category: 'gaming', pointsPerMinute: 4 },
      { id: randomUUID(), name: 'Wireshark', processName: 'wireshark.exe', category: 'other', pointsPerMinute: 3 },
      { id: randomUUID(), name: 'Splashtop', processName: 'swxdagent.exe', category: 'other', pointsPerMinute: 2 },
      { id: randomUUID(), name: 'Blasphemous', processName: 'blasphemous.exe', category: 'gaming', pointsPerMinute: 8 }
    ]

    for (const appItem of apps) {
      database.insert(schema.monitoredApps).values(appItem).run()
    }

    // Helper to get ISO date strings relative to today
    const getDateOffsetISO = (days: number, hours = 12, mins = 0) => {
      const d = new Date()
      d.setDate(d.getDate() - days)
      d.setHours(hours, mins, 0, 0)
      return d.toISOString()
    }

    // 2. Insert Tasks (Completed & Pending)
    const taskData = [
      { id: randomUUID(), title: 'Refactor Database Schema', category: 'work', difficulty: 'hard', pointsReward: 40, status: 'completed', createdAt: getDateOffsetISO(6, 9), completedAt: getDateOffsetISO(6, 17) },
      { id: randomUUID(), title: 'Study TypeScript Utility Types', category: 'study', difficulty: 'medium', pointsReward: 20, status: 'completed', createdAt: getDateOffsetISO(5, 10), completedAt: getDateOffsetISO(5, 12) },
      { id: randomUUID(), title: 'Morning HIIT Cardio', category: 'health', difficulty: 'easy', pointsReward: 10, status: 'completed', createdAt: getDateOffsetISO(4, 7), completedAt: getDateOffsetISO(4, 8) },
      { id: randomUUID(), title: 'Clean and Organize Workdesk', category: 'personal', difficulty: 'easy', pointsReward: 10, status: 'completed', createdAt: getDateOffsetISO(3, 18), completedAt: getDateOffsetISO(3, 19) },
      { id: randomUUID(), title: 'Implement Recharts Dashboards', category: 'work', difficulty: 'epic', pointsReward: 80, status: 'completed', createdAt: getDateOffsetISO(2, 9), completedAt: getDateOffsetISO(2, 18) },
      { id: randomUUID(), title: 'Read Clean Architecture Chap 1-3', category: 'study', difficulty: 'medium', pointsReward: 20, status: 'completed', createdAt: getDateOffsetISO(1, 14), completedAt: getDateOffsetISO(1, 16) },
      { id: randomUUID(), title: 'Meal Prep for Weekdays', category: 'health', difficulty: 'easy', pointsReward: 10, status: 'completed', createdAt: getDateOffsetISO(0, 11), completedAt: getDateOffsetISO(0, 12) },
      
      // Pending
      { id: randomUUID(), title: 'Write Integration Test Coverage', category: 'work', difficulty: 'medium', pointsReward: 20, status: 'pending', createdAt: getDateOffsetISO(1, 9), dueDate: getDateOffsetISO(-2, 17), definitionOfDone: 'All test files run green with >80% coverage.' },
      { id: randomUUID(), title: 'Practice Advanced CSS Layouts', category: 'study', difficulty: 'easy', pointsReward: 10, status: 'pending', createdAt: getDateOffsetISO(0, 10), dueDate: getDateOffsetISO(-1, 23, 59), definitionOfDone: 'Build a glassmorphic dashboard demo card.' },
      { id: randomUUID(), title: 'Yoga Stretch Session', category: 'health', difficulty: 'easy', pointsReward: 10, status: 'pending', createdAt: getDateOffsetISO(0, 15), dueDate: getDateOffsetISO(0, 23, 59), definitionOfDone: 'Follow 20-min routine on YouTube.' }
    ]

    for (const t of taskData) {
      database.insert(schema.tasks).values(t).run()
    }

    // 3. Insert Ledger Entries and Usage Logs spread over 7 days
    // Day -7: Initial
    database.insert(schema.timePointsLedger).values({ id: randomUUID(), amount: 100, reason: 'Initial balance transfer', createdAt: getDateOffsetISO(7, 0) }).run()
    
    // Day -6: Earn +40 (Task 1), Spend -20 (Microsoft Edge)
    database.insert(schema.timePointsLedger).values({ id: randomUUID(), amount: 40, reason: 'Declared Completed: Refactor Database Schema', referenceId: taskData[0].id, createdAt: getDateOffsetISO(6, 17) }).run()
    const log1Id = randomUUID()
    database.insert(schema.usageLogs).values({ id: log1Id, appId: apps[0].id, startedAt: getDateOffsetISO(6, 19, 0), endedAt: getDateOffsetISO(6, 19, 10), durationSeconds: 600, pointsSpent: 20 }).run()
    database.insert(schema.timePointsLedger).values({ id: randomUUID(), amount: -20, reason: 'Monitored App Usage: Microsoft Edge', referenceId: log1Id, createdAt: getDateOffsetISO(6, 19, 10) }).run()

    // Day -5: Earn +20 (Task 2), Spend -15 (Wireshark)
    database.insert(schema.timePointsLedger).values({ id: randomUUID(), amount: 20, reason: 'Declared Completed: Study TypeScript Utility Types', referenceId: taskData[1].id, createdAt: getDateOffsetISO(5, 12) }).run()
    const log2Id = randomUUID()
    database.insert(schema.usageLogs).values({ id: log2Id, appId: apps[2].id, startedAt: getDateOffsetISO(5, 15, 0), endedAt: getDateOffsetISO(5, 15, 5), durationSeconds: 300, pointsSpent: 15 }).run()
    database.insert(schema.timePointsLedger).values({ id: randomUUID(), amount: -15, reason: 'Monitored App Usage: Wireshark', referenceId: log2Id, createdAt: getDateOffsetISO(5, 15, 5) }).run()

    // Day -4: Earn +10 (Task 3), Spend -50 (Blasphemous)
    database.insert(schema.timePointsLedger).values({ id: randomUUID(), amount: 10, reason: 'Declared Completed: Morning HIIT Cardio', referenceId: taskData[2].id, createdAt: getDateOffsetISO(4, 8) }).run()
    const log3Id = randomUUID()
    database.insert(schema.usageLogs).values({ id: log3Id, appId: apps[4].id, startedAt: getDateOffsetISO(4, 20, 0), endedAt: getDateOffsetISO(4, 20, 6), durationSeconds: 375, pointsSpent: 50 }).run()
    database.insert(schema.timePointsLedger).values({ id: randomUUID(), amount: -50, reason: 'Monitored App Usage: Blasphemous', referenceId: log3Id, createdAt: getDateOffsetISO(4, 20, 6) }).run()

    // Day -3: Earn +10 (Task 4), Spend -25 (Splashtop)
    database.insert(schema.timePointsLedger).values({ id: randomUUID(), amount: 10, reason: 'Declared Completed: Clean and Organize Workdesk', referenceId: taskData[3].id, createdAt: getDateOffsetISO(3, 19) }).run()
    const log4Id = randomUUID()
    database.insert(schema.usageLogs).values({ id: log4Id, appId: apps[3].id, startedAt: getDateOffsetISO(3, 21, 0), endedAt: getDateOffsetISO(3, 21, 5), durationSeconds: 300, pointsSpent: 25 }).run()
    database.insert(schema.timePointsLedger).values({ id: randomUUID(), amount: -25, reason: 'Monitored App Usage: Splashtop', referenceId: log4Id, createdAt: getDateOffsetISO(3, 21, 5) }).run()

    // Day -2: Earn +80 (Task 5), Spend -30 (Microsoft Edge)
    database.insert(schema.timePointsLedger).values({ id: randomUUID(), amount: 80, reason: 'Declared Completed: Implement Recharts Dashboards', referenceId: taskData[4].id, createdAt: getDateOffsetISO(2, 18) }).run()
    const log5Id = randomUUID()
    database.insert(schema.usageLogs).values({ id: log5Id, appId: apps[0].id, startedAt: getDateOffsetISO(2, 20, 0), endedAt: getDateOffsetISO(2, 20, 15), durationSeconds: 900, pointsSpent: 30 }).run()
    database.insert(schema.timePointsLedger).values({ id: randomUUID(), amount: -30, reason: 'Monitored App Usage: Microsoft Edge', referenceId: log5Id, createdAt: getDateOffsetISO(2, 20, 15) }).run()

    // Day -1: Earn +20 (Task 6), Spend -40 (Blasphemous)
    database.insert(schema.timePointsLedger).values({ id: randomUUID(), amount: 20, reason: 'Declared Completed: Read Clean Architecture Chap 1-3', referenceId: taskData[5].id, createdAt: getDateOffsetISO(1, 16) }).run()
    const log6Id = randomUUID()
    database.insert(schema.usageLogs).values({ id: log6Id, appId: apps[4].id, startedAt: getDateOffsetISO(1, 19, 0), endedAt: getDateOffsetISO(1, 19, 5), durationSeconds: 300, pointsSpent: 40 }).run()
    database.insert(schema.timePointsLedger).values({ id: randomUUID(), amount: -40, reason: 'Monitored App Usage: Blasphemous', referenceId: log6Id, createdAt: getDateOffsetISO(1, 19, 5) }).run()

    // Day 0: Earn +10 (Task 7), Spend -10 (Wireshark)
    database.insert(schema.timePointsLedger).values({ id: randomUUID(), amount: 10, reason: 'Declared Completed: Meal Prep for Weekdays', referenceId: taskData[6].id, createdAt: getDateOffsetISO(0, 12) }).run()
    const log7Id = randomUUID()
    database.insert(schema.usageLogs).values({ id: log7Id, appId: apps[2].id, startedAt: getDateOffsetISO(0, 14, 0), endedAt: getDateOffsetISO(0, 14, 3), durationSeconds: 200, pointsSpent: 10 }).run()
    database.insert(schema.timePointsLedger).values({ id: randomUUID(), amount: -10, reason: 'Monitored App Usage: Wireshark', referenceId: log7Id, createdAt: getDateOffsetISO(0, 14, 3) }).run()

    // 4. Insert an Active Loan
    database.insert(schema.loans).values({
      id: randomUUID(),
      principal: 50,
      interest: 8,
      status: 'active',
      createdAt: getDateOffsetISO(2, 12),
      lastInterestAppliedAt: getDateOffsetISO(0, 12)
    }).run()

    console.log('Seeding mock data completed successfully!')
  } catch (e) {
    console.error('Failed to seed mock data:', e)
  }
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
  try {
    sqlite.exec(`ALTER TABLE loans ADD COLUMN penalty_applied INTEGER DEFAULT 0;`)
  } catch (e) {}

  // Enforce that all existing pending tasks have a due date if they don't have one
  try {
    sqlite.exec(`UPDATE tasks SET due_date = datetime(created_at, '+1 day') WHERE due_date IS NULL AND status = 'pending';`)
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
      last_interest_applied_at TEXT DEFAULT (datetime('now')),
      penalty_applied INTEGER DEFAULT 0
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
