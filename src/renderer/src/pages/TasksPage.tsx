import React, { useEffect, useState } from 'react'
import { useTaskStore } from '../stores/taskStore'
import { useUiStore } from '../stores/uiStore'
import { translations } from '../utils/translations'

export const TasksPage: React.FC = () => {
  const { tasks, fetchTasks, createTask, completeTask, deleteTask } = useTaskStore()
  const { language } = useUiStore()
  const t = translations[language]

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

  const getLocalizedCategory = (cat: string) => {
    switch (cat) {
      case 'work': return t.categoryWork
      case 'study': return t.categoryStudy
      case 'health': return t.categoryHealth
      case 'personal': return t.categoryPersonal
      default: return cat
    }
  }

  const getLocalizedDifficulty = (diff: string) => {
    switch (diff) {
      case 'easy': return t.difficultyEasy
      case 'medium': return t.difficultyMedium
      case 'hard': return t.difficultyHard
      case 'epic': return t.difficultyEpic
      default: return diff
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }} className="animate-fade">
      {/* Create Task Form */}
      <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)', display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
        <input
          type="text"
          className="input-field"
          style={{ flex: 1, minWidth: '200px' }}
          placeholder={t.declareTask}
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <select className="input-field" style={{ width: '120px' }} value={category} onChange={e => setCategory(e.target.value as any)}>
          <option value="work">{t.categoryWork}</option>
          <option value="study">{t.categoryStudy}</option>
          <option value="health">{t.categoryHealth}</option>
          <option value="personal">{t.categoryPersonal}</option>
        </select>
        <select className="input-field" style={{ width: '120px' }} value={difficulty} onChange={e => setDifficulty(e.target.value as any)}>
          <option value="easy">{t.difficultyEasy}</option>
          <option value="medium">{t.difficultyMedium}</option>
          <option value="hard">{t.difficultyHard}</option>
          <option value="epic">{t.difficultyEpic}</option>
        </select>
        <button type="submit" className="btn btn-primary">{t.commitTask}</button>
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
                <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                  {getLocalizedCategory(task.category)} • {getLocalizedDifficulty(task.difficulty)}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
              <span style={{ color: 'var(--color-accent-success)', fontWeight: 600 }}>+{task.pointsReward} {t.pointsVal}</span>
              <button onClick={() => deleteTask(task.id)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>🗑️</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
