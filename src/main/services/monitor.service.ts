import { getDatabase } from '../database/connection'
import { monitoredApps, settings } from '../database/schema'
import { eq } from 'drizzle-orm'
import { getRunningProcesses } from '../utils/processes'
import { PointsService } from './points.service'
import { BlockerService } from './blocker.service'
import { UsageService } from './usage.service'
import { TaskService } from './task.service'
import { LoanService } from './loan.service'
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
  private taskService: TaskService
  private loanService: LoanService

  private timer: NodeJS.Timeout | null = null
  private activeSessions = new Map<string, ActiveSession>()
  private rendererWebContents: WebContents | null = null

  constructor(
    pointsService: PointsService,
    blockerService: BlockerService,
    usageService: UsageService,
    taskService: TaskService,
    loanService: LoanService
  ) {
    this.pointsService = pointsService
    this.blockerService = blockerService
    this.usageService = usageService
    this.taskService = taskService
    this.loanService = loanService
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
    // 0. Check task deadlines and deduct penalties
    const expiredCount = this.taskService.checkDeadlines()

    // 0.1 Accrue interest for active loans
    const accruedInterest = this.loanService.accrueInterest()

    // 0.15 Check loan deadlines and apply penalties
    const loanPenaltiesApplied = this.loanService.checkLoanDeadlines()

    // 0.2 Check and award daily reward
    const dailyAwarded = this.checkDailyReward()

    if (expiredCount > 0 || accruedInterest > 0 || loanPenaltiesApplied > 0 || dailyAwarded) {
      this.notifyRenderer('points:updated', this.pointsService.getBalance())
      this.notifyRenderer('loans:updated')
    }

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
          session.pointsPerMinute = app.pointsPerMinute || 1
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

  private checkDailyReward(): boolean {
    const today = new Date().toISOString().split('T')[0]

    const lastClaim = this.db
      .select()
      .from(settings)
      .where(eq(settings.key, 'points.last_daily_reward_date'))
      .get()

    if (lastClaim && lastClaim.value === today) {
      return false
    }

    if (!lastClaim) {
      this.db.insert(settings).values({ key: 'points.last_daily_reward_date', value: today }).run()
    } else {
      this.db
        .update(settings)
        .set({ value: today })
        .where(eq(settings.key, 'points.last_daily_reward_date'))
        .run()
    }

    this.pointsService.earnPoints(30, 'daily_reward')
    return true
  }

  private notifyRenderer(channel: string, ...args: any[]) {
    if (this.rendererWebContents) {
      this.rendererWebContents.send(channel, ...args)
    }
  }
}
