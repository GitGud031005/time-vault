# Phase 6: Frontend State Management (Zustand Stores)

This phase establishes the client-side state engines using `zustand`. These stores interface directly with the exposed `window.api` IPC bridges, handling asynchronous state syncing, local caching, and real-time event updates.

---

## 1. Types Integration

Create `src/renderer/src/types/index.ts` to expose clean models to the React application.

```typescript
export interface Task {
  id: string
  title: string
  description: string
  category: 'work' | 'study' | 'health' | 'personal' | 'general'
  difficulty: 'easy' | 'medium' | 'hard' | 'epic'
  pointsReward: number
  isPermanent: number // 1 or 0
  recurrence: 'daily' | 'weekly' | 'monthly' | null
  status: 'pending' | 'in_progress' | 'completed' | 'archived'
  createdAt: string
  completedAt: string | null
  dueDate: string | null
}

export interface MonitoredApp {
  id: string
  name: string
  processName: string
  category: 'entertainment' | 'social' | 'gaming' | 'other'
  iconPath: string | null
  pointsPerMinute: number
  dailyThreshold: number
  isBlocked: number // 1 or 0
  isTracked: number // 1 or 0
  createdAt: string
}
```

---

## 2. Task Store

Create `src/renderer/src/stores/taskStore.ts` to manage checklist state.

```typescript
import { create } from 'zustand'
import { Task } from '../types'

interface TaskState {
  tasks: Task[]
  isLoading: boolean
  fetchTasks: (filters?: { status?: string; category?: string }) => Promise<void>
  createTask: (title: string, data: Partial<Task>) => Promise<void>
  updateTask: (id: string, data: Partial<Task>) => Promise<void>
  completeTask: (id: string) => Promise<number> // Returns points earned
  deleteTask: (id: string) => Promise<void>
}

export const useTaskStore = create<TaskState>((set) => ({
  tasks: [],
  isLoading: false,

  fetchTasks: async (filters) => {
    set({ isLoading: true })
    try {
      const data = await window.api.tasks.getAll(filters)
      set({ tasks: data, isLoading: false })
    } catch (err) {
      console.error(err)
      set({ isLoading: false })
    }
  },

  createTask: async (title, data) => {
    const payload = { title, ...data }
    const newTask = await window.api.tasks.create(payload)
    set((state) => ({ tasks: [...state.tasks, newTask] }))
  },

  updateTask: async (id, data) => {
    const updated = await window.api.tasks.update(id, data)
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? updated : t))
    }))
  },

  completeTask: async (id) => {
    const { task, pointsEarned } = await window.api.tasks.complete(id)
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? task : t))
    }))
    return pointsEarned
  },

  deleteTask: async (id) => {
    await window.api.tasks.delete(id)
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id)
    }))
  }
}))
```

---

## 3. Points Store

Create `src/renderer/src/stores/pointsStore.ts` to handle transaction accounting and real-time balances.

```typescript
import { create } from 'zustand'

interface PointsState {
  balance: number
  todayEarned: number
  todaySpent: number
  history: any[]
  historyCount: number
  isLoading: boolean

  fetchBalance: () => Promise<void>
  fetchTodaySummary: () => Promise<void>
  fetchHistory: (page: number, limit: number) => Promise<void>
  subscribeToUpdates: () => () => void
}

export const usePointsStore = create<PointsState>((set, get) => ({
  balance: 0,
  todayEarned: 0,
  todaySpent: 0,
  history: [],
  historyCount: 0,
  isLoading: false,

  fetchBalance: async () => {
    const bal = await window.api.points.getBalance()
    set({ balance: bal })
  },

  fetchTodaySummary: async () => {
    const summary = await window.api.points.getTodaySummary()
    set({
      todayEarned: summary.earned,
      todaySpent: summary.spent
    })
  },

  fetchHistory: async (page, limit) => {
    set({ isLoading: true })
    const { entries, total } = await window.api.points.getHistory(page, limit)
    set({ history: entries, historyCount: total, isLoading: false })
  },

  subscribeToUpdates: () => {
    const updateHandler = (newBalance: number) => {
      set({ balance: newBalance })
      get().fetchTodaySummary()
    }
    // Listen for backend balance updates
    window.api.on('points:updated', updateHandler)

    // Return unsubscriber
    return () => {
      window.api.removeListener('points:updated')
    }
  }
}))
```

---

## 4. App Store

Create `src/renderer/src/stores/appStore.ts` to track program blocking and configurations.

```typescript
import { create } from 'zustand'
import { MonitoredApp } from '../types'

interface AppState {
  apps: MonitoredApp[]
  runningSystemProcesses: { name: string; pid: number }[]
  isLoading: boolean

  fetchApps: () => Promise<void>
  addApp: (name: string, processName: string, config?: Partial<MonitoredApp>) => Promise<void>
  updateApp: (id: string, config: Partial<MonitoredApp>) => Promise<void>
  removeApp: (id: string) => Promise<void>
  scanRunningProcesses: () => Promise<void>
}

export const useAppStore = create<AppState>((set) => ({
  apps: [],
  runningSystemProcesses: [],
  isLoading: false,

  fetchApps: async () => {
    set({ isLoading: true })
    const list = await window.api.apps.getAll()
    set({ apps: list, isLoading: false })
  },

  addApp: async (name, processName, config) => {
    const payload = { name, processName, ...config }
    const created = await window.api.apps.add(payload)
    set((state) => ({ apps: [...state.apps, created] }))
  },

  updateApp: async (id, config) => {
    const updated = await window.api.apps.update(id, config)
    set((state) => ({
      apps: state.apps.map((a) => (a.id === id ? updated : a))
    }))
  },

  removeApp: async (id) => {
    await window.api.apps.remove(id)
    set((state) => ({
      apps: state.apps.filter((a) => a.id !== id)
    }))
  },

  scanRunningProcesses: async () => {
    const list = await window.api.apps.detectRunning()
    set({ runningSystemProcesses: list })
  }
}))
```

---

## 5. UI Routing Store

Create `src/renderer/src/stores/uiStore.ts` to navigate pages and handle popup sheets.

```typescript
import { create } from 'zustand'

export type AppPages = 'dashboard' | 'tasks' | 'apps' | 'history' | 'settings'

interface UiState {
  currentPage: AppPages
  isSidebarCollapsed: boolean
  isCreateTaskOpen: boolean
  isAddAppOpen: boolean
  
  navigate: (page: AppPages) => void
  toggleSidebar: () => void
  setCreateTaskOpen: (open: boolean) => void
  setAddAppOpen: (open: boolean) => void
}

export const useUiStore = create<UiState>((set) => ({
  currentPage: 'dashboard',
  isSidebarCollapsed: false,
  isCreateTaskOpen: false,
  isAddAppOpen: false,

  navigate: (page) => set({ currentPage: page }),
  toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
  setCreateTaskOpen: (open) => set({ isCreateTaskOpen: open }),
  setAddAppOpen: (open) => set({ isAddAppOpen: open })
}))
```

---

## 6. Verification

Initialize state subscriptions when the app mounts by creating context wrappers inside the main layout. Proceed to **Phase 7: UI Components & Pages**.
