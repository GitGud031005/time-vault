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
