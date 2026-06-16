import React, { useState } from 'react'
import { useUiStore } from '../../stores/uiStore'
import { translations } from '../../utils/translations'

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
    color: hoveredBtn === btnName && isClose ? '#fff' : 'var(--color-text-secondary)',
    width: '32px',
    height: '32px',
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 'var(--font-size-sm)',
    transition: 'all var(--transition-fast)'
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
          borderBottom: '1px solid var(--color-border)',
          background: 'var(--color-bg-secondary)',
          WebkitAppRegion: 'drag'
        } as any
      }
    >
      <h1
        style={{
          fontSize: 'var(--font-size-lg)',
          fontWeight: 700
        }}
      >
        {getPageTitle()}
      </h1>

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
    </header>
  )
}
