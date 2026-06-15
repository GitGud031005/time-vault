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
