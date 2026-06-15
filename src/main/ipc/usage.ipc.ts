import { ipcMain } from 'electron'
import { UsageService } from '../services/usage.service'

export function registerUsageHandlers(usageService: UsageService) {
  ipcMain.handle('usage:getToday', () => usageService.getTodayUsage())
}
