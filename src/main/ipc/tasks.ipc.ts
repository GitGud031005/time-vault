import { ipcMain } from 'electron'
import { TaskService } from '../services/task.service'

export function registerTaskHandlers(taskService: TaskService) {
  ipcMain.handle('tasks:getAll', (_e, filters) => taskService.getAllTasks(filters))
  ipcMain.handle('tasks:create', (_e, data) => taskService.createTask(data))
  ipcMain.handle('tasks:update', (_e, id, data) => taskService.updateTask(id, data))
  ipcMain.handle('tasks:complete', (_e, id, evidence) => taskService.completeTask(id, evidence))
  ipcMain.handle('tasks:delete', (_e, id) => taskService.deleteTask(id))
}
