# Phase 7: UI Components & Page Design

This phase covers building the custom frameless window wrapper, UI layouts, pages, and interactive popup modals for the application frontend.

---

## 1. Window Wrapper (Sidebar & Custom Header)

### 1.1. Sidebar Component (`src/renderer/src/components/layout/Sidebar.tsx`)

Create the Sidebar panel to navigate between sections and display live points.

```tsx
import React from 'react'
import { useUiStore, AppPages } from '../../stores/uiStore'
import { usePointsStore } from '../../stores/pointsStore'

export const Sidebar: React.FC = () => {
  const { currentPage, navigate, isSidebarCollapsed, toggleSidebar } = useUiStore()
  const { balance } = usePointsStore()

  const navItems: { page: AppPages; label: string; icon: string }[] = [
    { page: 'dashboard', label: 'Dashboard', icon: '📊' },
    { page: 'tasks', label: 'Tasks Vault', icon: '✅' },
    { page: 'apps', label: 'Monitored Apps', icon: '🛡️' },
    { page: 'history', label: 'Ledger History', icon: '📜' },
    { page: 'settings', label: 'Settings', icon: '⚙️' }
  ]

  return (
    <div
      className={`glass-panel`}
      style={{
        width: isSidebarCollapsed ? '70px' : 'var(--sidebar-width)',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width var(--transition-base)',
        padding: 'var(--space-4) var(--space-3)',
        borderRight: '1px solid var(--color-border)',
        position: 'relative'
      }}
    >
      {/* Brand Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-3)',
          marginBottom: 'var(--space-8)',
          paddingLeft: 'var(--space-2)'
        }}
      >
        <span style={{ fontSize: '1.5rem', filter: 'drop-shadow(var(--shadow-glow-primary))' }}>
          ⌛
        </span>
        {!isSidebarCollapsed && (
          <h2
            style={{
              fontSize: 'var(--font-size-xl)',
              fontWeight: 800,
              background: 'var(--gradient-primary)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            Time Vault
          </h2>
        )}
      </div>

      {/* Nav Actions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', flex: 1 }}>
        {navItems.map((item) => (
          <button
            key={item.page}
            onClick={() => navigate(item.page)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-4)',
              padding: 'var(--space-3) var(--space-4)',
              background: currentPage === item.page ? 'var(--gradient-primary)' : 'transparent',
              color: currentPage === item.page ? '#fff' : 'var(--color-text-secondary)',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: 'var(--font-size-sm)',
              textAlign: 'left',
              transition: 'all var(--transition-fast)'
            }}
          >
            <span style={{ fontSize: '1.2rem' }}>{item.icon}</span>
            {!isSidebarCollapsed && <span>{item.label}</span>}
          </button>
        ))}
      </div>

      {/* Points Meter */}
      <div
        className="glass-panel animate-float"
        style={{
          padding: 'var(--space-4)',
          borderRadius: 'var(--radius-lg)',
          marginTop: 'auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: isSidebarCollapsed ? 'center' : 'flex-start',
          gap: 'var(--space-1)',
          borderColor: 'var(--color-border-accent)'
        }}
      >
        <span
          style={{
            fontSize: 'var(--font-size-xs)',
            color: 'var(--color-text-muted)',
            fontWeight: 600
          }}
        >
          {isSidebarCollapsed ? 'PTS' : 'REMAINING TIME'}
        </span>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-1)' }}>
          <span
            style={{
              fontSize: isSidebarCollapsed ? 'var(--font-size-lg)' : 'var(--font-size-3xl)',
              fontWeight: 800,
              color: 'var(--color-accent-success)'
            }}
          >
            {balance}
          </span>
          {!isSidebarCollapsed && (
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
              pts
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
```

### 1.2. Header Component (`src/renderer/src/components/layout/Header.tsx`)

Create the custom Header, allowing window movement and closing on frameless designs.

```tsx
import React from 'react'
import { useUiStore } from '../../stores/uiStore'

export const Header: React.FC = () => {
  const { currentPage } = useUiStore()

  const handleMinimize = () => window.api.window.minimize()
  const handleMaximize = () => window.api.window.maximize()
  const handleClose = () => window.api.window.close()

  return (
    <header
      style={{
        height: 'var(--header-height)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 var(--space-6)',
        borderBottom: '1px solid var(--color-border)',
        background: 'var(--color-bg-secondary)',
        // Makes entire header draggable except buttons
        WebkitAppRegion: 'drag' as any
      }}
    >
      <h1
        style={{
          fontSize: 'var(--font-size-lg)',
          fontWeight: 700,
          textTransform: 'capitalize'
        }}
      >
        {currentPage} Dashboard
      </h1>

      {/* Window Controls */}
      <div style={{ display: 'flex', gap: 'var(--space-2)', WebkitAppRegion: 'no-drag' as any }}>
        <button onClick={handleMinimize} style={winBtnStyle}>
          —
        </button>
        <button onClick={handleMaximize} style={winBtnStyle}>
          ⛶
        </button>
        <button
          onClick={handleClose}
          style={{ ...winBtnStyle, hoverColor: 'var(--color-accent-danger)' }}
        >
          ✕
        </button>
      </div>
    </header>
  )
}

const winBtnStyle: React.CSSProperties & { hoverColor?: string } = {
  background: 'transparent',
  border: 'none',
  color: 'var(--color-text-secondary)',
  width: '32px',
  height: '32px',
  borderRadius: 'var(--radius-sm)',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 'var(--font-size-sm)',
  transition: 'all var(--transition-fast)'
}
```

### 1.3. MainLayout Wrapper (`src/renderer/src/components/layout/MainLayout.tsx`)

Combines Sidebar and Header around a scrolling container.

```tsx
import React from 'react'
import { Sidebar } from './Sidebar'
import { Header } from './Header'

export const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
        <Header />
        <main
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: 'var(--space-6)',
            background: 'var(--color-bg-primary)'
          }}
        >
          {children}
        </main>
      </div>
    </div>
  )
}
```

---

## 2. Page Components

### 2.1. Dashboard Page (`src/renderer/src/pages/DashboardPage.tsx`)

Create the core metrics page.

```tsx
import React, { useEffect } from 'react'
import { usePointsStore } from '../../stores/pointsStore'
import { useTaskStore } from '../../stores/taskStore'

export const DashboardPage: React.FC = () => {
  const { balance, todayEarned, todaySpent, fetchTodaySummary } = usePointsStore()
  const { tasks, fetchTasks } = useTaskStore()

  useEffect(() => {
    fetchTodaySummary()
    fetchTasks({ status: 'pending' })
  }, [])

  const pendingTasks = tasks.filter((t) => t.status === 'pending')

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}
      className="animate-fade"
    >
      {/* Metrics Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 'var(--space-4)'
        }}
      >
        <div
          className="glass-panel"
          style={{ padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)' }}
        >
          <h4 style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-xs)' }}>
            REMAINING VAULT CREDITS
          </h4>
          <p
            style={{
              fontSize: 'var(--font-size-3xl)',
              fontWeight: 800,
              color: 'var(--color-accent-primary-light)',
              margin: 'var(--space-2) 0'
            }}
          >
            {balance} pts
          </p>
        </div>

        <div
          className="glass-panel"
          style={{ padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)' }}
        >
          <h4 style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-xs)' }}>
            EARNED TODAY
          </h4>
          <p
            style={{
              fontSize: 'var(--font-size-3xl)',
              fontWeight: 800,
              color: 'var(--color-accent-success)',
              margin: 'var(--space-2) 0'
            }}
          >
            +{todayEarned} pts
          </p>
        </div>

        <div
          className="glass-panel"
          style={{ padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)' }}
        >
          <h4 style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-xs)' }}>
            SPENT TODAY
          </h4>
          <p
            style={{
              fontSize: 'var(--font-size-3xl)',
              fontWeight: 800,
              color: 'var(--color-accent-danger)',
              margin: 'var(--space-2) 0'
            }}
          >
            -{todaySpent} pts
          </p>
        </div>

        <div
          className="glass-panel"
          style={{ padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)' }}
        >
          <h4 style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-xs)' }}>
            PENDING TASKS
          </h4>
          <p
            style={{
              fontSize: 'var(--font-size-3xl)',
              fontWeight: 800,
              color: 'var(--color-accent-warning)',
              margin: 'var(--space-2) 0'
            }}
          >
            {pendingTasks.length}
          </p>
        </div>
      </div>

      {/* Task Summary List */}
      <div
        className="glass-panel"
        style={{ padding: 'var(--space-6)', borderRadius: 'var(--radius-lg)' }}
      >
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-lg)' }}>
          Pending Queue
        </h3>
        {pendingTasks.length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)' }}>
            No pending tasks left. Go take a break!
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {pendingTasks.slice(0, 4).map((task) => (
              <div
                key={task.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: 'var(--space-3) var(--space-4)',
                  background: 'var(--color-bg-secondary)',
                  borderRadius: 'var(--radius-md)'
                }}
              >
                <div>
                  <h4 style={{ fontSize: 'var(--font-size-sm)' }}>{task.title}</h4>
                  <span
                    style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}
                  >
                    {task.category}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <span
                    style={{
                      color: 'var(--color-accent-success)',
                      fontSize: 'var(--font-size-sm)',
                      fontWeight: 600
                    }}
                  >
                    +{task.pointsReward} XP
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
```

### 2.2. Tasks Vault Page (`src/renderer/src/pages/TasksPage.tsx`)

Build the Task Manager checklist interface.

```tsx
import React, { useEffect, useState } from 'react'
import { useTaskStore } from '../../stores/taskStore'

export const TasksPage: React.FC = () => {
  const { tasks, fetchTasks, createTask, completeTask, deleteTask } = useTaskStore()
  const [newTitle, setNewTitle] = useState('')
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard' | 'epic'>('medium')
  const [category, setCategory] = useState('work')

  useEffect(() => {
    fetchTasks()
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    createTask(newTitle, { difficulty, category })
    setNewTitle('')
  }

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}
      className="animate-fade"
    >
      {/* Create Task Form */}
      <form
        onSubmit={handleSubmit}
        className="glass-panel"
        style={{
          padding: 'var(--space-5)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          gap: 'var(--space-3)',
          flexWrap: 'wrap'
        }}
      >
        <input
          type="text"
          className="input-field"
          style={{ flex: 1, minWidth: '200px' }}
          placeholder="Declare a new task..."
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <select
          className="input-field"
          style={{ width: '120px' }}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="work">🖥️ Work</option>
          <option value="study">📚 Study</option>
          <option value="health">💪 Health</option>
          <option value="personal">🏠 Personal</option>
        </select>
        <select
          className="input-field"
          style={{ width: '120px' }}
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as any)}
        >
          <option value="easy">🟢 Easy</option>
          <option value="medium">🟡 Medium</option>
          <option value="hard">🟠 Hard</option>
          <option value="epic">🔴 Epic</option>
        </select>
        <button type="submit" className="btn btn-primary">
          Commit Task
        </button>
      </form>

      {/* Task List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {tasks
          .filter((t) => t.status !== 'archived')
          .map((task) => (
            <div
              key={task.id}
              className="glass-panel"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: 'var(--space-4) var(--space-5)',
                borderRadius: 'var(--radius-lg)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                <input
                  type="checkbox"
                  checked={task.status === 'completed'}
                  disabled={task.status === 'completed'}
                  onChange={() => completeTask(task.id)}
                  style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                />
                <div>
                  <h3
                    style={{
                      fontSize: 'var(--font-size-base)',
                      textDecoration: task.status === 'completed' ? 'line-through' : 'none',
                      color:
                        task.status === 'completed'
                          ? 'var(--color-text-muted)'
                          : 'var(--color-text-primary)'
                    }}
                  >
                    {task.title}
                  </h3>
                  <span
                    style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}
                  >
                    {task.category} • {task.difficulty}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                <span style={{ color: 'var(--color-accent-success)', fontWeight: 600 }}>
                  +{task.pointsReward} pts
                </span>
                <button
                  onClick={() => deleteTask(task.id)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '1.2rem'
                  }}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  )
}
```

### 2.3. Apps Management Page (`src/renderer/src/pages/AppsPage.tsx`)

Build the App Monitor registration page.

```tsx
import React, { useEffect, useState } from 'react'
import { useAppStore } from '../../stores/appStore'

export const AppsPage: React.FC = () => {
  const {
    apps,
    runningSystemProcesses,
    fetchApps,
    addApp,
    removeApp,
    updateApp,
    scanRunningProcesses
  } = useAppStore()
  const [name, setName] = useState('')
  const [procName, setProcName] = useState('')
  const [cost, setCost] = useState(1)

  useEffect(() => {
    fetchApps()
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !procName.trim()) return
    addApp(name, procName, { pointsPerMinute: cost })
    setName('')
    setProcName('')
  }

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}
      className="animate-fade"
    >
      {/* Add App Form */}
      <form
        onSubmit={handleSubmit}
        className="glass-panel"
        style={{
          padding: 'var(--space-5)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          gap: 'var(--space-3)',
          flexWrap: 'wrap'
        }}
      >
        <input
          type="text"
          className="input-field"
          style={{ flex: 1 }}
          placeholder="App Name (e.g. Chrome)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="text"
          className="input-field"
          style={{ flex: 1 }}
          placeholder="Process Name (e.g. chrome.exe)"
          value={procName}
          onChange={(e) => setProcName(e.target.value)}
        />
        <input
          type="number"
          className="input-field"
          style={{ width: '80px' }}
          min={1}
          value={cost}
          onChange={(e) => setCost(parseInt(e.target.value))}
        />
        <button type="submit" className="btn btn-primary">
          Track App
        </button>
      </form>

      {/* Monitored App Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 'var(--space-4)'
        }}
      >
        {apps.map((app) => (
          <div
            key={app.id}
            className="glass-panel"
            style={{
              padding: 'var(--space-5)',
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-3)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3>{app.name}</h3>
                <code style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                  {app.processName}
                </code>
              </div>
              <button
                onClick={() => removeApp(app.id)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 'var(--font-size-sm)'
              }}
            >
              <span>Deduction Rate:</span>
              <span style={{ fontWeight: 600, color: 'var(--color-accent-danger)' }}>
                {app.pointsPerMinute} pt/min
              </span>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <button
                onClick={() => updateApp(app.id, { isTracked: app.isTracked === 1 ? 0 : 1 })}
                className="btn btn-ghost"
                style={{ flex: 1 }}
              >
                {app.isTracked === 1 ? 'Pause Tracking' : 'Resume Tracking'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
```

### 2.4. History Page (`src/renderer/src/pages/HistoryPage.tsx`)

Build the Transaction Ledger timeline view.

```tsx
import React, { useEffect, useState } from 'react'
import { usePointsStore } from '../../stores/pointsStore'

export const HistoryPage: React.FC = () => {
  const { history, historyCount, fetchHistory, isLoading } = usePointsStore()
  const [page, setPage] = useState(1)

  useEffect(() => {
    fetchHistory(page, 10)
  }, [page])

  return (
    <div
      className="glass-panel animate-fade"
      style={{
        padding: 'var(--space-6)',
        borderRadius: 'var(--radius-lg)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-4)'
      }}
    >
      <h3>Ledger Audit History</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr
            style={{
              borderBottom: '1px solid var(--color-border)',
              color: 'var(--color-text-muted)'
            }}
          >
            <th style={{ padding: 'var(--space-3) 0' }}>Reason</th>
            <th>Type</th>
            <th>Value</th>
            <th>Logged Date</th>
          </tr>
        </thead>
        <tbody>
          {history.map((entry) => (
            <tr key={entry.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
              <td style={{ padding: 'var(--space-3) 0' }}>{entry.reason.replace('_', ' ')}</td>
              <td>{entry.amount > 0 ? '🏆 Earned' : '⏳ Spent'}</td>
              <td
                style={{
                  color:
                    entry.amount > 0 ? 'var(--color-accent-success)' : 'var(--color-accent-danger)',
                  fontWeight: 600
                }}
              >
                {entry.amount > 0 ? `+${entry.amount}` : entry.amount} pts
              </td>
              <td style={{ color: 'var(--color-text-muted)' }}>
                {new Date(entry.createdAt).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination Controls */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 'var(--space-4)',
          alignItems: 'center'
        }}
      >
        <button disabled={page === 1} onClick={() => setPage(page - 1)} className="btn btn-ghost">
          Prev
        </button>
        <span>
          Page {page} of {Math.max(1, Math.ceil(historyCount / 10))}
        </span>
        <button
          disabled={page >= Math.ceil(historyCount / 10)}
          onClick={() => setPage(page + 1)}
          className="btn btn-ghost"
        >
          Next
        </button>
      </div>
    </div>
  )
}
```

### 2.5. Settings Page (`src/renderer/src/pages/SettingsPage.tsx`)

Build settings tuning.

```tsx
import React, { useEffect, useState } from 'react'

export const SettingsPage: React.FC = () => {
  const [warningThreshold, setWarningThreshold] = useState('5')

  useEffect(() => {
    window.api.settings.get('blocker.warning_threshold_points').then((val) => {
      if (val) setWarningThreshold(val)
    })
  }, [])

  const handleSave = async () => {
    await window.api.settings.set('blocker.warning_threshold_points', warningThreshold)
    alert('Settings saved successfully!')
  }

  return (
    <div
      className="glass-panel animate-fade"
      style={{
        padding: 'var(--space-6)',
        borderRadius: 'var(--radius-lg)',
        maxWidth: '500px',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-4)'
      }}
    >
      <h3>System Settings</h3>
      <div>
        <label
          style={{
            display: 'block',
            marginBottom: 'var(--space-2)',
            fontSize: 'var(--font-size-sm)',
            color: 'var(--color-text-secondary)'
          }}
        >
          Low Points Warning Threshold (minutes):
        </label>
        <input
          type="number"
          className="input-field"
          value={warningThreshold}
          onChange={(e) => setWarningThreshold(e.target.value)}
        />
      </div>
      <button onClick={handleSave} className="btn btn-primary">
        Save Configuration
      </button>
    </div>
  )
}
```

---

## 3. UI State Assembly

Replace the layout assembly logic in `src/renderer/src/App.tsx` to handle routing state.

```tsx
import React, { useEffect } from 'react'
import { MainLayout } from './components/layout/MainLayout'
import { useUiStore } from './stores/uiStore'
import { usePointsStore } from './stores/pointsStore'
import { DashboardPage } from './pages/DashboardPage'
import { TasksPage } from './pages/TasksPage'
import { AppsPage } from './pages/AppsPage'
import { HistoryPage } from './pages/HistoryPage'
import { SettingsPage } from './pages/SettingsPage'

const App: React.FC = () => {
  const { currentPage } = useUiStore()
  const { fetchBalance, subscribeToUpdates } = usePointsStore()

  useEffect(() => {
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
```

---

## 4. Verification

1. Run `npm run dev` to verify the frontend UI works correctly.
2. Confirm clicking the Sidebar menu items navigates pages correctly.
3. Test layout window control actions: minimize, maximize, close.
