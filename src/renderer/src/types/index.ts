export interface Task {
  id: string
  title: string
  description: string
  category: 'work' | 'study' | 'health' | 'personal' | 'general'
  difficulty: 'easy' | 'medium' | 'hard' | 'epic'
  pointsReward: number
  isPermanent: number // 1 or 0
  recurrence: 'daily' | 'weekly' | 'monthly' | null
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'archived'
  createdAt: string
  completedAt: string | null
  dueDate: string | null
  evidenceType: 'file' | 'link' | 'text' | null
  evidencePath: string | null
  evidenceNotes: string | null
  definitionOfDone: string | null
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

export interface Loan {
  id: string
  principal: number
  interest: number
  status: 'active' | 'paid'
  createdAt: string
  lastInterestAppliedAt: string
}

// IPC Type Declarations for Window Interface
declare global {
  interface Window {
    api: {
      tasks: {
        getAll: (filters?: { status?: string; category?: string }) => Promise<Task[]>
        create: (data: any) => Promise<Task>
        update: (id: string, data: any) => Promise<Task>
        complete: (
          id: string,
          evidence?: {
            type: string
            path?: string
            paths?: string[]
            images?: { name: string; base64: string }[]
            notes?: string
          }
        ) => Promise<{ task: Task; pointsEarned: number }>
        delete: (id: string) => Promise<boolean>
        readImageBase64: (filePath: string) => Promise<string | null>
      }
      points: {
        getBalance: () => Promise<number>
        getHistory: (page: number, limit: number) => Promise<{ entries: any[]; total: number }>
        getTodaySummary: () => Promise<{ earned: number; spent: number; net: number }>
        getBalanceTrend: (days: number) => Promise<any[]>
        getAppUsageBreakdown: (days: number) => Promise<any[]>
        getTaskCategoryBreakdown: () => Promise<any[]>
      }
      apps: {
        getAll: () => Promise<MonitoredApp[]>
        add: (data: any) => Promise<MonitoredApp>
        update: (id: string, data: any) => Promise<MonitoredApp>
        remove: (id: string) => Promise<boolean>
        detectRunning: () => Promise<{ name: string; pid: number }[]>
        getInstalled: () => Promise<{ name: string; processName: string; path: string }[]>
      }
      usage: {
        getToday: () => Promise<any[]>
      }
      settings: {
        get: (key: string) => Promise<string | null>
        set: (key: string, value: string) => Promise<boolean>
        getAll: () => Promise<any[]>
      }
      window: {
        minimize: () => Promise<void>
        maximize: () => Promise<void>
        close: () => Promise<void>
      }
      shell: {
        openPath: (path: string) => Promise<boolean>
        openExternal: (url: string) => Promise<boolean>
      }
      loans: {
        getActive: () => Promise<Loan[]>
        take: (amount: number) => Promise<Loan>
        repay: (id: string, amount: number) => Promise<Loan>
      }
      on: (channel: string, callback: (...args: any[]) => void) => void
      removeListener: (channel: string, callback?: (...args: any[]) => void) => void
    }
  }
}
