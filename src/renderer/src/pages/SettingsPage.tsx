import React, { useEffect, useState } from 'react'
import { useUiStore } from '../stores/uiStore'
import { translations } from '../utils/translations'

export const SettingsPage: React.FC = () => {
  const { language, theme, setLanguage, setTheme } = useUiStore()
  const t = translations[language]

  const [warningThreshold, setWarningThreshold] = useState('5')

  useEffect(() => {
    window.api.settings.get('blocker.warning_threshold_points').then((val) => {
      if (val) setWarningThreshold(val)
    })
  }, [])

  const handleSave = async () => {
    await window.api.settings.set('blocker.warning_threshold_points', warningThreshold)
    alert(t.settingsSaved)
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
        gap: 'var(--space-5)'
      }}
    >
      <h3>{t.systemSettings}</h3>

      {/* Language Selection */}
      <div>
        <label
          style={{
            display: 'block',
            marginBottom: 'var(--space-2)',
            fontSize: 'var(--font-size-sm)',
            color: 'var(--color-text-secondary)'
          }}
        >
          {t.languageLabel}
        </label>
        <select
          className="input-field"
          value={language}
          onChange={(e) => setLanguage(e.target.value as any)}
        >
          <option value="en">{t.langEn}</option>
          <option value="vi">{t.langVi}</option>
        </select>
      </div>

      {/* Theme Selection */}
      <div>
        <label
          style={{
            display: 'block',
            marginBottom: 'var(--space-2)',
            fontSize: 'var(--font-size-sm)',
            color: 'var(--color-text-secondary)'
          }}
        >
          {t.themeLabel}
        </label>
        <select
          className="input-field"
          value={theme}
          onChange={(e) => setTheme(e.target.value as any)}
        >
          <option value="dark">{t.themeDark}</option>
          <option value="light">{t.themeLight}</option>
        </select>
      </div>

      {/* Warning Threshold */}
      <div>
        <label
          style={{
            display: 'block',
            marginBottom: 'var(--space-2)',
            fontSize: 'var(--font-size-sm)',
            color: 'var(--color-text-secondary)'
          }}
        >
          {t.warningLabel}
        </label>
        <input
          type="number"
          className="input-field"
          value={warningThreshold}
          onChange={(e) => setWarningThreshold(e.target.value)}
        />
      </div>

      <button
        onClick={handleSave}
        className="btn btn-primary"
        style={{ marginTop: 'var(--space-2)' }}
      >
        {t.saveBtn}
      </button>
    </div>
  )
}
