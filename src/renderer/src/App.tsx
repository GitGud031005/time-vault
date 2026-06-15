import React, { useEffect } from 'react'
import { MainLayout } from './components/layout/MainLayout'
import { useUiStore } from './stores/uiStore'
import { usePointsStore } from './stores/pointsStore'
import { DashboardPage } from './pages/DashboardPage'
import { TasksPage } from './pages/TasksPage'
import { AppsPage } from './pages/AppsPage'
import { HistoryPage } from './pages/HistoryPage'
import { SettingsPage } from './pages/SettingsPage'

function App(): React.JSX.Element {
  const { currentPage, initializeSettings } = useUiStore()
  const { fetchBalance, subscribeToUpdates } = usePointsStore()

  useEffect(() => {
    initializeSettings()
    fetchBalance()
    const unsubscribe = subscribeToUpdates()
    return () => unsubscribe()
  }, [])

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage />
      case 'tasks':
        return <TasksPage />
      case 'apps':
        return <AppsPage />
      case 'history':
        return <HistoryPage />
      case 'settings':
        return <SettingsPage />
      default:
        return <DashboardPage />
    }
  }

  return <MainLayout>{renderPage()}</MainLayout>
}

export default App
