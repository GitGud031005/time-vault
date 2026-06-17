import React, { useEffect, useState } from 'react'
import { useUiStore, AppPages } from '../../stores/uiStore'
import { usePointsStore } from '../../stores/pointsStore'
import { translations } from '../../utils/translations'
import { Loan } from '../../types'

// Custom SVGs matching the premium look of the mockup
const HourglassIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="var(--color-accent-primary)"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ filter: 'drop-shadow(0 2px 4px rgba(99, 102, 241, 0.2))' }}
  >
    <path d="M5 2h14" />
    <path d="M5 22h14" />
    <path d="M19 2v4c0 3.3-2.7 6-6 6h0c-3.3 0-6-2.7-6-6V2" />
    <path d="M19 22v-4c0-3.3-2.7-6-6-6h0c-3.3 0-6 2.7-6 6v4" />
  </svg>
)

const DashboardIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="3" width="7" height="9" rx="1" />
    <rect x="14" y="3" width="7" height="5" rx="1" />
    <rect x="14" y="12" width="7" height="9" rx="1" />
    <rect x="3" y="16" width="7" height="5" rx="1" />
  </svg>
)

const ChecklistIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="m9 12 2 2 4-4" />
  </svg>
)

const SmartphoneIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="5" y="2" width="14" height="20" rx="2" />
    <path d="M12 18h.01" />
  </svg>
)

const LedgerIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <path d="M14 2v6h6" />
    <path d="M16 13H8" />
    <path d="M16 17H8" />
    <path d="M10 9H8" />
  </svg>
)

const SettingsIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1-2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
)

const AlertIcon = ({ className = '', size = 16, color = 'var(--color-accent-danger)' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
)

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
        window.api.removeListener('loans:updated', fetchActiveLoans)
      }
    }
  }, [])

  const navItems: { page: AppPages; label: string; icon: React.ReactNode }[] = [
    { page: 'dashboard', label: t.dashboard, icon: <DashboardIcon /> },
    { page: 'tasks', label: t.tasks, icon: <ChecklistIcon /> },
    { page: 'apps', label: t.apps, icon: <SmartphoneIcon /> },
    { page: 'history', label: t.history, icon: <LedgerIcon /> },
    { page: 'settings', label: t.settings, icon: <SettingsIcon /> }
  ]

  return (
    <div
      className="glass-panel"
      style={{
        width: isSidebarCollapsed ? '70px' : 'var(--sidebar-width)',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width var(--transition-base)',
        padding: 'var(--space-4) var(--space-3)',
        borderRight: '1px solid var(--color-border)',
        position: 'relative',
        background: 'var(--color-bg-secondary)',
        zIndex: 10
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
        <HourglassIcon />
        {!isSidebarCollapsed && (
          <h2
            style={{
              fontSize: 'var(--font-size-xl)',
              fontWeight: 800,
              background: 'var(--gradient-primary)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.02em'
            }}
          >
            Time Vault
          </h2>
        )}
      </div>

      {/* Nav Actions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', flex: 1 }}>
        {navItems.map((item) => {
          const isActive = currentPage === item.page
          return (
            <button
              key={item.page}
              onClick={() => navigate(item.page)}
              className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
              style={{
                border: 'none',
                background: 'transparent',
                width: '100%',
                justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                padding: isSidebarCollapsed ? 'var(--space-3) 0' : 'var(--space-3) var(--space-4)',
                textAlign: 'left'
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center' }}>{item.icon}</span>
              {!isSidebarCollapsed && <span>{item.label}</span>}
            </button>
          )
        })}
      </div>

      {/* Points Meter */}
      <div
        className="glass-card"
        style={{
          padding: 'var(--space-4)',
          borderRadius: 'var(--radius-lg)',
          marginTop: 'auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: isSidebarCollapsed ? 'center' : 'flex-start',
          gap: 'var(--space-1)',
          borderColor: 'var(--color-border)',
          background: 'var(--color-bg-primary)',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <span
          style={{
            fontSize: '10px',
            color: 'var(--color-text-muted)',
            fontWeight: 700,
            letterSpacing: '0.05em',
            width: '100%',
            textTransform: 'uppercase'
          }}
        >
          {isSidebarCollapsed ? (language === 'en' ? 'PTS' : 'ĐIỂM') : t.remainingTime}
        </span>
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: 'var(--space-1)',
            width: '100%'
          }}
        >
          <span
            style={{
              fontSize: isSidebarCollapsed ? 'var(--font-size-lg)' : 'var(--font-size-3xl)',
              fontWeight: 800,
              color: 'var(--color-text-primary)'
            }}
          >
            {balance}
          </span>
          {!isSidebarCollapsed && (
            <span
              style={{
                fontSize: 'var(--font-size-xs)',
                color: 'var(--color-text-secondary)',
                fontWeight: 600,
                textTransform: 'uppercase'
              }}
            >
              {t.points}
            </span>
          )}
        </div>

        {/* Active Loan Display */}
        {(() => {
          const totalOwed = activeLoans.reduce((sum, l) => sum + l.principal + l.interest, 0)
          if (totalOwed === 0) return null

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
                color: 'var(--color-accent-danger)',
                fontWeight: 'bold',
                textAlign: 'center',
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
              }}
            >
              <AlertIcon size={14} />
              <span style={{ marginLeft: '4px' }}>{totalOwed}</span>
            </div>
          ) : (
            <div
              style={{
                width: '100%',
                marginTop: 'var(--space-3)',
                paddingTop: 'var(--space-3)',
                borderTop: '1px solid var(--color-border)',
                fontSize: 'var(--font-size-xs)',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                color: 'var(--color-accent-danger)'
              }}
            >
              <span style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <AlertIcon size={14} />
                {language === 'en' ? 'Active Loan:' : 'Khoản vay:'}
              </span>
              <span style={{ fontWeight: 600, paddingLeft: '20px' }}>
                {totalOwed} {t.points} (10%/day)
              </span>
            </div>
          )
        })()}
      </div>
    </div>
  )
}

