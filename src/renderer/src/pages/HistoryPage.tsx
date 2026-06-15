import React, { useEffect, useState } from 'react'
import { usePointsStore } from '../stores/pointsStore'

export const HistoryPage: React.FC = () => {
  const { history, historyCount, fetchHistory } = usePointsStore()
  const [page, setPage] = useState(1)

  useEffect(() => {
    fetchHistory(page, 10)
  }, [page])

  return (
    <div className="glass-panel animate-fade" style={{ padding: 'var(--space-6)', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <h3>Ledger Audit History</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>
            <th style={{ padding: 'var(--space-3) 0' }}>Reason</th>
            <th>Type</th>
            <th>Value</th>
            <th>Logged Date</th>
          </tr>
        </thead>
        <tbody>
          {history.map((entry) => (
            <tr key={entry.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
              <td style={{ padding: 'var(--space-3) 0' }}>{entry.reason.replace('_', ' ')}</td>
              <td>{entry.amount > 0 ? '🏆 Earned' : '⏳ Spent'}</td>
              <td style={{ color: entry.amount > 0 ? 'var(--color-accent-success)' : 'var(--color-accent-danger)', fontWeight: 600 }}>
                {entry.amount > 0 ? `+${entry.amount}` : entry.amount} pts
              </td>
              <td style={{ color: 'var(--color-text-muted)' }}>{new Date(entry.createdAt).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-4)', alignItems: 'center' }}>
        <button disabled={page === 1} onClick={() => setPage(page - 1)} className="btn btn-ghost">Prev</button>
        <span>Page {page} of {Math.max(1, Math.ceil(historyCount / 10))}</span>
        <button disabled={page >= Math.ceil(historyCount / 10)} onClick={() => setPage(page + 1)} className="btn btn-ghost">Next</button>
      </div>
    </div>
  )
}
