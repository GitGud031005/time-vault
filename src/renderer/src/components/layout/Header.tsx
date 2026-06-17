import React, { useState } from 'react'
import { useUiStore } from '../../stores/uiStore'
import { translations } from '../../utils/translations'

const getPageIcon = (page: string) => {
  const props = { width: 18, height: 18, stroke: 'var(--color-accent-primary)', strokeWidth: 2.5, fill: 'none' }
  switch (page) {
    case 'dashboard':
      return (
        <svg viewBox="0 0 24 24" {...props}>
          <rect x="3" y="3" width="7" height="9" rx="1" />
          <rect x="14" y="3" width="7" height="5" rx="1" />
          <rect x="14" y="12" width="7" height="9" rx="1" />
          <rect x="3" y="16" width="7" height="5" rx="1" />
        </svg>
      )
    case 'tasks':
      return (
        <svg viewBox="0 0 24 24" {...props}>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      )
    case 'apps':
      return (
        <svg viewBox="0 0 24 24" {...props}>
          <rect x="5" y="2" width="14" height="20" rx="2" />
          <path d="M12 18h.01" />
        </svg>
      )
    case 'history':
      return (
        <svg viewBox="0 0 24 24" {...props}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
          <path d="M16 13H8" />
          <path d="M16 17H8" />
          <path d="M10 9H8" />
        </svg>
      )
    case 'settings':
      return (
        <svg viewBox="0 0 24 24" {...props}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1-2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      )
    default:
      return null
  }
}

export const Header: React.FC = () => {
  const { currentPage, language } = useUiStore()
  const [hoveredBtn, setHoveredBtn] = useState<string | null>(null)
  const t = translations[language]

  const handleMinimize = () => window.api.window.minimize()
  const handleMaximize = () => window.api.window.maximize()
  const handleClose = () => window.api.window.close()

  const getPageTitle = () => {
    switch (currentPage) {
      case 'dashboard':
        return t.dashboard
      case 'tasks':
        return t.tasks
      case 'apps':
        return t.apps
      case 'history':
        return t.history
      case 'settings':
        return t.settings
      default:
        return t.dashboard
    }
  }

  const getButtonStyle = (btnName: string, isClose = false): React.CSSProperties => ({
    background:
      hoveredBtn === btnName
        ? isClose
          ? 'var(--color-accent-danger)'
          : 'var(--color-bg-tertiary)'
        : 'transparent',
    border: 'none',
    color: hoveredBtn === btnName ? '#fff' : 'var(--color-text-secondary)',
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 'var(--font-size-sm)',
    transition: 'all var(--transition-fast)',
    boxShadow: hoveredBtn === btnName
      ? isClose
        ? '0 0 12px rgba(239, 68, 68, 0.4)'
        : '0 0 10px rgba(99, 102, 241, 0.15)'
      : 'none'
  })

  return (
    <header
      style={
        {
          height: 'var(--header-height)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 var(--space-6)',
          borderBottom: 'none',
          background: 'var(--color-bg-primary)',
          WebkitAppRegion: 'drag',
          position: 'relative'
        } as any
      }
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        {getPageIcon(currentPage)}
        <h1
          style={{
            fontSize: 'var(--font-size-lg)',
            fontWeight: 700
          }}
        >
          {getPageTitle()}
        </h1>
      </div>

      {/* Window Controls */}
      <div style={{ display: 'flex', gap: 'var(--space-2)', WebkitAppRegion: 'no-drag' } as any}>
        <button
          onMouseEnter={() => setHoveredBtn('min')}
          onMouseLeave={() => setHoveredBtn(null)}
          onClick={handleMinimize}
          style={getButtonStyle('min')}
        >
          —
        </button>
        <button
          onMouseEnter={() => setHoveredBtn('max')}
          onMouseLeave={() => setHoveredBtn(null)}
          onClick={handleMaximize}
          style={getButtonStyle('max')}
        >
          ⛶
        </button>
        <button
          onMouseEnter={() => setHoveredBtn('close')}
          onMouseLeave={() => setHoveredBtn(null)}
          onClick={handleClose}
          style={getButtonStyle('close', true)}
        >
          ✕
        </button>
      </div>

      {/* Subtle bottom gradient border */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '1px',
          background: 'linear-gradient(90deg, transparent, var(--color-border) 15%, var(--color-border) 85%, transparent)',
          pointerEvents: 'none'
        }}
      />
    </header>
  )
}
