import React, { useEffect, useState } from 'react'
import { useAppStore } from '../stores/appStore'
import { useUiStore } from '../stores/uiStore'
import { translations } from '../utils/translations'

export const AppsPage: React.FC = () => {
  const { apps, fetchApps, addApp, removeApp, updateApp } = useAppStore()
  const { language } = useUiStore()
  const t = translations[language]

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }} className="animate-fade">
      {/* Add App Form */}
      <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)', display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
        <input type="text" className="input-field" style={{ flex: 1 }} placeholder={t.appNamePlaceholder} value={name} onChange={e => setName(e.target.value)} />
        <input type="text" className="input-field" style={{ flex: 1 }} placeholder={t.processNamePlaceholder} value={procName} onChange={e => setProcName(e.target.value)} />
        <input type="number" className="input-field" style={{ width: '80px' }} min={1} value={cost} onChange={e => setCost(parseInt(e.target.value))} />
        <button type="submit" className="btn btn-primary">{t.trackApp}</button>
      </form>

      {/* Monitored App Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--space-4)' }}>
        {apps.map(app => (
          <div key={app.id} className="glass-panel" style={{ padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3>{app.name}</h3>
                <code style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>{app.processName}</code>
              </div>
              <button onClick={() => removeApp(app.id)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>✕</button>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--font-size-sm)' }}>
              <span>{t.deductionRate}</span>
              <span style={{ fontWeight: 600, color: 'var(--color-accent-danger)' }}>{app.pointsPerMinute} {t.ptsPerMin}</span>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <button
                onClick={() => updateApp(app.id, { isTracked: app.isTracked === 1 ? 0 : 1 })}
                className="btn btn-ghost"
                style={{ flex: 1 }}
              >
                {app.isTracked === 1 ? t.pauseTracking : t.resumeTracking}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
