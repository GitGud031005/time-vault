import { ipcMain, BrowserWindow, app } from 'electron'
import { TaskService } from '../services/task.service'
import * as fs from 'fs'
import * as path from 'path'

export function registerTaskHandlers(taskService: TaskService) {
  const notifyPoints = () => {
    const win = BrowserWindow.getAllWindows()[0]
    if (win) {
      win.webContents.send('points:updated', taskService.pointsService.getBalance())
    }
  }

  ipcMain.handle('tasks:getAll', (_e, filters) => taskService.getAllTasks(filters))
  ipcMain.handle('tasks:create', (_e, data) => taskService.createTask(data))
  ipcMain.handle('tasks:update', (_e, id, data) => taskService.updateTask(id, data))
  ipcMain.handle('tasks:complete', async (_e, id, evidence) => {
    const res = await taskService.completeTask(id, evidence)
    notifyPoints()
    return res
  })
  ipcMain.handle('tasks:delete', (_e, id) => taskService.deleteTask(id))

  ipcMain.handle('tasks:readImageBase64', async (_e, filePath: string) => {
    try {
      if (!filePath) return null
      const evidenceDir = path.join(app.getPath('userData'), 'evidence')
      const resolvedPath = path.resolve(filePath)

      // Prevent Directory Traversal / Accessing files outside evidence folder
      const isWindows = process.platform === 'win32'
      const checkPath = isWindows ? resolvedPath.toLowerCase() : resolvedPath
      const checkDir = isWindows ? evidenceDir.toLowerCase() : evidenceDir

      if (!checkPath.startsWith(checkDir)) {
        console.error('Unauthorized access attempt to path:', resolvedPath)
        return null
      }

      if (!fs.existsSync(resolvedPath)) {
        return null
      }

      const fileBuffer = fs.readFileSync(resolvedPath)
      const ext = path.extname(resolvedPath).toLowerCase()
      let mimeType = 'image/jpeg'
      if (ext === '.png') mimeType = 'image/png'
      else if (ext === '.gif') mimeType = 'image/gif'
      else if (ext === '.webp') mimeType = 'image/webp'
      else if (ext === '.svg') mimeType = 'image/svg+xml'

      return `data:${mimeType};base64,${fileBuffer.toString('base64')}`
    } catch (err) {
      console.error('Failed to read image as base64:', err)
      return null
    }
  })
}
