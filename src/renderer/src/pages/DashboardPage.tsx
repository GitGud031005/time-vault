import React, { useEffect } from 'react'
import { usePointsStore } from '../stores/pointsStore'
import { useTaskStore } from '../stores/taskStore'

export const DashboardPage: React.FC = () => {
  const { balance, todayEarned, todaySpent, fetchTodaySummary } = usePointsStore()
  const { tasks, fetchTasks } = useTaskStore()

  useEffect(() => {
    fetchTodaySummary()
    fetchTasks({ status: 'pending' })
  }, [])

  const pendingTasks = tasks.filter(t => t.status === 'pending')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }} className="animate-fade">
      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-4)' }}>
        <div className="glass-panel" style={{ padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)' }}>
          <h4 style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-xs)' }}>REMAINING VAULT CREDITS</h4>
          <p style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-accent-primary-light)', margin: 'var(--space-2) 0' }}>
            {balance} pts
          </p>
        </div>
        
        <div className="glass-panel" style={{ padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)' }}>
          <h4 style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-xs)' }}>EARNED TODAY</h4>
          <p style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-accent-success)', margin: 'var(--space-2) 0' }}>
            +{todayEarned} pts
          </p>
        </div>

        <div className="glass-panel" style={{ padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)' }}>
          <h4 style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-xs)' }}>SPENT TODAY</h4>
          <p style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-accent-danger)', margin: 'var(--space-2) 0' }}>
            -{todaySpent} pts
          </p>
        </div>

        <div className="glass-panel" style={{ padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)' }}>
          <h4 style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-xs)' }}>PENDING TASKS</h4>
          <p style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-accent-warning)', margin: 'var(--space-2) 0' }}>
            {pendingTasks.length}
          </p>
        </div>
      </div>

      {/* Task Summary List */}
      <div className="glass-panel" style={{ padding: 'var(--space-6)', borderRadius: 'var(--radius-lg)' }}>
        <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-lg)' }}>Pending Queue</h3>
        {pendingTasks.length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)' }}>No pending tasks left. Go take a break!</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {pendingTasks.slice(0, 4).map(task => (
              <div key={task.id} style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: 'var(--space-3) var(--space-4)',
                background: 'var(--color-bg-secondary)',
                borderRadius: 'var(--radius-md)'
              }}>
                <div>
                  <h4 style={{ fontSize: 'var(--font-size-sm)' }}>{task.title}</h4>
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>{task.category}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <span style={{ color: 'var(--color-accent-success)', fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>+{task.pointsReward} XP</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
