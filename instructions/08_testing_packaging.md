# Phase 8: Testing & Packaging

This phase details how to set up unit testing with Vitest, configure the system tray integration, and package the Electron app into a production-ready Windows installer.

---

## 1. Unit Tests Setup (Vitest)

Create a configuration file `vitest.config.ts` in the root of your project:

```typescript
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/main/services/__tests__/**/*.test.ts']
  }
})
```

### 1.1. Example: Task Service Test

Create a unit test at `src/main/services/__tests__/task.test.ts` to verify task completions and ledger inserts.

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { TaskService } from '../task.service'
import { PointsService } from '../points.service'

// Mock connection logic
vi.mock('../../database/connection', () => {
  const runMock = vi.fn().mockReturnValue({ changes: 1 })
  const getMock = vi
    .fn()
    .mockReturnValue({ id: '1', title: 'Test Task', status: 'pending', pointsReward: 10 })
  const returningMock = vi.fn().mockReturnValue({ get: getMock })
  const valuesMock = vi.fn().mockReturnValue({ returning: returningMock, run: runMock })
  const updateMock = vi
    .fn()
    .mockReturnValue({
      set: vi
        .fn()
        .mockReturnValue({
          where: vi.fn().mockReturnValue({ returning: returningMock, run: runMock })
        })
    })

  return {
    getDatabase: () => ({
      select: () => ({
        from: () => ({
          where: () => ({
            get: getMock,
            all: () => [{ id: '1', title: 'Test Task', status: 'pending' }]
          })
        })
      }),
      insert: () => ({ values: valuesMock }),
      update: updateMock,
      delete: () => ({ where: vi.fn().mockReturnValue({ run: runMock }) })
    })
  }
})

describe('TaskService', () => {
  let taskService: TaskService
  let pointsService: PointsService

  beforeEach(() => {
    pointsService = new PointsService()
    pointsService.earnPoints = vi.fn()
    taskService = new TaskService(pointsService)
  })

  it('completes tasks and credits points', () => {
    const res = taskService.completeTask('1')
    expect(res.pointsEarned).toBe(10)
    expect(pointsService.earnPoints).toHaveBeenCalledWith(10, 'task_completed', '1')
  })
})
```

Run test execution with:

```bash
npx vitest run
```

---

## 2. System Tray Minimization

Modify `src/main/index.ts` to add a background Tray icon so users do not close the app accidentally.

```typescript
import { Tray, Menu, nativeImage } from 'electron'

let tray: Tray | null = null

export function createTray(mainWindow: BrowserWindow) {
  // Create simple icon path or fetch default
  const icon = nativeImage.createEmpty() // Replace with native image path from resources if available
  tray = new Tray(icon)

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Open Time Vault',
      click: () => {
        mainWindow.show()
      }
    },
    { type: 'separator' },
    {
      label: 'Exit Vault',
      click: () => {
        app.quit()
      }
    }
  ])

  tray.setToolTip('Time Vault')
  tray.setContextMenu(contextMenu)

  mainWindow.on('close', (event) => {
    // Intercept closing, minimize to tray
    if (!app.isQuitting) {
      event.preventDefault()
      mainWindow.hide()
    }
    return false
  })
}
```

Make sure to set `app.isQuitting = true` inside your tray's Exit click handler before invoking `app.quit()`.

---

## 3. Production Packaging Configuration

Update the `build` parameter in your `package.json` to instruct `electron-builder` how to output installer files.

```json
{
  "build": {
    "appId": "com.timevault.app",
    "productName": "Time Vault",
    "directories": {
      "output": "dist-electron"
    },
    "win": {
      "target": ["nsis"],
      "icon": "resources/icon.ico"
    },
    "nsis": {
      "oneClick": false,
      "perMachine": true,
      "allowToChangeInstallationDirectory": true
    },
    "extraResources": [
      {
        "from": "resources/",
        "to": "resources/"
      }
    ]
  }
}
```

### 3.1. Compilation and Assembly Commands

```bash
# Build the React files and Main Process Javascript chunks
npm run build

# Package compiled resources into a single executable installation wizard (.exe)
npx electron-builder
```

Look in `dist-electron/` inside the workspace root for the output wizard.
