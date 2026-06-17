import { ipcMain } from 'electron'
import { PointsService } from '../services/points.service'

export function registerPointsHandlers(pointsService: PointsService) {
  ipcMain.handle('points:getBalance', () => pointsService.getBalance())
  ipcMain.handle('points:getHistory', (_e, page, limit) => pointsService.getHistory(page, limit))
  ipcMain.handle('points:getTodaySummary', () => pointsService.getTodaySummary())
  ipcMain.handle('points:getBalanceTrend', (_e, days) => pointsService.getBalanceTrend(days))
  ipcMain.handle('points:getAppUsageBreakdown', (_e, days) =>
    pointsService.getAppUsageBreakdown(days)
  )
  ipcMain.handle('points:getTaskCategoryBreakdown', () => pointsService.getTaskCategoryBreakdown())
}
