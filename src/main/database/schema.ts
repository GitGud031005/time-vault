import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'
import { randomUUID } from 'crypto'

// Tasks Table
export const tasks = sqliteTable('tasks', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => randomUUID()),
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
  dueDate: text('due_date'),
  evidenceType: text('evidence_type'),
  evidencePath: text('evidence_path'),
  evidenceNotes: text('evidence_notes'),
  definitionOfDone: text('definition_of_done')
})

// Time Points Ledger Table
export const timePointsLedger = sqliteTable('time_points_ledger', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  amount: integer('amount').notNull(), // Positive for earned, negative for spent
  reason: text('reason').notNull(), // 'task_completed', 'app_usage', 'bonus', 'manual_adjust'
  referenceId: text('reference_id'), // Associated task_id or app_id
  createdAt: text('created_at').default(sql`(datetime('now'))`)
})

// Monitored Apps Table
export const monitoredApps = sqliteTable('monitored_apps', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => randomUUID()),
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
    .$defaultFn(() => randomUUID()),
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

// Loans Table
export const loans = sqliteTable('loans', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  principal: integer('principal').notNull(),
  interest: integer('interest').notNull().default(0),
  status: text('status').default('active'), // 'active' | 'paid'
  createdAt: text('created_at').default(sql`(datetime('now'))`),
  lastInterestAppliedAt: text('last_interest_applied_at').default(sql`(datetime('now'))`),
  penaltyApplied: integer('penalty_applied').default(0) // 1 = true, 0 = false
})

// Installed Apps Cache Table
export const installedAppsCache = sqliteTable('installed_apps_cache', {
  path: text('path').primaryKey(),
  name: text('name').notNull(),
  processName: text('process_name').notNull(),
  icon: text('icon'),
  createdAt: text('created_at').default(sql`(datetime('now'))`)
})
