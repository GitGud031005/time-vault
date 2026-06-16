# Phase 4: IPC Bridge (Main ↔ Renderer Communication)

This phase covers the creation of IPC (Inter-Process Communication) layers that allow the React UI (Renderer) to invoke backend actions (Main) securely and reactively.

---

## 1. IPC Preload Script API Exposure

Modify or replace `src/preload/index.ts` to export safe wrapper functions using `contextBridge`.

```typescript
import { contextBridge, ipcRenderer } from 'electron'

const api = {
  // Tasks
  tasks: {
    getAll: (filters?: { status?: string; category?: string }) =>
      ipcRenderer.invoke('tasks:getAll', filters),
    create: (data: any) => ipcRenderer.invoke('tasks:create', data),
    update: (id: string, data: any) => ipcRenderer.invoke('tasks:update', id, data),
    complete: (id: string) => ipcRenderer.invoke('tasks:complete', id),
    delete: (id: string) => ipcRenderer.invoke('tasks:delete', id)
  },

  // Points
  points: {
    getBalance: () => ipcRenderer.invoke('points:getBalance'),
    getHistory: (page: number, limit: number) =>
      ipcRenderer.invoke('points:getHistory', page, limit),
    getTodaySummary: () => ipcRenderer.invoke('points:getTodaySummary')
  },

  // Monitored Apps
  apps: {
    getAll: () => ipcRenderer.invoke('apps:getAll'),
    add: (data: any) => ipcRenderer.invoke('apps:add', data),
    update: (id: string, data: any) => ipcRenderer.invoke('apps:update', id, data),
    remove: (id: string) => ipcRenderer.invoke('apps:remove', id),
    detectRunning: () => ipcRenderer.invoke('apps:detectRunning')
  },

  // Usage Logs
  usage: {
    getToday: () => ipcRenderer.invoke('usage:getToday'),
    getWeeklySummary: () => ipcRenderer.invoke('usage:getWeeklySummary')
  },

  // Settings
  settings: {
    get: (key: string) => ipcRenderer.invoke('settings:get', key),
    set: (key: string, value: string) => ipcRenderer.invoke('settings:set', key, value),
    getAll: () => ipcRenderer.invoke('settings:getAll')
  },

  // Frameless Window Controls
  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close')
  },

  // Real-time Event Subscriptions
  on: (channel: string, callback: (...args: any[]) => void) => {
    const allowed = ['points:updated', 'app:blocked', 'monitor:status']
    if (allowed.includes(channel)) {
      ipcRenderer.on(channel, (_event, ...args) => callback(...args))
    }
  },

  removeListener: (channel: string) => {
    ipcRenderer.removeAllListeners(channel)
  }
}

contextBridge.exposeInMainWorld('api', api)
```

---

## 2. IPC Main Handlers Configuration

Create individual files under `src/main/ipc/` to map renderer calls to backend services.

### 2.1. Tasks IPC Handlers (`src/main/ipc/tasks.ipc.ts`)

```typescript
import { ipcMain } from 'electron'
import { TaskService } from '../services/task.service'

export function registerTaskHandlers(taskService: TaskService) {
  ipcMain.handle('tasks:getAll', (_e, filters) => taskService.getAllTasks(filters))
  ipcMain.handle('tasks:create', (_e, data) => taskService.createTask(data))
  ipcMain.handle('tasks:update', (_e, id, data) => taskService.updateTask(id, data))
  ipcMain.handle('tasks:complete', (_e, id) => taskService.completeTask(id))
  ipcMain.handle('tasks:delete', (_e, id) => taskService.deleteTask(id))
}
```

### 2.2. Points IPC Handlers (`src/main/ipc/points.ipc.ts`)

```typescript
import { ipcMain } from 'electron'
import { PointsService } from '../services/points.service'

export function registerPointsHandlers(pointsService: PointsService) {
  ipcMain.handle('points:getBalance', () => pointsService.getBalance())
  ipcMain.handle('points:getHistory', (_e, page, limit) => pointsService.getHistory(page, limit))
  ipcMain.handle('points:getTodaySummary', () => pointsService.getTodaySummary())
}
```

### 2.3. Apps IPC Handlers (`src/main/ipc/apps.ipc.ts`)

```typescript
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
    return db
      .insert(monitoredApps)
      .values({
        name: data.name,
        processName: data.processName.toLowerCase(),
        category: data.category || 'entertainment',
        pointsPerMinute: data.pointsPerMinute || 1,
        dailyThreshold: data.dailyThreshold || 60
      })
      .returning()
      .get()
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
```

### 2.4. Usage IPC Handlers (`src/main/ipc/usage.ipc.ts`)

```typescript
import { ipcMain } from 'electron'
import { UsageService } from '../services/usage.service'

export function registerUsageHandlers(usageService: UsageService) {
  ipcMain.handle('usage:getToday', () => usageService.getTodayUsage())
  // Expose further historical methods if needed
}
```

### 2.5. Settings IPC Handlers (`src/main/ipc/settings.ipc.ts`)

```typescript
import { ipcMain } from 'electron'
import { getDatabase } from '../database/connection'
import { settings } from '../database/schema'
import { eq } from 'drizzle-orm'

export function registerSettingsHandlers() {
  const db = getDatabase()

  ipcMain.handle('settings:get', (_e, key) => {
    const res = db.select().from(settings).where(eq(settings.key, key)).get()
    return res ? res.value : null
  })

  ipcMain.handle('settings:set', (_e, key, value) => {
    db.insert(settings)
      .values({ key, value })
      .onConflictDoUpdate({ target: settings.key, set: { value } })
      .run()
    return true
  })

  ipcMain.handle('settings:getAll', () => {
    return db.select().from(settings).all()
  })
}
```

---

## 3. Window & Main Entry Integration

### 3.1. Main Window Controls & Setup

Update the Electron application main entry file `src/main/index.ts` to initialize database structures, boot IPC handlers, and create a frameless window.

```typescript
import { app, shell, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { getDatabase } from './database/connection'
import { seedDefaults } from './database/seed'
import { PointsService } from './services/points.service'
import { TaskService } from './services/task.service'
import { BlockerService } from './services/blocker.service'
import { UsageService } from './services/usage.service'
import { MonitorService } from './services/monitor.service'
import { registerTaskHandlers } from './ipc/tasks.ipc'
import { registerPointsHandlers } from './ipc/points.ipc'
import { registerAppHandlers } from './ipc/apps.ipc'
import { registerUsageHandlers } from './ipc/usage.ipc'
import { registerSettingsHandlers } from './ipc/settings.ipc'

let mainWindow: BrowserWindow | null = null
let monitorService: MonitorService | null = null

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 700,
    show: false,
    frame: false, // Frameless window
    backgroundColor: '#0a0e1a',
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(async () => {
  electronApp.setAppUserModelId('com.timevault.app')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // Initialize DB and Seed
  const db = getDatabase()
  await seedDefaults()

  // Initialize Core Services
  const pointsService = new PointsService()
  const taskService = new TaskService(pointsService)
  const blockerService = new BlockerService()
  const usageService = new UsageService()
  monitorService = new MonitorService(pointsService, blockerService, usageService)

  // Register Handler Bridges
  registerTaskHandlers(taskService)
  registerPointsHandlers(pointsService)
  registerAppHandlers()
  registerUsageHandlers(usageService)
  registerSettingsHandlers()

  // Frameless UI Window Operations
  ipcMain.handle('window:minimize', () => mainWindow?.minimize())
  ipcMain.handle('window:maximize', () => {
    if (mainWindow?.isMaximized()) {
      mainWindow.unmaximize()
    } else {
      mainWindow?.maximize()
    }
  })
  ipcMain.handle('window:close', () => mainWindow?.close())

  createWindow()

  // Connect tracking notifications to Frontend renderer
  if (mainWindow) {
    monitorService.setWebContents(mainWindow.webContents)
    monitorService.start()
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (monitorService) monitorService.stop()
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
```

---

## 4. Verification

1. Run `npm run build` or `npm run dev` to check compilation.
2. Confirm the UI window spawns with frameless attributes (it will have no default close/minimize icons). These will be implemented in the custom HTML Header component.
