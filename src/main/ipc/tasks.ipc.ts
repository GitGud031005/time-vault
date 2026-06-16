import { ipcMain, BrowserWindow } from 'electron'
import { TaskService } from '../services/task.service'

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
}
