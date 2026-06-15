import React, { useEffect, useState } from 'react'

export const SettingsPage: React.FC = () => {
  const [warningThreshold, setWarningThreshold] = useState('5')

  useEffect(() => {
    window.api.settings.get('blocker.warning_threshold_points').then(val => {
      if (val) setWarningThreshold(val)
    })
  }, [])

  const handleSave = async () => {
    await window.api.settings.set('blocker.warning_threshold_points', warningThreshold)
    alert('Settings saved successfully!')
  }

  return (
    <div className="glass-panel animate-fade" style={{ padding: 'var(--space-6)', borderRadius: 'var(--radius-lg)', maxWidth: '500px', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <h3>System Settings</h3>
      <div>
        <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
          Low Points Warning Threshold (minutes):
        </label>
        <input
          type="number"
          className="input-field"
          value={warningThreshold}
          onChange={e => setWarningThreshold(e.target.value)}
        />
      </div>
      <button onClick={handleSave} className="btn btn-primary">Save Configuration</button>
    </div>
  )
}
