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
