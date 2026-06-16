import { app, shell, BrowserWindow, ipcMain, Tray, Menu, nativeImage } from 'electron'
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
import { registerLoanHandlers } from './ipc/loans.ipc'
import { LoanService } from './services/loan.service'

let mainWindow: BrowserWindow | null = null
let monitorService: MonitorService | null = null
let tray: Tray | null = null
let isQuitting = false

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

  // Tray close event interception
  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault()
      mainWindow?.hide()
      return false
    }
    return true
  })
}

function createTray(): void {
  const icon = nativeImage.createEmpty() // Standard fallback; can be populated with resources/icon.png if exists
  tray = new Tray(icon)

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Open Time Vault',
      click: () => {
        mainWindow?.show()
      }
    },
    { type: 'separator' },
    {
      label: 'Exit Vault',
      click: () => {
        isQuitting = true
        app.quit()
      }
    }
  ])

  tray.setToolTip('Time Vault')
  tray.setContextMenu(contextMenu)
}

app.whenReady().then(async () => {
  electronApp.setAppUserModelId('com.timevault.app')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // Initialize DB and Seed
  getDatabase()
  await seedDefaults()

  // Initialize Core Services
  const pointsService = new PointsService()
  const taskService = new TaskService(pointsService)
  const blockerService = new BlockerService()
  const usageService = new UsageService()
  const loanService = new LoanService(pointsService)
  monitorService = new MonitorService(
    pointsService,
    blockerService,
    usageService,
    taskService,
    loanService
  )

  // Register Handler Bridges
  registerTaskHandlers(taskService)
  registerPointsHandlers(pointsService)
  registerAppHandlers(pointsService)
  registerUsageHandlers(usageService)
  registerSettingsHandlers()
  registerLoanHandlers(loanService)

  // Frameless UI Window Operations
  ipcMain.handle('window:minimize', () => mainWindow?.minimize())
  ipcMain.handle('window:maximize', () => {
    if (mainWindow?.isMaximized()) {
      mainWindow.unmaximize()
    } else {
      mainWindow?.maximize()
    }
  })
  ipcMain.handle('window:close', () => {
    mainWindow?.close()
  })

  // Shell operations for evidence files and external links
  ipcMain.handle('shell:openPath', (_e, path) => {
    return shell.openPath(path)
  })
  ipcMain.handle('shell:openExternal', (_e, url) => {
    return shell
      .openExternal(url)
      .then(() => true)
      .catch(() => false)
  })

  createWindow()
  createTray()

  // Connect tracking notifications to Frontend renderer
  if (mainWindow && monitorService) {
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
