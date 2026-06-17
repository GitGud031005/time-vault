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
      window.api.removeListener('points:updated', updateHandler)
    }
  }
}))
