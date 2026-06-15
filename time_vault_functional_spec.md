# Time Vault — Detailed Functional & Logic Specification

This document details the functional specifications, logical flows, state machines, business rules, and backend APIs of the **Time Vault** desktop application. It excludes all UI/UX styling details, focusing strictly on *how the application behaves and processes data*.

---

## 1. System Components & State Engines

Time Vault consists of three core functional layers:
1.  **SQLite Database**: The local persistent state storage.
2.  **Electron Main Process**: Operates the process monitoring loop, process blocking enforcer, SQLite CRUD services, system tray lifecycle, and IPC handlers.
3.  **Renderer Process**: Runs the application state store (Zustand) and page routers.

---

## 2. Core Functional Features & Business Rules

### 2.1. Task Management (Focus Queue)
*   **Task Properties**: Every task has a title, description, category (Work, Study, Health, Personal, General), difficulty (Easy, Medium, Hard, Epic), points reward value, is_permanent toggle, recurrence setting (Daily, Weekly, Monthly), status (Pending, In Progress, Completed, Archived), and creation/completion timestamps.
*   **Point Reward Mapping**: Points awarded on completion are strictly bound to difficulty:
    *   `easy` = 5 points
    *   `medium` = 10 points
    *   `hard` = 20 points
    *   `epic` = 50 points
*   **Task Status Lifecycle**:
    *   `pending` ──(Complete Action)──► `completed` (Triggers points ledger deposit)
    *   `pending` or `in_progress` ──(Delete Action on non-permanent task)──► Deleted from DB
    *   `pending` or `in_progress` ──(Delete Action on permanent task)──► status changes to `archived` (Preserved for historical reference)
*   **Recurring Reset Rule**: Permanent tasks with a `daily` recurrence automatically reset from `completed` back to `pending` (and clear their `completed_at` timestamps) when a new calendar day begins.

### 2.2. Time Points Accounting Ledger
*   **Transactions Log**: Points are tracked via an immutable transactional ledger (`time_points_ledger`). Points cannot be modified directly; they are modified by inserting ledger rows (positive for credit, negative for debit).
*   **Points Rules**:
    *   Points balance = `SUM(ledger.amount)`.
    *   Points balance can never fall below `0`.
    *   Points are deposited when a task is completed.
    *   Points are debited when a monitored app is active.
    *   Default starting balance is seeded (default: 30 points).

### 2.3. App Tracking & Monitoring Loop
*   **Monitoring Interval**: A background loop executes every `X` seconds (default: 5000ms, configurable via settings).
*   **Process Scan Flow**:
    1.  Main process queries the operating system for active process names (on Windows, using PowerShell commands).
    2.  Matches running processes against the `monitored_apps` list where `isTracked = 1`.
    3.  If a matched app is running:
        *   If no tracking session exists for this app: Start a new log entry in `usage_logs` (marks start time).
        *   If a tracking session is active: Accumulate running duration. Every 60 seconds of running time, debit `pointsPerMinute` (default: 1 point) from the points ledger.
    4.  If a matched app was running but is no longer detected: End the log entry in `usage_logs` (marks end time, calculates final duration in seconds, and final points spent).

### 2.4. Access Blocking Enforcer
*   **Enforcement Actions**:
    *   **Hard Lock**: When points balance hits `0`, or a monitored app exceeds its daily threshold limits:
        1.  Main process sets the app's `isBlocked` flag to `1` in the database.
        2.  Triggers a PowerShell process termination command (e.g. `Stop-Process -Name [process] -Force`) to close the target app.
        3.  Pushes an OS notification indicating that access has been suspended.
    *   **Continuous Watch**: If a blocked app is reopened, the monitor loop detects it on the next tick and immediately terminates it again.
    *   **Unblocking**: When the user earns points (balance > 0) and daily thresholds reset, the app's `isBlocked` flag is set to `0` and process execution is allowed again.
    *   **Low-Point Warning**: If the points balance falls below the warning threshold (default: 5 points), the app sends an IPC warning event to prompt the user to save their work.

### 2.5. Localization & Preferences
*   **Translations**: Supports English (`en`) and Vietnamese (`vi`).
*   **Theme Settings**: Supports light and dark mode preferences.
*   **Settings Persistence**: Settings (language, theme, warnings, poll intervals) are stored in the SQLite `settings` table as key-value pairs and applied on app initialization.

---

## 3. Detailed Logic & Event Flows

### Flow A: Task Completion & Points Deposit
```
[User clicks Complete Task]
       │
       ▼
[IPC Invoke: tasks:complete(taskId)]
       │
       ▼
[TaskService (Main)]
       │
       ├──► Updates tasks table: status = 'completed', completedAt = current_time
       │
       ├──► Reads points reward (e.g. 10 points)
       │
       ▼
[PointsService (Main)]
       │
       ├──► Inserts Ledger Row: amount = +10, reason = 'task_completed', referenceId = taskId
       │
       ├──► Calculates new total balance
       │
       ▼
[IPC Reply to Renderer]
       │
       ▼
[UI Store Updates] ──► Pushes points:updated event to sync balance across all views
```

### Flow B: App Session Tracking & Points Debit
```
[MonitorService Tick]
       │
       ▼
[OS Process Query] ──► Finds "discord.exe" is running
       │
       ▼
[Check Database] ──► "discord.exe" is tracked (appId = "xyz", pointsPerMinute = 1)
       │
       ├──► [No active session in memory]:
       │          ├──► Calls UsageService.startSession(appId)
       │          └──► Inserts usage_logs row (startedAt = current_time)
       │
       └──► [Active session exists]:
                  ├──► Calculates elapsed time since last debit
                  └──► [Elapsed >= 60 seconds]:
                             │
                             ▼
                       [PointsService.spendPoints(1, 'app_usage', appId)]
                             │
                             ├──► [Success (Balance > 0)]:
                             │          ├──► Inserts Ledger Row: amount = -1, reason = 'app_usage'
                             │          └──► Sends IPC 'points:updated' event
                             │
                             └──► [Failure (Balance <= 0)]:
                                        ├──► Calls BlockerService.blockApp("discord.exe")
                                        ├──► Terminates process (Stop-Process)
                                        ├──► Calls UsageService.endSession() (updates duration)
                                        └──► Sets isBlocked = 1 in database
```

### Flow C: Settings Modification
```
[User changes Language/Theme/Warning in Settings]
       │
       ▼
[IPC Invoke: settings:set(key, value)]
       │
       ▼
[SQLite Update] ──► Inserts/Updates settings table (e.g. key='ui.language', value='vi')
       │
       ▼
[IPC Reply Success]
       │
       ▼
[Zustand Store Updates] ──► Instantly updates state & applies language/theme changes
```

---

## 4. Preload IPC API Specification

The communication bridge between the Renderer and Main process exposes the following functional channels:

### Tasks API (`window.api.tasks`)
*   `getAll(filters)`: Queries tasks database.
    *   *Args*: `filters?: { status?: string; category?: string }`
    *   *Returns*: `Promise<Task[]>`
*   `create(data)`: Inserts a new task row.
    *   *Args*: `{ title: string; category?: string; difficulty?: string; isPermanent?: boolean }`
    *   *Returns*: `Promise<Task>`
*   `update(id, data)`: Modifies an existing task.
    *   *Args*: `id: string, data: Partial<Task>`
    *   *Returns*: `Promise<Task>`
*   `complete(id)`: Marks task completed and invokes points deposit.
    *   *Args*: `id: string`
    *   *Returns*: `Promise<{ task: Task; pointsEarned: number }>`
*   `delete(id)`: Removes task or archives if permanent.
    *   *Args*: `id: string`
    *   *Returns*: `Promise<boolean>`

### Points API (`window.api.points`)
*   `getBalance()`: Returns sum of ledger transactions.
    *   *Returns*: `Promise<number>`
*   `getHistory(page, limit)`: Returns paginated ledger items.
    *   *Args*: `page: number, limit: number`
    *   *Returns*: `Promise<{ entries: LedgerEntry[]; total: number }>`
*   `getTodaySummary()`: Returns points earned and spent today.
    *   *Returns*: `Promise<{ earned: number; spent: number; net: number }>`

### Apps API (`window.api.apps`)
*   `getAll()`: Returns all registered monitored applications.
    *   *Returns*: `Promise<MonitoredApp[]>`
*   `add(data)`: Registers a new process for tracking.
    *   *Args*: `{ name: string; processName: string; pointsPerMinute: number; dailyThreshold: number }`
    *   *Returns*: `Promise<MonitoredApp>`
*   `update(id, data)`: Modifies app tracking or block states.
    *   *Args*: `id: string, data: Partial<MonitoredApp>`
    *   *Returns*: `Promise<MonitoredApp>`
*   `remove(id)`: Deletes app tracking registration.
    *   *Args*: `id: string`
    *   *Returns*: `Promise<boolean>`
*   `detectRunning()`: Returns all currently running OS processes.
    *   *Returns*: `Promise<{ name: string; pid: number }[]>`

### Settings API (`window.api.settings`)
*   `get(key)`: Fetches a single configuration value.
    *   *Args*: `key: string`
    *   *Returns*: `Promise<string | null>`
*   `set(key, value)`: Save/override configuration.
    *   *Args*: `key: string, value: string`
    *   *Returns*: `Promise<boolean>`
*   `getAll()`: Fetches all settings rows.
    *   *Returns*: `Promise<Setting[]>`

### Event Listeners (`window.api.on` / `window.api.removeListener`)
*   `points:updated`: Triggered by Main process when points ledger changes.
    *   *Returns*: `(newBalance: number) => void`
*   `app:blocked`: Triggered when an app is terminated.
    *   *Returns*: `(appName: string) => void`
