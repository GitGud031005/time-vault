import { getDatabase } from '../database/connection'
import { timePointsLedger, tasks, usageLogs, monitoredApps } from '../database/schema'
import { sql, desc, eq } from 'drizzle-orm'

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

  spendPoints(amount: number, reason: string, referenceId?: string, force = false): boolean {
    if (amount <= 0) return false
    const current = this.getBalance()
    if (!force && current < amount) return false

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
      .select({
        id: timePointsLedger.id,
        amount: timePointsLedger.amount,
        reason: timePointsLedger.reason,
        referenceId: timePointsLedger.referenceId,
        createdAt: timePointsLedger.createdAt,
        taskTitle: tasks.title,
        evidenceType: tasks.evidenceType,
        evidencePath: tasks.evidencePath,
        evidenceNotes: tasks.evidenceNotes
      })
      .from(timePointsLedger)
      .leftJoin(tasks, eq(timePointsLedger.referenceId, tasks.id))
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

  getBalanceTrend(days = 7) {
    const dates: string[] = []
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      dates.push(d.toISOString().split('T')[0])
    }
    const startDate = dates[0]

    const startingRes = this.db
      .select({ total: sql<number>`SUM(amount)` })
      .from(timePointsLedger)
      .where(sql`date(created_at) < ${startDate}`)
      .get()
    let runningBalance = startingRes?.total || 0

    const dailySums = this.db
      .select({
        dateStr: sql<string>`date(created_at)`,
        dayAmount: sql<number>`SUM(amount)`
      })
      .from(timePointsLedger)
      .where(sql`date(created_at) >= ${startDate}`)
      .groupBy(sql`date(created_at)`)
      .all()

    const amountByDate = new Map<string, number>()
    for (const row of dailySums) {
      amountByDate.set(row.dateStr, row.dayAmount)
    }

    const trend = dates.map((d) => {
      const amount = amountByDate.get(d) || 0
      runningBalance += amount
      return {
        date: d,
        balance: runningBalance,
        change: amount
      }
    })

    return trend
  }

  getAppUsageBreakdown(days = 7) {
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)
    const startDateStr = startDate.toISOString().split('T')[0]

    const rows = this.db
      .select({
        appName: monitoredApps.name,
        pointsSpent: sql<number>`SUM(usage_logs.points_spent)`,
        durationSeconds: sql<number>`SUM(usage_logs.duration_seconds)`
      })
      .from(usageLogs)
      .innerJoin(monitoredApps, eq(usageLogs.appId, monitoredApps.id))
      .where(sql`date(usage_logs.started_at) >= ${startDateStr}`)
      .groupBy(monitoredApps.name)
      .all()

    return rows
  }

  getTaskCategoryBreakdown() {
    const rows = this.db
      .select({
        category: tasks.category,
        count: sql<number>`COUNT(*)`
      })
      .from(tasks)
      .where(eq(tasks.status, 'completed'))
      .groupBy(tasks.category)
      .all()

    return rows
  }
}

