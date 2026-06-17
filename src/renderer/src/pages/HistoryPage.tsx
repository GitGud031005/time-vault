import React, { useEffect, useState } from 'react'
import { usePointsStore } from '../stores/pointsStore'
import { useUiStore } from '../stores/uiStore'
import { translations } from '../utils/translations'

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

  const getPageInfo = () => {
    const totalPages = Math.max(1, Math.ceil(historyCount / 10))
    return t.pageOf.replace('{current}', page.toString()).replace('{total}', totalPages.toString())
  }

  return (
    <div
      className="glass-panel animate-fade"
      style={{
        padding: 'var(--space-6)',
        borderRadius: 'var(--radius-lg)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-4)',
        position: 'relative',
        height: '100%'
      }}
    >
      <h3>{t.ledgerHistory}</h3>
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr
              style={{
                borderBottom: '1px solid var(--color-border)',
                color: 'var(--color-text-muted)',
                position: 'sticky',
                top: 0,
                background: 'var(--color-bg-secondary)',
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
            {history.map((entry) => {
              const isEarn = entry.amount > 0

              return (
                <tr
                  key={entry.id}
                  style={{
                    borderBottom: '1px solid var(--color-border)',
                    cursor: 'default',
                    transition: 'all var(--transition-fast)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent'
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <span
                        style={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {formatReason(entry)}
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: 'var(--space-4) var(--space-4)' }}>
                    <span
                      style={{
                        background: isEarn ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                        color: isEarn ? 'var(--color-accent-success)' : 'var(--color-accent-danger)',
                        padding: '4px 10px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: 'var(--font-size-xs)',
                        fontWeight: 600,
                        display: 'inline-block'
                      }}
                    >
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
          marginTop: 'var(--space-4)',
          alignItems: 'center'
        }}
      >
        <button disabled={page === 1} onClick={() => setPage(page - 1)} className="btn btn-ghost">
          {t.prev}
        </button>
        <span>{getPageInfo()}</span>
        <button
          disabled={page >= Math.ceil(historyCount / 10)}
          onClick={() => setPage(page + 1)}
          className="btn btn-ghost"
        >
          {t.next}
        </button>
      </div>
    </div>
  )
}
