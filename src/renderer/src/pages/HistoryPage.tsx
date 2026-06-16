import React, { useEffect, useState } from 'react'
import { usePointsStore } from '../stores/pointsStore'
import { useUiStore } from '../stores/uiStore'
import { translations } from '../utils/translations'

export const HistoryPage: React.FC = () => {
  const { history, historyCount, fetchHistory } = usePointsStore()
  const { language } = useUiStore()
  const t = translations[language]
  const [page, setPage] = useState(1)

  // Evidence Details Modal States
  const [showEvidenceDetails, setShowEvidenceDetails] = useState<any | null>(null)
  const [evidenceImagesBase64, setEvidenceImagesBase64] = useState<string[]>([])
  const [lightboxImage, setLightboxImage] = useState<string | null>(null)

  useEffect(() => {
    fetchHistory(page, 10)
  }, [page])

  useEffect(() => {
    if (
      showEvidenceDetails &&
      showEvidenceDetails.evidenceType === 'file' &&
      showEvidenceDetails.evidencePath
    ) {
      let paths: string[] = []
      try {
        if (
          showEvidenceDetails.evidencePath.startsWith('[') &&
          showEvidenceDetails.evidencePath.endsWith(']')
        ) {
          paths = JSON.parse(showEvidenceDetails.evidencePath)
        } else {
          paths = [showEvidenceDetails.evidencePath]
        }
      } catch {
        paths = [showEvidenceDetails.evidencePath]
      }

      Promise.all(paths.map((p) => window.api.tasks.readImageBase64(p))).then((base64s) => {
        setEvidenceImagesBase64(base64s.filter((b): b is string => b !== null))
      })
    } else {
      setEvidenceImagesBase64([])
    }
  }, [showEvidenceDetails])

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
        position: 'relative'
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
            <th style={{ textAlign: 'right' }}>{language === 'en' ? 'Action' : 'Thao tác'}</th>
          </tr>
        </thead>
        <tbody>
          {history.map((entry) => {
            const hasEvidence = entry.reason === 'task_completed' && entry.evidenceType
            return (
              <tr
                key={entry.id}
                onClick={() => {
                  if (hasEvidence) {
                    setShowEvidenceDetails(entry)
                  }
                }}
                style={{
                  borderBottom: '1px solid var(--color-border)',
                  cursor: hasEvidence ? 'pointer' : 'default',
                  transition: 'background var(--transition-fast)'
                }}
                onMouseEnter={(e) => {
                  if (hasEvidence) {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent'
                }}
              >
                <td
                  style={{
                    padding: 'var(--space-3) 0',
                    maxWidth: '300px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {formatReason(entry)}
                </td>
                <td>{entry.amount > 0 ? t.typeEarned : t.typeSpent}</td>
                <td
                  style={{
                    color:
                      entry.amount > 0
                        ? 'var(--color-accent-success)'
                        : 'var(--color-accent-danger)',
                    fontWeight: 600
                  }}
                >
                  {entry.amount > 0 ? `+${entry.amount}` : entry.amount} {t.points}
                </td>
                <td style={{ color: 'var(--color-text-muted)' }}>
                  {new Date(entry.createdAt).toLocaleString()}
                </td>
                <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                  {hasEvidence && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setShowEvidenceDetails(entry)
                      }}
                      className="btn"
                      style={{
                        background: 'var(--color-bg-tertiary)',
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--color-accent-primary-light)',
                        padding: '2px 8px',
                        fontSize: 'var(--font-size-xs)',
                        cursor: 'pointer'
                      }}
                    >
                      🔍 {t.viewEvidence}
                    </button>
                  )}
                </td>
              </tr>
            )
          })}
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

      {/* Evidence Details Modal Backdrop */}
      {showEvidenceDetails && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}
        >
          <div
            className="glass-panel"
            style={{
              padding: 'var(--space-6)',
              borderRadius: 'var(--radius-lg)',
              maxWidth: '500px',
              width: '90%',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-4)',
              boxShadow: 'var(--shadow-lg)',
              borderColor: 'var(--color-border-accent)',
              background: 'var(--color-bg-secondary)',
              animation: 'scaleIn var(--transition-fast)'
            }}
          >
            <h3
              style={{
                fontSize: 'var(--font-size-lg)',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              🔍 {language === 'en' ? 'Work Evidence Details' : 'Chi tiết minh chứng công việc'}
            </h3>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-3)',
                marginTop: 'var(--space-2)'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderBottom: '1px solid var(--color-border)',
                  paddingBottom: 'var(--space-2)'
                }}
              >
                <span
                  style={{
                    color: 'var(--color-text-secondary)',
                    fontSize: 'var(--font-size-sm)'
                  }}
                >
                  {language === 'en' ? 'Task Title:' : 'Tên nhiệm vụ:'}
                </span>
                <span
                  style={{
                    fontWeight: 600,
                    fontSize: 'var(--font-size-sm)'
                  }}
                >
                  {showEvidenceDetails.taskTitle || (language === 'en' ? 'N/A' : 'Không có')}
                </span>
              </div>

              {showEvidenceDetails.evidenceType === 'file' && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-1)',
                    marginTop: 'var(--space-2)'
                  }}
                >
                  <span
                    style={{
                      color: 'var(--color-text-secondary)',
                      fontSize: 'var(--font-size-sm)'
                    }}
                  >
                    {language === 'en'
                      ? 'Evidence Images (Click on image to see the full image):'
                      : 'Hình ảnh minh chứng (Nhấp vào ảnh để xem ảnh đầy đủ):'}
                  </span>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: 'var(--space-2)',
                      padding: 'var(--space-2)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--color-bg-tertiary)'
                    }}
                  >
                    {Array.from({ length: 9 }).map((_, i) => {
                      const hasImage = i < evidenceImagesBase64.length
                      if (hasImage) {
                        const src = evidenceImagesBase64[i]
                        return (
                          <div
                            key={i}
                            style={{
                              position: 'relative',
                              aspectRatio: '1',
                              borderRadius: 'var(--radius-sm)',
                              overflow: 'hidden',
                              border: '1px solid var(--color-border)'
                            }}
                          >
                            <img
                              src={src}
                              alt={`Evidence ${i + 1}`}
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                cursor: 'zoom-in'
                              }}
                              onClick={(e) => {
                                e.stopPropagation()
                                setLightboxImage(src)
                              }}
                            />
                          </div>
                        )
                      } else {
                        return (
                          <div
                            key={i}
                            style={{
                              aspectRatio: '1',
                              borderRadius: 'var(--radius-sm)',
                              border: '2px dashed var(--color-border)',
                              background: 'var(--color-bg-secondary)',
                              opacity: 0.3,
                              userSelect: 'none'
                            }}
                          />
                        )
                      }
                    })}
                  </div>
                </div>
              )}

              {/* Notes or Text Content */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-1)',
                  marginTop: 'var(--space-1)'
                }}
              >
                <span
                  style={{
                    color: 'var(--color-text-secondary)',
                    fontSize: 'var(--font-size-sm)'
                  }}
                >
                  {showEvidenceDetails.evidenceType === 'text'
                    ? language === 'en'
                      ? 'Evidence Content:'
                      : 'Nội dung minh chứng:'
                    : language === 'en'
                      ? 'Notes:'
                      : 'Ghi chú:'}
                </span>
                <div
                  style={{
                    fontSize: 'var(--font-size-sm)',
                    background: 'var(--color-bg-tertiary)',
                    padding: 'var(--space-3)',
                    borderRadius: 'var(--radius-md)',
                    whiteSpace: 'pre-wrap',
                    minHeight: '60px',
                    color: 'var(--color-text-primary)',
                    border: '1px solid var(--color-border)'
                  }}
                >
                  {showEvidenceDetails.evidenceType === 'text'
                    ? showEvidenceDetails.evidencePath
                    : showEvidenceDetails.evidenceNotes ||
                      (language === 'en' ? 'No notes provided.' : 'Không có ghi chú.')}
                </div>
              </div>
            </div>

            <div
              style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--space-3)' }}
            >
              <button
                type="button"
                onClick={() => setShowEvidenceDetails(null)}
                className="btn btn-ghost"
              >
                {language === 'en' ? 'Close' : 'Đóng'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.95)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            cursor: 'zoom-out',
            animation: 'fadeIn var(--transition-fast)'
          }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setLightboxImage(null)
            }}
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              background: 'rgba(255, 255, 255, 0.1)',
              color: 'white',
              border: 'none',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              fontSize: '18px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background var(--transition-fast)'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)')}
          >
            ✕
          </button>
          <img
            src={lightboxImage}
            alt="Full size evidence"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '75%',
              maxHeight: '75%',
              objectFit: 'contain',
              borderRadius: 'var(--radius-md)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
              cursor: 'default'
            }}
          />
        </div>
      )}
    </div>
  )
}
