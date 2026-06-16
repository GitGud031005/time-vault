# Phase 3: Main Process Business Logic Services

This phase details the backend services that run on the Electron Main Process. These services manage database querying, points bookkeeping, process execution monitoring, application termination, and screen time logging.

---

## 1. Process Utilities (Windows-Specific)

Create `src/main/utils/processes.ts` to fetch currently running desktop processes using PowerShell.

```typescript
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

export interface SystemProcess {
  name: string
  pid: number
}

/**
 * Gets a clean list of running process names and IDs on Windows.
 */
export async function getRunningProcesses(): Promise<SystemProcess[]> {
  try {
    // Queries PowerShell for process name and ID, returning as JSON
    const cmd = `powershell -NoProfile -Command "Get-Process | Select-Object Name, Id | ConvertTo-Json"`
    const { stdout } = await execAsync(cmd, { timeout: 4000 })
    if (!stdout.trim()) return []

    const parsed = JSON.parse(stdout)
    const list = Array.isArray(parsed) ? parsed : [parsed]

    return list
      .filter((p: any) => p && p.Name)
      .map((p: any) => ({
        name: `${p.Name}.exe`.toLowerCase(), // Standardize to match monitored list
        pid: p.Id
      }))
  } catch (error) {
    console.error('Error fetching processes:', error)
    return []
  }
}

/**
 * Forcefully terminates a running process on Windows by name.
 */
export async function terminateProcess(processName: string): Promise<boolean> {
  try {
    const cleanName = processName.replace(/\.exe$/i, '')
    const cmd = `powershell -NoProfile -Command "Stop-Process -Name '${cleanName}' -Force"`
    await execAsync(cmd, { timeout: 3000 })
    return true
  } catch (error) {
    console.error(`Failed to terminate process ${processName}:`, error)
    return false
  }
}
```

---

## 2. Points Service

Create `src/main/services/points.service.ts` to manage points ledger actions.

```typescript
import { getDatabase } from '../database/connection'
import { timePointsLedger } from '../database/schema'
import { sql, desc } from 'drizzle-orm'

export class PointsService {
  private db = getDatabase()

  getBalance(): number {
    const result = this.db
      .select({ total: sql<number>`SUM(amount)` })
      .from(timePointsLedger)
      .get()
    return result?.total || 0
  }

  earnPoints(amount: number, reason: string, referenceId?: string): void {
    if (amount <= 0) return
    this.db
      .insert(timePointsLedger)
      .values({
        amount,
        reason,
        referenceId
      })
      .run()
  }

  spendPoints(amount: number, reason: string, referenceId?: string): boolean {
    if (amount <= 0) return false
    const current = this.getBalance()
    if (current < amount) return false

    this.db
      .insert(timePointsLedger)
      .values({
        amount: -amount,
        reason,
        referenceId
      })
      .run()
    return true
  }

  getHistory(page: number, limit: number) {
    const offset = (page - 1) * limit
    const entries = this.db
      .select()
      .from(timePointsLedger)
      .orderBy(desc(timePointsLedger.createdAt))
      .limit(limit)
      .offset(offset)
      .all()

    const totalRes = this.db
      .select({ count: sql<number>`COUNT(*)` })
      .from(timePointsLedger)
      .get()

    return { entries, total: totalRes?.count || 0 }
  }

  getTodaySummary() {
    const today = new Date().toISOString().split('T')[0]
    const earned = this.db
      .select({ total: sql<number>`SUM(amount)` })
      .from(timePointsLedger)
      .where(sql`date(created_at) = ${today} AND amount > 0`)
      .get()

    const spent = this.db
      .select({ total: sql<number>`SUM(amount)` })
      .from(timePointsLedger)
      .where(sql`date(created_at) = ${today} AND amount < 0`)
      .get()

    return {
      earned: earned?.total || 0,
      spent: Math.abs(spent?.total || 0),
      net: (earned?.total || 0) + (spent?.total || 0)
    }
  }
}
```

---

## 3. Task Service

Create `src/main/services/task.service.ts` to manage task operations.

```typescript
import { getDatabase } from '../database/connection'
import { tasks } from '../database/schema'
import { eq, and, sql } from 'drizzle-orm'
import { PointsService } from './points.service'

const difficultyRewards = {
  easy: 5,
  medium: 10,
  hard: 20,
  epic: 50
}

export class TaskService {
  private db = getDatabase()
  private pointsService: PointsService

  constructor(pointsService: PointsService) {
    this.pointsService = pointsService
  }

  getAllTasks(filters?: { status?: string; category?: string }) {
    let query = this.db.select().from(tasks)
    const conditions = []

    if (filters?.status) {
      conditions.push(eq(tasks.status, filters.status))
    }
    if (filters?.category) {
      conditions.push(eq(tasks.category, filters.category))
    }

    if (conditions.length > 0) {
      return query.where(and(...conditions)).all()
    }
    return query.all()
  }

  createTask(data: {
    title: string
    description?: string
    category?: string
    difficulty?: 'easy' | 'medium' | 'hard' | 'epic'
    isPermanent?: boolean
    recurrence?: string
    dueDate?: string
  }) {
    const difficulty = data.difficulty || 'medium'
    const pointsReward = difficultyRewards[difficulty]

    return this.db
      .insert(tasks)
      .values({
        title: data.title,
        description: data.description || '',
        category: data.category || 'general',
        difficulty,
        pointsReward,
        isPermanent: data.isPermanent ? 1 : 0,
        recurrence: data.recurrence || null,
        status: 'pending',
        dueDate: data.dueDate || null
      })
      .returning()
      .get()
  }

  updateTask(id: string, data: any) {
    if (data.difficulty) {
      data.pointsReward = difficultyRewards[data.difficulty as keyof typeof difficultyRewards]
    }
    return this.db.update(tasks).set(data).where(eq(tasks.id, id)).returning().get()
  }

  completeTask(id: string) {
    const task = this.db.select().from(tasks).where(eq(tasks.id, id)).get()
    if (!task || task.status === 'completed') {
      throw new Error('Task not found or already completed')
    }

    const completedTime = new Date().toISOString()
    const updated = this.db
      .update(tasks)
      .set({ status: 'completed', completedAt: completedTime })
      .where(eq(tasks.id, id))
      .returning()
      .get()

    this.pointsService.earnPoints(task.pointsReward, 'task_completed', task.id)

    return { task: updated, pointsEarned: task.pointsReward }
  }

  deleteTask(id: string): boolean {
    const task = this.db.select().from(tasks).where(eq(tasks.id, id)).get()
    if (!task) return false

    // Prevent deletion of permanent tasks directly
    if (task.isPermanent) {
      this.db.update(tasks).set({ status: 'archived' }).where(eq(tasks.id, id)).run()
      return true
    }

    this.db.delete(tasks).where(eq(tasks.id, id)).run()
    return true
  }

  resetRecurringTasks() {
    const today = new Date().toISOString().split('T')[0]
    // Fetch completed recurring tasks to reset
    const recurring = this.db
      .select()
      .from(tasks)
      .where(and(eq(tasks.isPermanent, 1), eq(tasks.status, 'completed')))
      .all()

    let resetCount = 0
    for (const t of recurring) {
      // Calculate if reset is needed depending on recurrence
      let shouldReset = false
      if (t.recurrence === 'daily') {
        shouldReset = true // Simplification: reset every day
      }

      if (shouldReset) {
        this.db
          .update(tasks)
          .set({ status: 'pending', completedAt: null })
          .where(eq(tasks.id, t.id))
          .run()
        resetCount++
      }
    }
    return resetCount
  }
}
```

---

## 4. App Blocker Service

Create `src/main/services/blocker.service.ts` to manage applications that should be locked.

```typescript
import { getDatabase } from '../database/connection'
import { monitoredApps } from '../database/schema'
import { eq } from 'drizzle-orm'
import { terminateProcess } from '../utils/processes'
import { Notification } from 'electron'

export class BlockerService {
  private db = getDatabase()

  setBlocked(appId: string, blocked: boolean): void {
    this.db
      .update(monitoredApps)
      .set({ isBlocked: blocked ? 1 : 0 })
      .where(eq(monitoredApps.id, appId))
      .run()
  }

  async blockApp(processName: string, appName: string): Promise<boolean> {
    const terminated = await terminateProcess(processName)
    if (terminated) {
      new Notification({
        title: 'Time Vault Lockout',
        body: `Access to ${appName} has been suspended. Complete tasks to earn points!`,
        silent: false
      }).show()
    }
    return terminated
  }
}
```

---

## 5. Usage Service

Create `src/main/services/usage.service.ts` to record screen time sessions.

```typescript
import { getDatabase } from '../database/connection'
import { usageLogs, monitoredApps } from '../database/schema'
import { eq, sql } from 'drizzle-orm'

export class UsageService {
  private db = getDatabase()

  startSession(appId: string): string {
    const log = this.db
      .insert(usageLogs)
      .values({
        appId,
        startedAt: new Date().toISOString()
      })
      .returning()
      .get()
    return log.id
  }

  endSession(sessionId: string, pointsSpent: number): void {
    const endedAt = new Date().toISOString()
    const log = this.db.select().from(usageLogs).where(eq(usageLogs.id, sessionId)).get()
    if (!log) return

    const durationSeconds = Math.round(
      (new Date(endedAt).getTime() - new Date(log.startedAt).getTime()) / 1000
    )

    this.db
      .update(usageLogs)
      .set({ endedAt, durationSeconds, pointsSpent })
      .where(eq(usageLogs.id, sessionId))
      .run()
  }

  getTodayUsage() {
    const today = new Date().toISOString().split('T')[0]
    return this.db
      .select({
        appId: usageLogs.appId,
        appName: monitoredApps.name,
        processName: monitoredApps.processName,
        totalDuration: sql<number>`SUM(duration_seconds)`,
        totalPoints: sql<number>`SUM(points_spent)`
      })
      .from(usageLogs)
      .innerJoin(monitoredApps, eq(usageLogs.appId, monitoredApps.id))
      .where(sql`date(started_at) = ${today}`)
      .groupBy(usageLogs.appId)
      .all()
  }
}
```

---

## 6. Process Monitor Service (Background Tracker)

Create `src/main/services/monitor.service.ts`. This background service ticks periodically, processes running system programs, logs active times, handles points deductions, and triggers blocks when credit is dry.

```typescript
import { getDatabase } from '../database/connection'
import { monitoredApps, settings } from '../database/schema'
import { eq, and } from 'drizzle-orm'
import { getRunningProcesses } from '../utils/processes'
import { PointsService } from './points.service'
import { BlockerService } from './blocker.service'
import { UsageService } from './usage.service'
import { WebContents } from 'electron'

interface ActiveSession {
  sessionId: string
  appId: string
  processName: string
  appName: string
  startedAt: number
  lastPointDeduction: number // Timestamp in ms
  pointsPerMinute: number
}

export class MonitorService {
  private db = getDatabase()
  private pointsService: PointsService
  private blockerService: BlockerService
  private usageService: UsageService

  private timer: NodeJS.Timeout | null = null
  private activeSessions = new Map<string, ActiveSession>()
  private rendererWebContents: WebContents | null = null

  constructor(
    pointsService: PointsService,
    blockerService: BlockerService,
    usageService: UsageService
  ) {
    this.pointsService = pointsService
    this.blockerService = blockerService
    this.usageService = usageService
  }

  setWebContents(webContents: WebContents) {
    this.rendererWebContents = webContents
  }

  start() {
    const intervalSetting = this.db
      .select()
      .from(settings)
      .where(eq(settings.key, 'monitor.poll_interval_ms'))
      .get()
    const interval = parseInt(intervalSetting?.value || '5000')

    this.timer = setInterval(() => this.tick(), interval)
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
    // Safely close all active tracking sessions
    for (const [processName, session] of this.activeSessions.entries()) {
      this.usageService.endSession(session.sessionId, 0)
      this.activeSessions.delete(processName)
    }
  }

  private async tick() {
    // 1. Fetch running system processes
    const running = await getRunningProcesses()
    const runningNames = new Set(running.map((p) => p.name))

    // 2. Fetch monitored targets
    const monitoredList = this.db
      .select()
      .from(monitoredApps)
      .where(eq(monitoredApps.isTracked, 1))
      .all()

    const currentPoints = this.pointsService.getBalance()

    for (const app of monitoredList) {
      const isRunning = runningNames.has(app.processName.toLowerCase())

      if (isRunning) {
        // Handle blocked app enforce
        if (app.isBlocked === 1 || currentPoints <= 0) {
          await this.blockerService.blockApp(app.processName, app.name)
          continue
        }

        // Initialize session if new
        if (!this.activeSessions.has(app.processName)) {
          const sessionId = this.usageService.startSession(app.id)
          this.activeSessions.set(app.processName, {
            sessionId,
            appId: app.id,
            processName: app.processName,
            appName: app.name,
            startedAt: Date.now(),
            lastPointDeduction: Date.now(),
            pointsPerMinute: app.pointsPerMinute || 1
          })
        } else {
          // Accumulate point deductions per minute
          const session = this.activeSessions.get(app.processName)!
          const elapsedMs = Date.now() - session.lastPointDeduction

          if (elapsedMs >= 60000) {
            const minutes = Math.floor(elapsedMs / 60000)
            const cost = minutes * session.pointsPerMinute

            const debited = this.pointsService.spendPoints(cost, 'app_usage', session.appId)

            if (!debited) {
              // Points dry. Trigger block immediately.
              this.blockerService.setBlocked(app.id, true)
              await this.blockerService.blockApp(app.processName, app.name)
              this.usageService.endSession(session.sessionId, cost)
              this.activeSessions.delete(app.processName)
            } else {
              session.lastPointDeduction = Date.now()
              this.notifyRenderer('points:updated', this.pointsService.getBalance())
            }
          }
        }
      } else {
        // App is not running, cleanup session if existed
        if (this.activeSessions.has(app.processName)) {
          const session = this.activeSessions.get(app.processName)!
          const finalElapsed = Date.now() - session.startedAt
          const finalMinutes = Math.max(1, Math.round(finalElapsed / 60000))
          const cost = finalMinutes * session.pointsPerMinute

          this.usageService.endSession(session.sessionId, cost)
          this.activeSessions.delete(app.processName)
        }
      }
    }
  }

  private notifyRenderer(channel: string, ...args: any[]) {
    if (this.rendererWebContents) {
      this.rendererWebContents.send(channel, ...args)
    }
  }
}
```

---

## 7. Verification

Implement mock tests or trigger these services manually in Electron startup to verify execution. Proceed to **Phase 4: IPC Bridge**.
