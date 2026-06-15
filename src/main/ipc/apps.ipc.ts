import { ipcMain } from 'electron'
import { getDatabase } from '../database/connection'
import { monitoredApps } from '../database/schema'
import { eq } from 'drizzle-orm'
import { getRunningProcesses } from '../utils/processes'

export function registerAppHandlers() {
  const db = getDatabase()

  ipcMain.handle('apps:getAll', () => {
    return db.select().from(monitoredApps).all()
  })

  ipcMain.handle('apps:add', (_e, data) => {
    return db.insert(monitoredApps).values({
      name: data.name,
      processName: data.processName.toLowerCase(),
      category: data.category || 'entertainment',
      pointsPerMinute: data.pointsPerMinute || 1,
      dailyThreshold: data.dailyThreshold || 60
    }).returning().get()
  })

  ipcMain.handle('apps:update', (_e, id, data) => {
    return db.update(monitoredApps).set(data).where(eq(monitoredApps.id, id)).returning().get()
  })

  ipcMain.handle('apps:remove', (_e, id) => {
    db.delete(monitoredApps).where(eq(monitoredApps.id, id)).run()
    return true
  })

  ipcMain.handle('apps:detectRunning', async () => {
    return await getRunningProcesses()
  })
}
