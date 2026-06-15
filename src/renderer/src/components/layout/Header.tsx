import React, { useState } from 'react'
import { useUiStore } from '../../stores/uiStore'

export const Header: React.FC = () => {
  const { currentPage } = useUiStore()
  const [hoveredBtn, setHoveredBtn] = useState<string | null>(null)

  const handleMinimize = () => window.api.window.minimize()
  const handleMaximize = () => window.api.window.maximize()
  const handleClose = () => window.api.window.close()

  const getButtonStyle = (btnName: string, isClose = false): React.CSSProperties => ({
    background: hoveredBtn === btnName 
      ? (isClose ? 'var(--color-accent-danger)' : 'var(--color-bg-tertiary)') 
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
    <header style={{
      height: 'var(--header-height)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 var(--space-6)',
      borderBottom: '1px solid var(--color-border)',
      background: 'var(--color-bg-secondary)',
      WebkitAppRegion: 'drag'
    } as any}>
      <h1 style={{
        fontSize: 'var(--font-size-lg)',
        fontWeight: 700,
        textTransform: 'capitalize'
      }}>{currentPage} Dashboard</h1>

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
