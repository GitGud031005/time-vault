import React from 'react'
import { useUiStore, AppPages } from '../../stores/uiStore'
import { usePointsStore } from '../../stores/pointsStore'
import { translations } from '../../utils/translations'

export const Sidebar: React.FC = () => {
  const { currentPage, navigate, isSidebarCollapsed, language } = useUiStore()
  const { balance } = usePointsStore()
  const t = translations[language]

  const navItems: { page: AppPages; label: string; icon: string }[] = [
    { page: 'dashboard', label: t.dashboard, icon: '📊' },
    { page: 'tasks', label: t.tasks, icon: '✅' },
    { page: 'apps', label: t.apps, icon: '🛡️' },
    { page: 'history', label: t.history, icon: '📜' },
    { page: 'settings', label: t.settings, icon: '⚙️' }
  ]

  return (
    <div className={`glass-panel`} style={{
      width: isSidebarCollapsed ? '70px' : 'var(--sidebar-width)',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      transition: 'width var(--transition-base)',
      padding: 'var(--space-4) var(--space-3)',
      borderRight: '1px solid var(--color-border)',
      position: 'relative'
    }}>
      {/* Brand Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-3)',
        marginBottom: 'var(--space-8)',
        paddingLeft: 'var(--space-2)'
      }}>
        <span style={{ fontSize: '1.5rem', filter: 'drop-shadow(var(--shadow-glow-primary))' }}>⌛</span>
        {!isSidebarCollapsed && (
          <h2 style={{
            fontSize: 'var(--font-size-xl)',
            fontWeight: 800,
            background: 'var(--gradient-primary)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>Time Vault</h2>
        )}
      </div>

      {/* Nav Actions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', flex: 1 }}>
        {navItems.map((item) => (
          <button
            key={item.page}
            onClick={() => navigate(item.page)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-4)',
              padding: 'var(--space-3) var(--space-4)',
              background: currentPage === item.page ? 'var(--gradient-primary)' : 'transparent',
              color: currentPage === item.page ? '#fff' : 'var(--color-text-secondary)',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: 'var(--font-size-sm)',
              textAlign: 'left',
              transition: 'all var(--transition-fast)'
            }}
          >
            <span style={{ fontSize: '1.2rem' }}>{item.icon}</span>
            {!isSidebarCollapsed && <span>{item.label}</span>}
          </button>
        ))}
      </div>

      {/* Points Meter */}
      <div className="glass-panel animate-float" style={{
        padding: 'var(--space-4)',
        borderRadius: 'var(--radius-lg)',
        marginTop: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: isSidebarCollapsed ? 'center' : 'flex-start',
        gap: 'var(--space-1)',
        borderColor: 'var(--color-border-accent)'
      }}>
        <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', fontWeight: 600, textAlign: 'center', width: '100%' }}>
          {isSidebarCollapsed ? (language === 'en' ? 'PTS' : 'ĐIỂM') : t.remainingTime}
        </span>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-1)', justifyContent: 'center', width: '100%' }}>
          <span style={{
            fontSize: isSidebarCollapsed ? 'var(--font-size-lg)' : 'var(--font-size-3xl)',
            fontWeight: 800,
            color: 'var(--color-accent-success)'
          }}>{balance}</span>
          {!isSidebarCollapsed && <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>{t.points}</span>}
        </div>
      </div>
    </div>
  )
}
