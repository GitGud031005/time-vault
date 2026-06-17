import React, { useEffect, useState } from 'react'
import { usePointsStore } from '../stores/pointsStore'
import { useTaskStore } from '../stores/taskStore'
import { useUiStore } from '../stores/uiStore'
import { translations } from '../utils/translations'
import { Loan } from '../types'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts'

const APP_COLORS = [
  '#6366f1', // Indigo
  '#8b5cf6', // Violet
  '#3b82f6', // Blue
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ef4444'  // Red
]

const backdropStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: 'rgba(0, 0, 0, 0.4)',
  backdropFilter: 'blur(4px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000
}

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = (error) => reject(error)
  })
}

const getCategoryColor = (cat: string) => {
  switch (cat) {
    case 'work':
      return '#3b82f6' // Blue
    case 'study':
      return '#8b5cf6' // Violet
    case 'health':
      return '#10b981' // Emerald
    case 'personal':
      return '#f59e0b' // Amber
    default:
      return 'var(--color-text-muted)'
  }
}

// Icons
const CreditCardIcon = ({ size = 18, color = "var(--color-accent-primary)" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <line x1="2" y1="10" x2="22" y2="10" />
  </svg>
)

const LineChartIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="var(--color-accent-primary)"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 3v18h18" />
    <path d="m19 9-5 5-4-4-3 3" />
  </svg>
)

const ClockIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="var(--color-accent-danger)"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
)

const TargetIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="var(--color-accent-success)"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </svg>
)

const ClipboardIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="var(--color-accent-warning)"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <rect x="8" y="2" width="8" height="4" rx="1" />
  </svg>
)

const CoinsIcon = ({ size = 20, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="8" cy="8" r="6" />
    <circle cx="18" cy="18" r="4" />
    <path d="M12 18a6 6 0 0 0-6-6" />
  </svg>
)

const ArrowUpRightIcon = ({ size = 20, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="7" y1="17" x2="17" y2="7" />
    <polyline points="7 7 17 7 17 17" />
  </svg>
)

const ArrowDownLeftIcon = ({ size = 20, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="17" y1="7" x2="7" y2="17" />
    <polyline points="17 17 7 17 7 7" />
  </svg>
)

const AwardIcon = ({ size = 20, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="7" />
    <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
  </svg>
)

const AlertTriangleIcon = ({ size = 20, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
)

export const DashboardPage: React.FC = () => {
  const { balance, todayEarned, todaySpent, fetchTodaySummary, fetchBalance } = usePointsStore()
  const { tasks, fetchTasks, completeTask } = useTaskStore()
  const { language, navigate } = useUiStore()
  const t = translations[language]

  // Loans states
  const [activeLoans, setActiveLoans] = useState<Loan[]>([])
  const [showGetLoanModal, setShowGetLoanModal] = useState(false)
  const [showRepayLoanModal, setShowRepayLoanModal] = useState<Loan | null>(null)
  const [loanRepayAmount, setLoanRepayAmount] = useState('')
  const [loanTakeAmount, setLoanTakeAmount] = useState(50)
  const [showInsufficientPointsModal, setShowInsufficientPointsModal] = useState(false)
  const [isRepayHovered, setIsRepayHovered] = useState(false)
  const [hoveredCheckbox, setHoveredCheckbox] = useState<string | null>(null)

  // Chart Analysis States
  const [balanceTrend, setBalanceTrend] = useState<any[]>([])
  const [appUsage, setAppUsage] = useState<any[]>([])
  const [taskCategory, setTaskCategory] = useState<any[]>([])

  // Evidence Upload States (Dashboard tasks completion modal)
  const [showEvidenceModal, setShowEvidenceModal] = useState(false)
  const [evidenceTaskId, setEvidenceTaskId] = useState<string | null>(null)
  const [evidencePaths, setEvidencePaths] = useState<string[]>([])
  const [evidenceNotes, setEvidenceNotes] = useState('')
  const [evidenceFiles, setEvidenceFiles] = useState<File[]>([])
  const [evidencePreviews, setEvidencePreviews] = useState<string[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [lightboxImage, setLightboxImage] = useState<string | null>(null)

  const fetchAnalysisData = async () => {
    try {
      const trend = await window.api.points.getBalanceTrend(7)
      const usage = await window.api.points.getAppUsageBreakdown(7)
      const categories = await window.api.points.getTaskCategoryBreakdown()

      setBalanceTrend(trend)
      setAppUsage(usage)
      setTaskCategory(categories)
    } catch (err) {
      console.error('Failed to fetch dashboard analysis data:', err)
    }
  }

  const fetchActiveLoans = async () => {
    try {
      const data = await window.api.loans.getActive()
      setActiveLoans(data)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    fetchTodaySummary()
    fetchTasks({ status: 'pending' })
    fetchActiveLoans()
    fetchAnalysisData()

    // Listen for updates from interest accrual tick or balance changes
    const handleUpdate = () => {
      fetchActiveLoans()
      fetchTodaySummary()
      fetchBalance()
      fetchAnalysisData()
      fetchTasks({ status: 'pending' })
    }

    window.api.on('loans:updated', handleUpdate)
    window.api.on('points:updated', handleUpdate)

    return () => {
      window.api.removeListener('loans:updated', handleUpdate)
      window.api.removeListener('points:updated', handleUpdate)
    }
  }, [])

  const handleTakeLoan = async () => {
    try {
      await window.api.loans.take(loanTakeAmount)
      setShowGetLoanModal(false)
      fetchActiveLoans()
      fetchTodaySummary()
      fetchBalance()
    } catch (err) {
      console.error(err)
    }
  }

  const handleRepayLoan = async () => {
    if (!showRepayLoanModal) return
    const amt = parseInt(loanRepayAmount)
    if (isNaN(amt) || amt <= 0) return

    try {
      await window.api.loans.repay(showRepayLoanModal.id, amt)
      setShowRepayLoanModal(null)
      setLoanRepayAmount('')
      fetchActiveLoans()
      fetchTodaySummary()
      fetchBalance()
    } catch (err) {
      console.error(err)
    }
  }

  const pendingTasks = tasks.filter((t) => t.status === 'pending')

  // Evidence submission handlers
  const resetEvidenceForm = () => {
    setEvidenceTaskId(null)
    setEvidencePaths([])
    setEvidenceNotes('')
    setEvidenceFiles([])
    setEvidencePreviews([])
    setIsDragging(false)
  }

  const addImages = async (files: File[]) => {
    const imageFiles = files.filter((f) => f.type.startsWith('image/'))
    if (imageFiles.length === 0) return

    const currentCount = evidenceFiles.length
    if (currentCount >= 9) {
      alert(language === 'en' ? 'Maximum of 9 images allowed.' : 'Cho phép tối đa 9 ảnh.')
      return
    }

    const allowedCount = 9 - currentCount
    const slicedImageFiles = imageFiles.slice(0, allowedCount)

    if (imageFiles.length > allowedCount) {
      alert(
        language === 'en'
          ? `Only the first ${allowedCount} images were added (limit: 9).`
          : `Chỉ thêm ${allowedCount} ảnh đầu tiên (giới hạn: 9).`
      )
    }

    try {
      const base64s = await Promise.all(slicedImageFiles.map((f) => fileToBase64(f)))

      setEvidenceFiles((prev) => [...prev, ...slicedImageFiles])
      const newPaths = slicedImageFiles.map((f) => (f as any).path || f.name)
      setEvidencePaths((prev) => [...prev, ...newPaths])
      setEvidencePreviews((prev) => [...prev, ...base64s])
    } catch (err) {
      console.error('Failed to convert files to base64 previews:', err)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : []
    addImages(files)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const files = e.dataTransfer.files ? Array.from(e.dataTransfer.files) : []
    addImages(files)
  }

  const handleRemoveFile = (index: number) => {
    setEvidenceFiles((prev) => prev.filter((_, i) => i !== index))
    setEvidencePaths((prev) => prev.filter((_, i) => i !== index))
    setEvidencePreviews((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmitEvidence = () => {
    if (!evidenceTaskId || evidencePreviews.length === 0) return

    const imagesPayload = evidenceFiles.map((file, idx) => ({
      name: file.name,
      base64: evidencePreviews[idx]
    }))

    completeTask(evidenceTaskId, {
      type: 'file',
      images: imagesPayload,
      notes: evidenceNotes
    })

    setShowEvidenceModal(false)
    resetEvidenceForm()
    fetchTasks({ status: 'pending' })
    fetchTodaySummary()
    fetchBalance()
    fetchAnalysisData()
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const { balance: val, change } = payload[0].payload
      return (
        <div
          style={{
            background: 'var(--color-bg-secondary)',
            border: '1px solid var(--color-border)',
            padding: 'var(--space-3)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-md)',
            fontFamily: 'var(--font-family)',
            color: 'var(--color-text-primary)'
          }}
        >
          <p style={{ margin: 0, fontWeight: 600, fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
            {label}
          </p>
          <p style={{ margin: '4px 0 0', fontWeight: 800, fontSize: 'var(--font-size-sm)', color: 'var(--color-accent-primary-light)' }}>
            {val} {t.points}
          </p>
          {change !== undefined && (
            <p
              style={{
                margin: '2px 0 0',
                fontSize: 'var(--font-size-xs)',
                fontWeight: 700,
                color: change >= 0 ? 'var(--color-accent-success)' : 'var(--color-accent-danger)'
              }}
            >
              {change >= 0 ? `+${change}` : change} {t.points}
            </p>
          )}
        </div>
      )
    }
    return null
  }

  const AppUsageTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const { appName, pointsSpent, durationSeconds } = payload[0].payload
      const mins = Math.round(durationSeconds / 60)
      return (
        <div
          style={{
            background: 'var(--color-bg-secondary)',
            border: '1px solid var(--color-border)',
            padding: 'var(--space-3)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-md)',
            fontFamily: 'var(--font-family)',
            color: 'var(--color-text-primary)'
          }}
        >
          <p style={{ margin: 0, fontWeight: 600, fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
            {appName}
          </p>
          <p style={{ margin: '4px 0 0', fontWeight: 800, fontSize: 'var(--font-size-sm)', color: 'var(--color-accent-danger)' }}>
            -{pointsSpent} {t.points}
          </p>
          <p style={{ margin: '2px 0 0', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
            🕒 {mins} {language === 'en' ? 'mins' : 'phút'}
          </p>
        </div>
      )
    }
    return null
  }

  const TaskCategoryTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const { name, count } = payload[0].payload
      return (
        <div
          style={{
            background: 'var(--color-bg-secondary)',
            border: '1px solid var(--color-border)',
            padding: 'var(--space-3)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-md)',
            fontFamily: 'var(--font-family)',
            color: 'var(--color-text-primary)'
          }}
        >
          <p style={{ margin: 0, fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>
            {name}
          </p>
          <p style={{ margin: '4px 0 0', fontWeight: 800, fontSize: 'var(--font-size-xs)', color: 'var(--color-accent-primary-light)' }}>
            {count} {language === 'en' ? 'tasks completed' : 'nhiệm vụ hoàn thành'}
          </p>
        </div>
      )
    }
    return null
  }

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'work':
        return t.categoryWork.replace(/[^a-zA-ZÀ-ỹ\s]/g, '').trim()
      case 'study':
        return t.categoryStudy.replace(/[^a-zA-ZÀ-ỹ\s]/g, '').trim()
      case 'health':
        return t.categoryHealth.replace(/[^a-zA-ZÀ-ỹ\s]/g, '').trim()
      case 'personal':
        return t.categoryPersonal.replace(/[^a-zA-ZÀ-ỹ\s]/g, '').trim()
      default:
        return cat
    }
  }

  const getLoanRemainingTime = (createdAtStr: string) => {
    if (!createdAtStr) return ''
    const created = new Date(createdAtStr)
    const deadline = new Date(created.getTime() + 7 * 24 * 60 * 60 * 1000)
    const now = new Date()
    const diffMs = deadline.getTime() - now.getTime()
    if (diffMs <= 0) return language === 'en' ? 'Overdue!' : 'Quá hạn!'

    const diffDays = Math.ceil(diffMs / (24 * 60 * 60 * 1000))
    if (diffDays <= 1) {
      const diffHours = Math.ceil(diffMs / (60 * 60 * 1000))
      return language === 'en' ? `${diffHours}H LEFT` : `${diffHours} G GIỜ CÒN LẠI`
    }
    return language === 'en' ? `${diffDays}D LEFT` : `${diffDays} NGÀY CÒN LẠI`
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '2.1fr 0.9fr',
        gap: 'var(--space-5)',
        height: '100%',
        minHeight: 0,
        overflow: 'hidden'
      }}
      className="animate-fade"
    >
      {/* ── LEFT MAIN COLUMN: Metrics, Active Loan, Area Chart, Bottom Charts ── */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-4)',
          minHeight: 0,
          overflow: 'hidden',
          paddingRight: 'var(--space-1)'
        }}
      >
        {/* ROW 1: Metrics */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 'var(--space-3)',
            flexShrink: 0
          }}
        >
          {/* Vault Credits */}
          <div
            className="glass-card"
            style={{
              padding: 'var(--space-4) var(--space-5)',
              borderLeft: '4px solid var(--color-accent-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'var(--color-bg-secondary)'
            }}
          >
            <div>
              <h4 style={{ color: 'var(--color-text-muted)', fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', margin: 0, textTransform: 'uppercase' }}>
                {t.vaultCredits}
              </h4>
              <p style={{ margin: '6px 0 0', display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                <span style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                  {balance}
                </span>
                <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                  {t.points}
                </span>
              </p>
            </div>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'var(--gradient-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-glow-primary)',
              flexShrink: 0
            }}>
              <CoinsIcon size={20} color="#fff" />
            </div>
          </div>

          {/* Earned Today */}
          <div
            className="glass-card"
            style={{
              padding: 'var(--space-4) var(--space-5)',
              borderLeft: '4px solid var(--color-accent-success)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'var(--color-bg-secondary)'
            }}
          >
            <div>
              <h4 style={{ color: 'var(--color-text-muted)', fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', margin: 0, textTransform: 'uppercase' }}>
                {t.earnedToday}
              </h4>
              <p style={{ margin: '6px 0 0', display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                <span style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-accent-success)' }}>
                  +{todayEarned}
                </span>
                <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                  {t.points}
                </span>
              </p>
            </div>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'var(--gradient-success)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-glow-success)',
              flexShrink: 0
            }}>
              <ArrowUpRightIcon size={20} color="#fff" />
            </div>
          </div>

          {/* Spent Today */}
          <div
            className="glass-card"
            style={{
              padding: 'var(--space-4) var(--space-5)',
              borderLeft: '4px solid var(--color-accent-danger)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'var(--color-bg-secondary)'
            }}
          >
            <div>
              <h4 style={{ color: 'var(--color-text-muted)', fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em', margin: 0, textTransform: 'uppercase' }}>
                {t.spentToday}
              </h4>
              <p style={{ margin: '6px 0 0', display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                <span style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-accent-danger)' }}>
                  -{todaySpent}
                </span>
                <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                  {t.points}
                </span>
              </p>
            </div>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'var(--gradient-danger)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 20px rgba(239, 68, 68, 0.15)',
              flexShrink: 0
            }}>
              <ArrowDownLeftIcon size={20} color="#fff" />
            </div>
          </div>
        </div>

        {/* Warning Alert if Balance is Negative */}
        {balance < 0 && (
          <div
            className="glass-card"
            style={{
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              padding: 'var(--space-3) var(--space-4)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--color-accent-danger)',
              fontWeight: 600,
              fontSize: 'var(--font-size-sm)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
              flexShrink: 0
            }}
          >
            <AlertTriangleIcon size={16} color="var(--color-accent-danger)" />
            {t.loanNegativeWarning}
          </div>
        )}

        {/* ROW 2: Active Loan Alert Banner */}
        {(() => {
          const hasLoan = activeLoans.length > 0
          const loan = activeLoans[0]
          const totalDue = hasLoan ? loan.principal + loan.interest : 0
          const timeLeft = hasLoan ? getLoanRemainingTime(loan.createdAt) : ''
          const isOverdue = hasLoan && (timeLeft.includes('Overdue') || timeLeft.includes('Quá hạn'))

          return (
            <div
              className={`glass-card ${isOverdue ? 'animate-border-glow' : ''}`}
              style={{
                padding: 'var(--space-3) var(--space-4)',
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 'var(--space-4)',
                flexShrink: 0,
                background: isOverdue ? 'rgba(239, 68, 68, 0.05)' : 'rgba(99, 102, 241, 0.05)',
                border: isOverdue ? '1px solid rgba(239, 68, 68, 0.2)' : '1px solid rgba(99, 102, 241, 0.1)',
                transition: 'all var(--transition-base)'
              }}
            >
              {!hasLoan ? (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--color-bg-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: 'var(--shadow-sm)',
                      border: '1px solid var(--color-border)',
                      flexShrink: 0
                    }}>
                      <CreditCardIcon />
                    </div>
                    <div>
                      <h4 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, color: 'var(--color-text-primary)', margin: 0 }}>
                        {t.loanTitle}
                      </h4>
                      <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', margin: '2px 0 0' }}>
                        {language === 'en' ? 'Up to 200 pts · 1-week repayment' : 'Tối đa 200đ · hoàn trả trong 1 tuần'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowGetLoanModal(true)}
                    className="btn"
                    style={{
                      background: 'var(--color-bg-secondary)',
                      color: 'var(--color-accent-primary)',
                      border: '1.5px solid var(--color-accent-primary)',
                      borderRadius: 'var(--radius-md)',
                      padding: '6px 16px',
                      fontSize: 'var(--font-size-sm)',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all var(--transition-fast)'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(99, 102, 241, 0.05)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'var(--color-bg-secondary)'
                    }}
                  >
                    {t.loanGetBtn}
                  </button>
                </>
              ) : (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', minWidth: 0, flex: 1 }}>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--color-bg-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: 'var(--shadow-sm)',
                      border: '1px solid var(--color-border)',
                      flexShrink: 0
                    }}>
                      <CreditCardIcon color={isOverdue ? 'var(--color-accent-danger)' : 'var(--color-accent-primary)'} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <h4 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, color: 'var(--color-text-primary)', margin: 0 }}>
                          {language === 'en' ? 'Active Loan:' : 'Khoản vay:'}
                        </h4>
                        <span style={{ fontSize: 'var(--font-size-md)', fontWeight: 800, color: 'var(--color-accent-danger)' }}>
                          {totalDue}
                        </span>
                        <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                          {t.points}
                        </span>
                        <span
                          style={{
                            fontSize: '9px',
                            fontWeight: 700,
                            color: isOverdue ? 'var(--color-accent-danger)' : 'var(--color-text-secondary)',
                            padding: '2px 6px',
                            borderRadius: 'var(--radius-sm)',
                            background: isOverdue ? 'rgba(239,68,68,0.1)' : 'var(--color-bg-secondary)',
                            border: isOverdue ? '1px solid rgba(239,68,68,0.2)' : '1px solid var(--color-border)'
                          }}
                        >
                          {timeLeft}
                        </span>
                      </div>
                      <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', margin: '3px 0 0' }}>
                        {t.loanPrincipal}: <b>{loan.principal}</b> · {t.loanInterest}: <b>{loan.interest}</b>
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (balance <= 0) {
                        setShowInsufficientPointsModal(true)
                      } else {
                        setShowRepayLoanModal(loan)
                        setLoanRepayAmount(Math.min(balance, totalDue).toString())
                      }
                    }}
                    className="btn"
                    style={{
                      background: isRepayHovered ? 'var(--color-accent-success)' : 'var(--color-bg-secondary)',
                      color: isRepayHovered ? '#ffffff' : 'var(--color-accent-success)',
                      border: '1.5px solid var(--color-accent-success)',
                      borderRadius: 'var(--radius-md)',
                      padding: '6px 16px',
                      fontSize: 'var(--font-size-sm)',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transform: isRepayHovered ? 'translateY(-2px) scale(1.03)' : 'translateY(0) scale(1)',
                      boxShadow: isRepayHovered ? '0 4px 12px rgba(16, 185, 129, 0.2)' : 'var(--shadow-sm)',
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}
                    onMouseEnter={() => setIsRepayHovered(true)}
                    onMouseLeave={() => setIsRepayHovered(false)}
                  >
                    {t.loanRepayBtn}
                  </button>
                </>
              )}
            </div>
          )
        })()}

        {/* ROW 3: Balance Trend Card */}
        <div
          className="glass-card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-3)',
            flex: 1.3,
            minHeight: 0,
            overflow: 'hidden'
          }}
        >
          <h3 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, color: 'var(--color-text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            <LineChartIcon /> {t.chartBalanceTrend}
          </h3>
          <div style={{ flex: 1, width: '100%', position: 'relative', minHeight: 0 }}>
            {balanceTrend.length === 0 ? (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)' }}>
                {t.chartNoData}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={balanceTrend} margin={{ top: 15, right: 15, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-accent-primary)" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="var(--color-accent-primary)" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis
                    dataKey="date"
                    stroke="var(--color-text-muted)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    dy={10}
                    tickFormatter={(str) => {
                      if (!str) return ''
                      const parts = str.split('-')
                      return parts.length >= 3 ? `${parts[1]}/${parts[2]}` : str
                    }}
                  />
                  <YAxis
                    stroke="var(--color-text-muted)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    dx={-10}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="balance"
                    stroke="var(--color-accent-primary)"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorBalance)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* ROW 4: Bottom Side-by-Side Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 'var(--space-4)',
            flex: 1,
            minHeight: 0
          }}
        >
          {/* App Usage Donut */}
          <div
            className="glass-card"
            style={{
              padding: 'var(--space-4)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-3)',
              overflow: 'hidden',
              minHeight: 0
            }}
          >
            <h3 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, color: 'var(--color-text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
              <ClockIcon /> {t.chartAppUsage}
            </h3>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0, position: 'relative' }}>
              {appUsage.length === 0 ? (
                <div style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)' }}>
                  {t.chartNoData}
                </div>
              ) : (
                <div style={{ display: 'flex', width: '100%', height: '100%', alignItems: 'center', gap: 'var(--space-3)', minHeight: 0 }}>
                  <div style={{ width: '45%', height: '100%', position: 'relative', minHeight: 0 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={appUsage}
                          dataKey="pointsSpent"
                          nameKey="appName"
                          cx="50%"
                          cy="50%"
                          innerRadius="60%"
                          outerRadius="80%"
                          paddingAngle={4}
                        >
                          {appUsage.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={APP_COLORS[index % APP_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip content={<AppUsageTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  {/* Custom Legend */}
                  <div style={{ width: '55%', display: 'flex', flexDirection: 'column', gap: '6px', overflowY: 'auto', maxHeight: '100%', paddingRight: '2px' }}>
                    {appUsage.map((entry, index) => {
                      const color = APP_COLORS[index % APP_COLORS.length]
                      const totalPoints = appUsage.reduce((sum, item) => sum + (item.pointsSpent || 0), 0)
                      const percentage = totalPoints > 0 ? Math.round((entry.pointsSpent / totalPoints) * 100) : 0
                      return (
                        <div key={entry.appName} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: color, flexShrink: 0 }} />
                            <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--color-text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {entry.appName}
                            </span>
                          </div>
                          <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, color: 'var(--color-text-secondary)', flexShrink: 0 }}>
                            {percentage}%
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Task Category Bar Chart */}
          <div
            className="glass-card"
            style={{
              padding: 'var(--space-4)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-3)',
              overflow: 'hidden',
              minHeight: 0
            }}
          >
            <h3 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, color: 'var(--color-text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
              <TargetIcon /> {t.chartTaskCategory}
            </h3>
            <div style={{ flex: 1, width: '100%', position: 'relative', minHeight: 0 }}>
              {taskCategory.length === 0 ? (
                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)' }}>
                  {t.chartNoData}
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={taskCategory.map((item) => ({
                    ...item,
                    name: getCategoryLabel(item.category),
                    color: getCategoryColor(item.category)
                  }))} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                    <XAxis
                      dataKey="name"
                      stroke="var(--color-text-muted)"
                      fontSize={10}
                      fontWeight={600}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="var(--color-text-muted)"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip content={<TaskCategoryTooltip />} />
                    <Bar
                      dataKey="count"
                      radius={[4, 4, 0, 0]}
                      barSize={18}
                    >
                      {taskCategory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={getCategoryColor(entry.category)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── RIGHT COLUMN: Pending Queue (takes full height) ── */}
      <div
        className="glass-card"
        style={{
          padding: 'var(--space-4)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-4)',
          height: '100%',
          minHeight: 0,
          overflow: 'hidden'
        }}
      >
        {/* Pending Queue Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <h3 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, color: 'var(--color-text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ClipboardIcon /> {t.pendingQueue}
          </h3>
          <span style={{
            fontSize: '11px',
            fontWeight: 700,
            color: '#ffffff',
            background: 'var(--color-accent-warning)',
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            lineHeight: 1
          }}>
            {pendingTasks.length}
          </span>
        </div>

        {/* Task List (scrollable) */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-3)',
            overflowY: 'auto',
            flex: 1,
            paddingRight: 'var(--space-1)',
            minHeight: 0
          }}
        >
          {pendingTasks.length === 0 ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', textAlign: 'center', padding: 'var(--space-4)' }}>
              {t.noPendingTasks}
            </div>
          ) : (
            pendingTasks.map((task, index) => (
              <div
                key={task.id}
                className={`animate-slide-in-right stagger-${(index % 8) + 1}`}
                style={{
                  padding: 'var(--space-3) var(--space-4)',
                  background: 'var(--color-bg-primary)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  flexShrink: 0,
                  boxShadow: 'var(--shadow-sm)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 'var(--space-3)',
                  transition: 'all var(--transition-fast)'
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <h4 style={{ fontSize: '13px', margin: 0, fontWeight: 700, color: 'var(--color-text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textTransform: 'uppercase' }}>
                    {task.title}
                  </h4>
                  <div style={{ color: 'var(--color-accent-success)', fontSize: 'var(--font-size-xs)', fontWeight: 700, marginTop: '4px' }}>
                    +{task.pointsReward} {t.xp}
                  </div>
                </div>
                <div
                  onClick={(e) => {
                    e.stopPropagation()
                    setEvidenceTaskId(task.id)
                    setShowEvidenceModal(true)
                  }}
                  onMouseEnter={() => setHoveredCheckbox(task.id)}
                  onMouseLeave={() => setHoveredCheckbox(null)}
                  title={task.definitionOfDone || (language === 'en' ? 'Complete task' : 'Hoàn thành nhiệm vụ')}
                  style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: 'var(--radius-sm)',
                    border: '2px solid var(--color-accent-success)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all var(--transition-fast)',
                    flexShrink: 0,
                    background: hoveredCheckbox === task.id ? 'rgba(16, 185, 129, 0.15)' : 'transparent',
                    boxShadow: hoveredCheckbox === task.id ? '0 0 8px rgba(16, 185, 129, 0.3)' : 'none'
                  }}
                >
                  <svg
                    width="10"
                    height="10"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="var(--color-accent-success)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{
                      opacity: hoveredCheckbox === task.id ? 1 : 0,
                      transform: hoveredCheckbox === task.id ? 'scale(1)' : 'scale(0.7)',
                      transition: 'all var(--transition-fast)'
                    }}
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
              </div>
            ))
          )}
        </div>

        {/* View All Tasks Button pinned to bottom */}
        <button
          onClick={() => navigate('tasks')}
          className="btn"
          style={{
            background: 'rgba(139, 92, 246, 0.08)',
            color: '#8b5cf6',
            width: '100%',
            fontWeight: 700,
            borderRadius: 'var(--radius-md)',
            padding: '10px 0',
            border: 'none',
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
            flexShrink: 0
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(139, 92, 246, 0.15)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(139, 92, 246, 0.08)'
          }}
        >
          {language === 'en' ? 'View All Tasks' : 'Xem Tất Cả Nhiệm Vụ'}
        </button>
      </div>

      {/* Loan Modals */}
      {(showGetLoanModal || showRepayLoanModal || showInsufficientPointsModal) && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}
        >
          {/* Get Loan Modal */}
          {showGetLoanModal && (
            <div
              className="glass-card"
              style={{
                padding: 'var(--space-6)',
                maxWidth: '400px',
                width: '90%',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-4)',
                background: 'var(--color-bg-secondary)',
                animation: 'scaleIn var(--transition-fast)'
              }}
            >
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CreditCardIcon size={20} /> {t.loanConfirmTakeTitle}
              </h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', margin: 0 }}>
                {t.loanConfirmTakeDesc}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                <label style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>
                  {t.loanSelectAmount}
                </label>
                <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                  {[50, 100, 200].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setLoanTakeAmount(amt)}
                      className="btn"
                      style={{
                        flex: 1,
                        background:
                          loanTakeAmount === amt
                            ? 'var(--gradient-primary)'
                            : 'var(--color-bg-tertiary)',
                        color: loanTakeAmount === amt ? '#ffffff' : 'var(--color-text-primary)',
                        border: '1px solid',
                        borderColor:
                          loanTakeAmount === amt
                            ? 'var(--color-accent-primary)'
                            : 'var(--color-border)',
                        borderRadius: 'var(--radius-md)'
                      }}
                    >
                      {amt} {t.points}
                    </button>
                  ))}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: 'var(--space-3)',
                  justifyContent: 'flex-end',
                  marginTop: 'var(--space-2)'
                }}
              >
                <button onClick={() => setShowGetLoanModal(false)} className="btn btn-ghost">
                  {t.confirmNo}
                </button>
                <button onClick={handleTakeLoan} className="btn btn-primary">
                  {t.confirmYes}
                </button>
              </div>
            </div>
          )}

          {/* Repay Loan Modal */}
          {showRepayLoanModal && (
            <div
              className="glass-card"
              style={{
                padding: 'var(--space-6)',
                maxWidth: '400px',
                width: '90%',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-4)',
                border: '1px solid var(--color-accent-success)',
                background: 'var(--color-bg-secondary)',
                animation: 'scaleIn var(--transition-fast)'
              }}
            >
              <h3
                style={{
                  fontSize: 'var(--font-size-lg)',
                  fontWeight: 700,
                  color: 'var(--color-accent-success)',
                  margin: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <CoinsIcon size={20} color="var(--color-accent-success)" /> {t.loanRepayTitle}
              </h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', margin: 0 }}>
                {t.loanRepayDesc}
              </p>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 'var(--font-size-xs)',
                  background: 'var(--color-bg-tertiary)',
                  padding: 'var(--space-2)',
                  borderRadius: 'var(--radius-sm)'
                }}
              >
                <span>
                  {language === 'en' ? 'Your Balance:' : 'Số dư của bạn:'}{' '}
                  <b>
                    {balance} {t.points}
                  </b>
                </span>
                <span>
                  {language === 'en' ? 'Total Owed:' : 'Tổng nợ:'}{' '}
                  <b>
                    {showRepayLoanModal.principal + showRepayLoanModal.interest} {t.points}
                  </b>
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                <label style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>
                  {t.loanRepayAmountLabel}
                </label>
                <input
                  type="number"
                  className="input-field"
                  min="1"
                  max={Math.min(
                    balance,
                    showRepayLoanModal.principal + showRepayLoanModal.interest
                  )}
                  value={loanRepayAmount}
                  onChange={(e) => setLoanRepayAmount(e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: 'var(--space-3)',
                  justifyContent: 'flex-end',
                  marginTop: 'var(--space-2)'
                }}
              >
                <button
                  onClick={() => {
                    setShowRepayLoanModal(null)
                    setLoanRepayAmount('')
                  }}
                  className="btn btn-ghost"
                >
                  {t.confirmNo}
                </button>
                <button
                  onClick={handleRepayLoan}
                  className="btn btn-success"
                  disabled={
                    !loanRepayAmount ||
                    parseInt(loanRepayAmount) <= 0 ||
                    parseInt(loanRepayAmount) > balance
                  }
                >
                  {t.loanRepayBtn}
                </button>
              </div>
            </div>
          )}

          {/* Insufficient Points Modal */}
          {showInsufficientPointsModal && (
            <div
              className="glass-card"
              style={{
                padding: 'var(--space-6)',
                maxWidth: '400px',
                width: '90%',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-4)',
                border: '1px solid var(--color-accent-danger)',
                background: 'var(--color-bg-secondary)',
                animation: 'scaleIn var(--transition-fast)'
              }}
            >
              <h3
                style={{
                  fontSize: 'var(--font-size-lg)',
                  fontWeight: 700,
                  color: 'var(--color-accent-danger)',
                  margin: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <AlertTriangleIcon size={20} color="var(--color-accent-danger)" /> {language === 'en' ? 'Insufficient Points' : 'Không Đủ Điểm'}
              </h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.5 }}>
                {language === 'en'
                  ? 'You do not have enough Vault Credits to make a loan repayment. Earn points by completing your pending tasks first!'
                  : 'Bạn không có đủ Điểm Tích Lũy để thanh toán khoản vay. Hãy hoàn thành các nhiệm vụ để tích lũy thêm điểm!'}
              </p>

              <div
                style={{
                  display: 'flex',
                  gap: 'var(--space-3)',
                  justifyContent: 'flex-end',
                  marginTop: 'var(--space-2)'
                }}
              >
                <button
                  onClick={() => setShowInsufficientPointsModal(false)}
                  className="btn btn-ghost"
                >
                  {language === 'en' ? 'Close' : 'Đóng'}
                </button>
                <button
                  onClick={() => {
                    setShowInsufficientPointsModal(false)
                    navigate('tasks')
                  }}
                  className="btn btn-primary"
                >
                  {language === 'en' ? 'Go to Tasks' : 'Đi tới Nhiệm vụ'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Evidence Submission Modal */}
      {showEvidenceModal && (
        <div style={backdropStyle}>
          <div
            className="glass-card animate-scale-in"
            style={{
              padding: 'var(--space-6)',
              maxWidth: '500px',
              width: '90%',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-4)',
              background: 'var(--color-bg-secondary)'
            }}
          >
            <h3
              style={{
                fontSize: 'var(--font-size-lg)',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                margin: 0
              }}
            >
              <AwardIcon size={20} color="var(--color-accent-primary)" /> {t.evidenceModalTitle}
            </h3>
            <p
              style={{
                fontSize: 'var(--font-size-xs)',
                color: 'var(--color-text-secondary)',
                margin: '0 0 var(--space-2) 0',
                lineHeight: '1.4'
              }}
            >
              {language === 'en'
                ? 'Drag & drop or click (+) to upload (Max 9 images). Click any preview to see full image.'
                : 'Kéo thả hoặc click vào ô trống (+) để tải lên (Tối đa 9 ảnh). Click vào ảnh xem trước để xem ảnh đầy đủ.'}
            </p>

            <input
              type="file"
              id="dashboard-evidence-file-input"
              accept="image/*"
              multiple
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 'var(--space-3)',
                marginTop: 'var(--space-1)'
              }}
            >
              {Array.from({ length: 9 }).map((_, i) => {
                const hasImage = i < evidencePreviews.length
                if (hasImage) {
                  return (
                    <div
                      key={i}
                      style={{
                        position: 'relative',
                        aspectRatio: '1',
                        borderRadius: 'var(--radius-md)',
                        overflow: 'hidden',
                        border: '1px solid var(--color-border)',
                        background: 'var(--color-bg-tertiary)',
                        boxShadow: 'var(--shadow-sm)'
                      }}
                    >
                      <img
                        src={evidencePreviews[i]}
                        alt={`Preview ${i}`}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          cursor: 'zoom-in'
                        }}
                        onClick={(e) => {
                          e.stopPropagation()
                          setLightboxImage(evidencePreviews[i])
                        }}
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleRemoveFile(i)
                        }}
                        style={{
                          position: 'absolute',
                          top: '4px',
                          right: '4px',
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          background: 'rgba(239, 68, 68, 0.9)',
                          color: 'white',
                          border: 'none',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '10px',
                          fontWeight: 'bold',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  )
                } else {
                  const isNextSlot = i === evidencePreviews.length
                  return (
                    <div
                      key={i}
                      onClick={() => document.getElementById('dashboard-evidence-file-input')?.click()}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      style={{
                        aspectRatio: '1',
                        borderRadius: 'var(--radius-md)',
                        border:
                          '2px dashed ' +
                          (isDragging && isNextSlot
                            ? 'var(--color-accent-primary-light)'
                            : 'var(--color-border)'),
                        background:
                          isDragging && isNextSlot
                            ? 'rgba(99, 102, 241, 0.1)'
                            : 'var(--color-bg-tertiary)',
                        cursor: 'pointer',
                        transition: 'all var(--transition-fast)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '28px',
                        fontWeight: 500,
                        color: 'var(--color-text-muted)',
                        userSelect: 'none',
                        boxShadow: 'var(--shadow-sm)'
                      }}
                    >
                      +
                    </div>
                  )
                }
              })}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <label
                style={{
                  fontSize: 'var(--font-size-sm)',
                  color: 'var(--color-text-secondary)'
                }}
              >
                {language === 'en' ? 'Notes (Optional):' : 'Ghi chú (Không bắt buộc):'}
              </label>
              <textarea
                className="input-field"
                placeholder={t.evidenceNotesLabel}
                value={evidenceNotes}
                onChange={(e) => setEvidenceNotes(e.target.value)}
                style={{ width: '100%', minHeight: '60px', resize: 'vertical' }}
              />
            </div>

            <div
              style={{
                display: 'flex',
                gap: 'var(--space-3)',
                justifyContent: 'flex-end',
                marginTop: 'var(--space-2)'
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setShowEvidenceModal(false)
                  resetEvidenceForm()
                }}
                className="btn btn-ghost"
              >
                {t.completeNo}
              </button>
              <button
                type="button"
                onClick={handleSubmitEvidence}
                className="btn btn-primary"
                disabled={evidencePaths.length === 0}
              >
                {t.completeYes}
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
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)')
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)')
            }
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
