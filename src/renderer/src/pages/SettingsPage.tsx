import React, { useEffect, useState } from 'react'
import { useUiStore } from '../stores/uiStore'
import { translations } from '../utils/translations'

// Icons
const GlobeIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
)

const PaletteIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 14.7255 3.09032 17.1962 4.85857 19C5.03345 19.1749 5.099 19.4322 5.02407 19.6738C4.83852 20.2721 4.98188 20.9329 5.43223 21.3832C5.88258 21.8336 6.5434 21.9769 7.14173 21.7914C7.38334 21.7164 7.64062 21.782 7.8155 21.9569C9.62106 23.7624 12.0945 24.8586 14.8586 24.8586" />
    <circle cx="7.5" cy="10.5" r="1.5" fill="currentColor" />
    <circle cx="11.5" cy="7.5" r="1.5" fill="currentColor" />
    <circle cx="16.5" cy="9.5" r="1.5" fill="currentColor" />
    <circle cx="15.5" cy="14.5" r="1.5" fill="currentColor" />
  </svg>
)

const ShieldAlertIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
)

const CheckCircleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-success)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
)

const SaveIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" />
    <polyline points="7 3 7 8 15 8" />
  </svg>
)

export const SettingsPage: React.FC = () => {
  const { language, theme, setLanguage, setTheme } = useUiStore()
  const t = translations[language]

  const [warningThreshold, setWarningThreshold] = useState('5')
  const [showSavedFeedback, setShowSavedFeedback] = useState(false)

  useEffect(() => {
    window.api.settings.get('blocker.warning_threshold_points').then((val) => {
      if (val) setWarningThreshold(val)
    })
  }, [])

  const handleSave = async () => {
    await window.api.settings.set('blocker.warning_threshold_points', warningThreshold)
    setShowSavedFeedback(false)
    setTimeout(() => {
      setShowSavedFeedback(true)
    }, 50)
  }

  useEffect(() => {
    if (showSavedFeedback) {
      const timer = setTimeout(() => {
        setShowSavedFeedback(false)
      }, 3000)
      return () => clearTimeout(timer)
    }
    return undefined
  }, [showSavedFeedback])

  return (
    <div
      className="glass-card animate-fade"
      style={{
        padding: 'var(--space-6)',
        borderRadius: 'var(--radius-lg)',
        maxWidth: '600px',
        width: '100%',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-6)',
        position: 'relative',
        background: 'var(--color-bg-secondary)'
      }}
    >
      <h3 style={{ margin: 0, fontWeight: 700, fontSize: 'var(--font-size-lg)', borderBottom: '1px solid var(--color-border)', paddingBottom: 'var(--space-3)' }}>
        {t.systemSettings}
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
        {/* Language Selection */}
        <div style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'flex-start' }}>
          <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: 'var(--space-2)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <GlobeIcon />
          </div>
          <div style={{ flex: 1 }}>
            <label
              style={{
                display: 'block',
                marginBottom: 'var(--space-1)',
                fontSize: 'var(--font-size-sm)',
                fontWeight: 600,
                color: 'var(--color-text-primary)'
              }}
            >
              {t.languageLabel}
            </label>
            <p style={{ margin: '0 0 var(--space-2) 0', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
              {language === 'en' ? 'Select the language for the interface.' : 'Chọn ngôn ngữ hiển thị cho giao diện.'}
            </p>
            <select
              className="input-field"
              value={language}
              onChange={(e) => setLanguage(e.target.value as any)}
              style={{ maxWidth: '300px' }}
            >
              <option value="en">{t.langEn}</option>
              <option value="vi">{t.langVi}</option>
            </select>
          </div>
        </div>

        <div style={{ borderBottom: '1px solid var(--color-border)' }} />

        {/* Theme Selection */}
        <div style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'flex-start' }}>
          <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: 'var(--space-2)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <PaletteIcon />
          </div>
          <div style={{ flex: 1 }}>
            <label
              style={{
                display: 'block',
                marginBottom: 'var(--space-1)',
                fontSize: 'var(--font-size-sm)',
                fontWeight: 600,
                color: 'var(--color-text-primary)'
              }}
            >
              {t.themeLabel}
            </label>
            <p style={{ margin: '0 0 var(--space-2) 0', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
              {language === 'en' ? 'Choose visual appearance preference.' : 'Chọn tùy chọn giao diện hiển thị.'}
            </p>
            <select
              className="input-field"
              value={theme}
              onChange={(e) => setTheme(e.target.value as any)}
              style={{ maxWidth: '300px' }}
            >
              <option value="dark">{t.themeDark}</option>
              <option value="light">{t.themeLight}</option>
            </select>
          </div>
        </div>

        <div style={{ borderBottom: '1px solid var(--color-border)' }} />

        {/* Warning Threshold */}
        <div style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'flex-start' }}>
          <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: 'var(--space-2)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShieldAlertIcon />
          </div>
          <div style={{ flex: 1 }}>
            <label
              style={{
                display: 'block',
                marginBottom: 'var(--space-1)',
                fontSize: 'var(--font-size-sm)',
                fontWeight: 600,
                color: 'var(--color-text-primary)'
              }}
            >
              {t.warningLabel}
            </label>
            <p style={{ margin: '0 0 var(--space-2) 0', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
              {language === 'en' ? 'Points alert threshold before blocking app access.' : 'Ngưỡng cảnh báo điểm số trước khi khóa truy cập ứng dụng.'}
            </p>
            <input
              type="number"
              className="input-field"
              value={warningThreshold}
              onChange={(e) => setWarningThreshold(e.target.value)}
              style={{ maxWidth: '150px' }}
            />
          </div>
        </div>
      </div>

      <div style={{ borderBottom: '1px solid var(--color-border)', marginTop: 'var(--space-2)' }} />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
        <button
          onClick={handleSave}
          className="btn btn-primary"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            padding: 'var(--space-3) var(--space-6)',
            fontSize: 'var(--font-size-sm)'
          }}
        >
          <SaveIcon /> {t.saveBtn}
        </button>

        {showSavedFeedback && (
          <div
            className="animate-scale-in"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.2)',
              color: 'var(--color-accent-success)',
              padding: 'var(--space-2) var(--space-4)',
              borderRadius: 'var(--radius-md)',
              fontSize: 'var(--font-size-sm)',
              fontWeight: 600,
              boxShadow: '0 0 10px rgba(16, 185, 129, 0.05)'
            }}
          >
            <CheckCircleIcon />
            {t.settingsSaved}
          </div>
        )}
      </div>
    </div>
  )
}
