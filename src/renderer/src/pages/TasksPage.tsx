import React, { useEffect, useState } from 'react'
import { useTaskStore } from '../stores/taskStore'

export const TasksPage: React.FC = () => {
  const { tasks, fetchTasks, createTask, completeTask, deleteTask } = useTaskStore()
  const [newTitle, setNewTitle] = useState('')
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard' | 'epic'>('medium')
  const [category, setCategory] = useState<'work' | 'study' | 'health' | 'personal' | 'general'>('work')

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }} className="animate-fade">
      {/* Create Task Form */}
      <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)', display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
        <input
          type="text"
          className="input-field"
          style={{ flex: 1, minWidth: '200px' }}
          placeholder="Declare a new task..."
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <select className="input-field" style={{ width: '120px' }} value={category} onChange={e => setCategory(e.target.value as any)}>
          <option value="work">🖥️ Work</option>
          <option value="study">📚 Study</option>
          <option value="health">💪 Health</option>
          <option value="personal">🏠 Personal</option>
        </select>
        <select className="input-field" style={{ width: '120px' }} value={difficulty} onChange={e => setDifficulty(e.target.value as any)}>
          <option value="easy">🟢 Easy</option>
          <option value="medium">🟡 Medium</option>
          <option value="hard">🟠 Hard</option>
          <option value="epic">🔴 Epic</option>
        </select>
        <button type="submit" className="btn btn-primary">Commit Task</button>
      </form>

      {/* Task List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {tasks.filter(t => t.status !== 'archived').map(task => (
          <div key={task.id} className="glass-panel" style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: 'var(--space-4) var(--space-5)',
            borderRadius: 'var(--radius-lg)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
              <input
                type="checkbox"
                checked={task.status === 'completed'}
                disabled={task.status === 'completed'}
                onChange={() => completeTask(task.id)}
                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
              />
              <div>
                <h3 style={{
                  fontSize: 'var(--font-size-base)',
                  textDecoration: task.status === 'completed' ? 'line-through' : 'none',
                  color: task.status === 'completed' ? 'var(--color-text-muted)' : 'var(--color-text-primary)'
                }}>{task.title}</h3>
                <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>{task.category} • {task.difficulty}</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
              <span style={{ color: 'var(--color-accent-success)', fontWeight: 600 }}>+{task.pointsReward} pts</span>
              <button onClick={() => deleteTask(task.id)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>🗑️</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
