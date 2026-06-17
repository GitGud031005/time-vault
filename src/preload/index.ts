import { contextBridge, ipcRenderer } from 'electron'

const listenersMap = new Map<string, Map<(...args: any[]) => void, (...args: any[]) => void>>()

const api = {
  // Tasks
  tasks: {
    getAll: (filters?: { status?: string; category?: string }) =>
      ipcRenderer.invoke('tasks:getAll', filters),
    create: (data: any) => ipcRenderer.invoke('tasks:create', data),
    update: (id: string, data: any) => ipcRenderer.invoke('tasks:update', id, data),
    complete: (id: string, evidence?: any) => ipcRenderer.invoke('tasks:complete', id, evidence),
    delete: (id: string) => ipcRenderer.invoke('tasks:delete', id),
    readImageBase64: (filePath: string) => ipcRenderer.invoke('tasks:readImageBase64', filePath)
  },

  // Points
  points: {
    getBalance: () => ipcRenderer.invoke('points:getBalance'),
    getHistory: (page: number, limit: number) =>
      ipcRenderer.invoke('points:getHistory', page, limit),
    getTodaySummary: () => ipcRenderer.invoke('points:getTodaySummary'),
    getBalanceTrend: (days: number) => ipcRenderer.invoke('points:getBalanceTrend', days),
    getAppUsageBreakdown: (days: number) => ipcRenderer.invoke('points:getAppUsageBreakdown', days),
    getTaskCategoryBreakdown: () => ipcRenderer.invoke('points:getTaskCategoryBreakdown')
  },

  // Monitored Apps
  apps: {
    getAll: () => ipcRenderer.invoke('apps:getAll'),
    add: (data: any) => ipcRenderer.invoke('apps:add', data),
    update: (id: string, data: any) => ipcRenderer.invoke('apps:update', id, data),
    remove: (id: string) => ipcRenderer.invoke('apps:remove', id),
    detectRunning: () => ipcRenderer.invoke('apps:detectRunning'),
    getInstalled: () => ipcRenderer.invoke('apps:getInstalled')
  },

  // Usage Logs
  usage: {
    getToday: () => ipcRenderer.invoke('usage:getToday')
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

  // Shell actions
  shell: {
    openPath: (path: string) => ipcRenderer.invoke('shell:openPath', path),
    openExternal: (url: string) => ipcRenderer.invoke('shell:openExternal', url)
  },

  // Loans
  loans: {
    getActive: () => ipcRenderer.invoke('loans:getActive'),
    take: (amount: number) => ipcRenderer.invoke('loans:take', amount),
    repay: (id: string, amount: number) => ipcRenderer.invoke('loans:repay', id, amount)
  },

  // Real-time Event Subscriptions
  on: (channel: string, callback: (...args: any[]) => void) => {
    const allowed = [
      'points:updated',
      'app:blocked',
      'monitor:status',
      'loans:updated',
      'apps:installedUpdated'
    ]
    if (allowed.includes(channel)) {
      const wrapper = (_event: any, ...args: any[]) => callback(...args)
      
      if (!listenersMap.has(channel)) {
        listenersMap.set(channel, new Map())
      }
      listenersMap.get(channel)!.set(callback, wrapper)
      
      ipcRenderer.on(channel, wrapper)
    }
  },

  removeListener: (channel: string, callback?: (...args: any[]) => void) => {
    if (callback) {
      const channelMap = listenersMap.get(channel)
      if (channelMap && channelMap.has(callback)) {
        const wrapper = channelMap.get(callback)
        if (wrapper) {
          ipcRenderer.removeListener(channel, wrapper)
          channelMap.delete(callback)
        }
      }
    } else {
      const channelMap = listenersMap.get(channel)
      if (channelMap) {
        for (const wrapper of channelMap.values()) {
          ipcRenderer.removeListener(channel, wrapper)
        }
        listenersMap.delete(channel)
      }
      ipcRenderer.removeAllListeners(channel)
    }
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.api = api
}
