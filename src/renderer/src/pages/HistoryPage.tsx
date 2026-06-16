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

  const formatReason = (reason: string) => {
    switch (reason) {
      case 'task_completed':
        return language === 'en' ? 'Task Completed' : 'Nhiệm Vụ Hoàn Thành'
      case 'app_usage':
        return language === 'en' ? 'App Usage' : 'Thời Gian Dùng Ứng Dụng'
      case 'bonus':
        return language === 'en' ? 'Bonus Balance' : 'Điểm Thưởng Khởi Đầu'
      case 'manual_adjust':
        return language === 'en' ? 'Manual Adjustment' : 'Điều Chỉnh Thủ Công'
      default:
        return reason.replace('_', ' ')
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
        gap: 'var(--space-4)'
      }}
    >
      <h3>{t.ledgerHistory}</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr
            style={{
              borderBottom: '1px solid var(--color-border)',
              color: 'var(--color-text-muted)'
            }}
          >
            <th style={{ padding: 'var(--space-3) 0' }}>{t.tableReason}</th>
            <th>{t.tableType}</th>
            <th>{t.tableValue}</th>
            <th>{t.tableDate}</th>
          </tr>
        </thead>
        <tbody>
          {history.map((entry) => (
            <tr key={entry.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
              <td style={{ padding: 'var(--space-3) 0' }}>{formatReason(entry.reason)}</td>
              <td>{entry.amount > 0 ? t.typeEarned : t.typeSpent}</td>
              <td
                style={{
                  color:
                    entry.amount > 0 ? 'var(--color-accent-success)' : 'var(--color-accent-danger)',
                  fontWeight: 600
                }}
              >
                {entry.amount > 0 ? `+${entry.amount}` : entry.amount} {t.points}
              </td>
              <td style={{ color: 'var(--color-text-muted)' }}>
                {new Date(entry.createdAt).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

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
