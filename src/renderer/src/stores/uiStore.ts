import { create } from 'zustand'

export type AppPages = 'dashboard' | 'tasks' | 'apps' | 'history' | 'settings'

interface UiState {
  currentPage: AppPages
  isSidebarCollapsed: boolean
  isCreateTaskOpen: boolean
  isAddAppOpen: boolean
  language: 'en' | 'vi'
  theme: 'dark' | 'light'
  
  navigate: (page: AppPages) => void
  toggleSidebar: () => void
  setCreateTaskOpen: (open: boolean) => void
  setAddAppOpen: (open: boolean) => void
  setLanguage: (lang: 'en' | 'vi') => Promise<void>
  setTheme: (theme: 'dark' | 'light') => Promise<void>
  initializeSettings: () => Promise<void>
}

export const useUiStore = create<UiState>((set) => ({
  currentPage: 'dashboard',
  isSidebarCollapsed: false,
  isCreateTaskOpen: false,
  isAddAppOpen: false,
  language: 'en',
  theme: 'dark',

  navigate: (page) => set({ currentPage: page }),
  toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
  setCreateTaskOpen: (open) => set({ isCreateTaskOpen: open }),
  setAddAppOpen: (open) => set({ isAddAppOpen: open }),
  
  setLanguage: async (lang) => {
    await window.api.settings.set('ui.language', lang)
    set({ language: lang })
  },
  
  setTheme: async (theme) => {
    await window.api.settings.set('ui.theme', theme)
    set({ theme })
    
    // Apply class to body for CSS variable overrides
    if (theme === 'light') {
      document.body.classList.add('light-theme')
    } else {
      document.body.classList.remove('light-theme')
    }
  },

  initializeSettings: async () => {
    const lang = await window.api.settings.get('ui.language')
    const theme = await window.api.settings.get('ui.theme')
    
    if (lang === 'en' || lang === 'vi') {
      set({ language: lang })
    }
    if (theme === 'dark' || theme === 'light') {
      set({ theme })
      if (theme === 'light') {
        document.body.classList.add('light-theme')
      } else {
        document.body.classList.remove('light-theme')
      }
    }
  }
}))
