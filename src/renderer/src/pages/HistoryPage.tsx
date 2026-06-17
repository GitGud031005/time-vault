import React, { useEffect, useState } from 'react'
import { usePointsStore } from '../stores/pointsStore'
import { useUiStore } from '../stores/uiStore'
import { translations } from '../utils/translations'

// Icons
const EarnIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px', flexShrink: 0 }}>
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
)

const SpendIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px', flexShrink: 0 }}>
    <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
    <polyline points="17 18 23 18 23 12" />
  </svg>
)

const TaskIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
)

const AppIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
    <line x1="8" y1="21" x2="16" y2="21" />
    <line x1="12" y1="17" x2="12" y2="21" />
  </svg>
)

const BonusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-warning)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
  </svg>
)

const LoanIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#eab308" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <line x1="12" y1="1" x2="12" y2="23" />
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
  </svg>
)

const PenaltyIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-danger)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
)

const AdjustIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-primary-light)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
)

const ChevronLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <polyline points="15 18 9 12 15 6" />
  </svg>
)

const ChevronRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <polyline points="9 18 15 12 9 6" />
  </svg>
)

export const HistoryPage: React.FC = () => {
  const { history, historyCount, fetchHistory } = usePointsStore()
  const { language } = useUiStore()
  const t = translations[language]
  const [page, setPage] = useState(1)

  useEffect(() => {
    fetchHistory(page, 10)
  }, [page])

  const formatReason = (entry: any) => {
    if (entry.reason === 'task_completed') {
      const baseText = language === 'en' ? 'Task Completed' : 'Nhiệm Vụ Hoàn Thành'
      return entry.taskTitle ? `${baseText}: ${entry.taskTitle}` : baseText
    }
    switch (entry.reason) {
      case 'app_usage':
        return language === 'en' ? 'App Usage' : 'Thời Gian Dùng Ứng Dụng'
      case 'bonus':
        return language === 'en' ? 'Bonus Balance' : 'Điểm Thưởng Khởi Đầu'
      case 'manual_adjust':
        return language === 'en' ? 'Manual Adjustment' : 'Điều Chỉnh Thủ Công'
      case 'loan_taken':
        return language === 'en' ? 'Loan Taken' : 'Nhận Khoản Vay'
      case 'loan_repayment':
        return language === 'en' ? 'Loan Repayment' : 'Thanh Toán Khoản Vay'
      case 'loan_penalty':
        return language === 'en' ? 'Loan Overdue Penalty' : 'Phạt Quá Hạn Khoản Vay'
      default:
        return entry.reason.replace('_', ' ')
    }
  }

  const getReasonIcon = (reason: string) => {
    if (reason === 'task_completed') return <TaskIcon />
    switch (reason) {
      case 'app_usage':
        return <AppIcon />
      case 'bonus':
        return <BonusIcon />
      case 'manual_adjust':
        return <AdjustIcon />
      case 'loan_taken':
      case 'loan_repayment':
        return <LoanIcon />
      case 'loan_penalty':
        return <PenaltyIcon />
      default:
        return <AdjustIcon />
    }
  }

  const getPageInfo = () => {
    const totalPages = Math.max(1, Math.ceil(historyCount / 10))
    return t.pageOf.replace('{current}', page.toString()).replace('{total}', totalPages.toString())
  }

  return (
    <div
      className="glass-card animate-fade"
      style={{
        padding: 'var(--space-6)',
        borderRadius: 'var(--radius-lg)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-5)',
        position: 'relative',
        height: '100%',
        background: 'var(--color-bg-secondary)'
      }}
    >
      <h3 style={{ margin: 0, fontWeight: 700, fontSize: 'var(--font-size-lg)' }}>{t.ledgerHistory}</h3>
      <div style={{ flex: 1, overflowY: 'auto', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', background: 'var(--color-bg-primary)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr
              style={{
                borderBottom: '1px solid var(--color-border)',
                color: 'var(--color-text-muted)',
                position: 'sticky',
                top: 0,
                background: 'var(--color-bg-tertiary)',
                zIndex: 1
              }}
            >
              <th
                style={{
                  padding: 'var(--space-3) var(--space-4)',
                  fontSize: 'var(--font-size-xs)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  fontWeight: 700
                }}
              >
                {t.tableDate}
              </th>
              <th
                style={{
                  padding: 'var(--space-3) var(--space-4)',
                  fontSize: 'var(--font-size-xs)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  fontWeight: 700
                }}
              >
                {t.tableReason}
              </th>
              <th
                style={{
                  padding: 'var(--space-3) var(--space-4)',
                  fontSize: 'var(--font-size-xs)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  fontWeight: 700
                }}
              >
                {t.tableType}
              </th>
              <th
                style={{
                  padding: 'var(--space-3) var(--space-4)',
                  fontSize: 'var(--font-size-xs)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  fontWeight: 700
                }}
              >
                {t.tableValue}
              </th>
            </tr>
          </thead>
          <tbody>
            {history.map((entry, index) => {
              const isEarn = entry.amount > 0
              const isEven = index % 2 === 0
              const rowBg = isEven ? 'var(--color-bg-secondary)' : 'transparent'

              return (
                <tr
                  key={entry.id}
                  className={`animate-slide-up stagger-${(index % 12) + 1}`}
                  style={{
                    borderBottom: '1px solid var(--color-border)',
                    cursor: 'default',
                    background: rowBg,
                    transition: 'all var(--transition-fast)',
                    animationFillMode: 'both'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(99, 102, 241, 0.05)'
                    e.currentTarget.style.boxShadow = 'inset 0 0 10px rgba(99, 102, 241, 0.05)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = rowBg
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  <td
                    style={{
                      padding: 'var(--space-4) var(--space-4)',
                      color: 'var(--color-text-secondary)',
                      fontSize: 'var(--font-size-sm)'
                    }}
                  >
                    {new Date(entry.createdAt).toLocaleString()}
                  </td>
                  <td
                    style={{
                      padding: 'var(--space-4) var(--space-4)',
                      maxWidth: '350px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                      {getReasonIcon(entry.reason)}
                      <span
                        style={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          color: 'var(--color-text-primary)',
                          fontWeight: 500
                        }}
                      >
                        {formatReason(entry)}
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: 'var(--space-4) var(--space-4)' }}>
                    <span
                      style={{
                        background: isEarn ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        color: isEarn ? 'var(--color-accent-success)' : 'var(--color-accent-danger)',
                        padding: '4px 10px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: 'var(--font-size-xs)',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center'
                      }}
                    >
                      {isEarn ? <EarnIcon /> : <SpendIcon />}
                      {isEarn ? t.typeEarned : t.typeSpent}
                    </span>
                  </td>
                  <td
                    style={{
                      padding: 'var(--space-4) var(--space-4)',
                      color: isEarn ? 'var(--color-accent-success)' : 'var(--color-accent-danger)',
                      fontWeight: 700
                    }}
                  >
                    {isEarn ? `+${entry.amount}` : entry.amount}{' '}
                    <span
                      style={{
                        fontSize: 'var(--font-size-xs)',
                        fontWeight: 400,
                        color: 'var(--color-text-muted)'
                      }}
                    >
                      {t.points}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 'var(--space-2)',
          alignItems: 'center'
        }}
      >
        <button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          className="btn btn-ghost"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            padding: 'var(--space-2) var(--space-4)',
            fontSize: 'var(--font-size-sm)'
          }}
        >
          <ChevronLeftIcon /> {t.prev}
        </button>
        <span
          style={{
            fontSize: 'var(--font-size-sm)',
            color: 'var(--color-text-secondary)',
            fontWeight: 600,
            background: 'var(--color-bg-tertiary)',
            padding: 'var(--space-2) var(--space-4)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border)'
          }}
        >
          {getPageInfo()}
        </span>
        <button
          disabled={page >= Math.ceil(historyCount / 10)}
          onClick={() => setPage(page + 1)}
          className="btn btn-ghost"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            padding: 'var(--space-2) var(--space-4)',
            fontSize: 'var(--font-size-sm)'
          }}
        >
          {t.next} <ChevronRightIcon />
        </button>
      </div>
    </div>
  )
}

