import { ipcMain, BrowserWindow, app } from 'electron'
import { getDatabase } from '../database/connection'
import { monitoredApps, installedAppsCache } from '../database/schema'
import { eq } from 'drizzle-orm'
import { getRunningProcesses, getInstalledApps } from '../utils/processes'
import { PointsService } from '../services/points.service'

let isScanning = false

export function registerAppHandlers(pointsService: PointsService) {
  const db = getDatabase()

  ipcMain.handle('apps:getAll', () => {
    return db.select().from(monitoredApps).all()
  })

  ipcMain.handle('apps:add', (_e, data) => {
    const cost = Math.max(1, Math.round(data.pointsPerMinute || 1))
    return db
      .insert(monitoredApps)
      .values({
        name: data.name,
        processName: data.processName.toLowerCase(),
        category: data.category || 'entertainment',
        pointsPerMinute: cost,
        dailyThreshold: data.dailyThreshold || 60,
        iconPath: data.iconPath
      })
      .returning()
      .get()
  })

  ipcMain.handle('apps:update', (_e, id, data) => {
    if (data.pointsPerMinute !== undefined) {
      data.pointsPerMinute = Math.max(1, Math.round(data.pointsPerMinute))
    }
    return db.update(monitoredApps).set(data).where(eq(monitoredApps.id, id)).returning().get()
  })

  ipcMain.handle('apps:remove', (_e, id) => {
    const appInfo = db.select().from(monitoredApps).where(eq(monitoredApps.id, id)).get()
    if (!appInfo) {
      throw new Error('App not found')
    }

    const cost = appInfo.pointsPerMinute || 1
    const tax = cost * 100

    const success = pointsService.spendPoints(tax, 'app_removal_tax', id, false)
    if (!success) {
      throw new Error(
        `Insufficient points. You need ${tax} points to pay the removal tax (100x app cost).`
      )
    }

    db.delete(monitoredApps).where(eq(monitoredApps.id, id)).run()
    return true
  })

  ipcMain.handle('apps:detectRunning', async () => {
    return await getRunningProcesses()
  })

  ipcMain.handle('apps:getInstalled', async () => {
    const cached = db.select().from(installedAppsCache).all()

    if (!isScanning) {
      isScanning = true
      ;(async () => {
        try {
          const freshList = await getInstalledApps()

          // Extract icons concurrently
          const freshListWithIcons = await Promise.all(
            freshList.map(async (item) => {
              try {
                if (item.path) {
                  const fileIcon = await app.getFileIcon(item.path, { size: 'normal' })
                  return { ...item, icon: fileIcon.toDataURL() }
                }
              } catch (e) {
                // Ignore missing file icons gracefully
              }
              return { ...item, icon: '' }
            })
          )

          db.transaction((tx) => {
            tx.delete(installedAppsCache).run()
            for (const appItem of freshListWithIcons) {
              tx.insert(installedAppsCache)
                .values({
                  path: appItem.path,
                  name: appItem.name,
                  processName: appItem.processName,
                  icon: appItem.icon
                })
                .run()
            }
          })

          const win = BrowserWindow.getAllWindows()[0]
          if (win) {
            win.webContents.send('apps:installedUpdated', freshListWithIcons)
          }
        } catch (err) {
          console.error('Failed to update installed apps cache:', err)
          const win = BrowserWindow.getAllWindows()[0]
          if (win) {
            const currentCached = db.select().from(installedAppsCache).all()
            win.webContents.send('apps:installedUpdated', currentCached)
          }
        } finally {
          isScanning = false
        }
      })()
    }

    return cached
  })
}
