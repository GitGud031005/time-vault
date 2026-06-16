import { getDatabase } from '../database/connection'
import { timePointsLedger, tasks } from '../database/schema'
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
}
