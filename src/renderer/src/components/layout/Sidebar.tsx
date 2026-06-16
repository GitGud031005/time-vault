import React, { useEffect, useState } from 'react'
import { useUiStore, AppPages } from '../../stores/uiStore'
import { usePointsStore } from '../../stores/pointsStore'
import { translations } from '../../utils/translations'
import { Loan } from '../../types'

export const Sidebar: React.FC = () => {
  const { currentPage, navigate, isSidebarCollapsed, language } = useUiStore()
  const { balance } = usePointsStore()
  const t = translations[language]

  const [activeLoans, setActiveLoans] = useState<Loan[]>([])

  const fetchActiveLoans = async () => {
    try {
      const data = await window.api.loans.getActive()
      setActiveLoans(data || [])
    } catch (err) {
      console.error('Failed to fetch active loans in sidebar:', err)
    }
  }

  useEffect(() => {
    fetchActiveLoans()
    if (window.api.on) {
      window.api.on('loans:updated', fetchActiveLoans)
    }
    return () => {
      if (window.api.removeListener) {
        window.api.removeListener('loans:updated')
      }
    }
  }, [])

  const navItems: { page: AppPages; label: string; icon: string }[] = [
    { page: 'dashboard', label: t.dashboard, icon: '📊' },
    { page: 'tasks', label: t.tasks, icon: '✅' },
    { page: 'apps', label: t.apps, icon: '🛡️' },
    { page: 'history', label: t.history, icon: '📜' },
    { page: 'settings', label: t.settings, icon: '⚙️' }
  ]

  return (
    <div
      className={`glass-panel`}
      style={{
        width: isSidebarCollapsed ? '70px' : 'var(--sidebar-width)',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width var(--transition-base)',
        padding: 'var(--space-4) var(--space-3)',
        borderRight: '1px solid var(--color-border)',
        position: 'relative'
      }}
    >
      {/* Brand Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-3)',
          marginBottom: 'var(--space-8)',
          paddingLeft: 'var(--space-2)'
        }}
      >
        <span style={{ fontSize: '1.5rem', filter: 'drop-shadow(var(--shadow-glow-primary))' }}>
          ⌛
        </span>
        {!isSidebarCollapsed && (
          <h2
            style={{
              fontSize: 'var(--font-size-xl)',
              fontWeight: 800,
              background: 'var(--gradient-primary)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            Time Vault
          </h2>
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
      <div
        className="glass-panel animate-float"
        style={{
          padding: 'var(--space-4)',
          borderRadius: 'var(--radius-lg)',
          marginTop: 'auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: isSidebarCollapsed ? 'center' : 'flex-start',
          gap: 'var(--space-1)',
          borderColor: 'var(--color-border-accent)'
        }}
      >
        <span
          style={{
            fontSize: 'var(--font-size-xs)',
            color: 'var(--color-text-muted)',
            fontWeight: 600,
            textAlign: 'center',
            width: '100%'
          }}
        >
          {isSidebarCollapsed ? (language === 'en' ? 'PTS' : 'ĐIỂM') : t.remainingTime}
        </span>
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: 'var(--space-1)',
            justifyContent: 'center',
            width: '100%'
          }}
        >
          <span
            style={{
              fontSize: isSidebarCollapsed ? 'var(--font-size-lg)' : 'var(--font-size-3xl)',
              fontWeight: 800,
              color: 'var(--color-accent-success)'
            }}
          >
            {balance}
          </span>
          {!isSidebarCollapsed && (
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
              {t.points}
            </span>
          )}
        </div>

        {/* Active Loan Display */}
        {(() => {
          const totalOwed = activeLoans.reduce((sum, l) => sum + l.principal + l.interest, 0)
          return isSidebarCollapsed ? (
            <div
              title={
                language === 'en'
                  ? `Active Loan: ${totalOwed} pts (10%/day)`
                  : `Khoản vay hoạt động: ${totalOwed} điểm (10%/ngày)`
              }
              style={{
                marginTop: 'var(--space-2)',
                fontSize: 'var(--font-size-xs)',
                color: totalOwed > 0 ? 'var(--color-accent-danger)' : 'var(--color-text-muted)',
                fontWeight: 'bold',
                textAlign: 'center',
                width: '100%'
              }}
            >
              {totalOwed > 0 ? '🚨' : '💳'} {totalOwed}
            </div>
          ) : (
            <div
              style={{
                width: '100%',
                marginTop: 'var(--space-2)',
                paddingTop: 'var(--space-2)',
                borderTop: '1px solid var(--color-border)',
                fontSize: 'var(--font-size-xs)',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px'
              }}
            >
              <span
                style={{
                  fontWeight: 600,
                  color: totalOwed > 0 ? 'var(--color-accent-danger)' : 'var(--color-text-muted)'
                }}
              >
                {totalOwed > 0 ? '⚠️ ' : '💳 '}
                {language === 'en' ? 'Active Loan:' : 'Khoản vay:'}
              </span>
              <span style={{ color: 'var(--color-text-secondary)', fontWeight: 500 }}>
                {totalOwed} {t.points} (10%/day)
              </span>
            </div>
          )
        })()}
      </div>
    </div>
  )
}
