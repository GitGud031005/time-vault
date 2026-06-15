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
