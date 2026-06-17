import React, { useEffect, useState } from 'react'
import { useTaskStore } from '../stores/taskStore'
import { useUiStore } from '../stores/uiStore'
import { translations } from '../utils/translations'
import { endOfDay, endOfWeek, endOfMonth, endOfYear } from 'date-fns'
import { Task } from '../types'


const getDifficultyStars = (diff: string) => {
  switch (diff) {
    case 'easy':
      return 1
    case 'medium':
      return 2
    case 'hard':
      return 3
    case 'epic':
      return 4
    default:
      return 2
  }
}

const StarRating: React.FC<{ difficulty: 'easy' | 'medium' | 'hard' | 'epic'; tooltip: string }> = ({ difficulty, tooltip }) => {
  const starCount = getDifficultyStars(difficulty)

  return (
    <div
      className={`task-star-rating difficulty-${difficulty}`}
      title={tooltip}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        background: 'rgba(255, 255, 255, 0.03)',
        padding: '4px 10px',
        borderRadius: 'var(--radius-full)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.15)',
        transition: 'all 200ms ease',
        cursor: 'default'
      }}
    >
      {/* Stars */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
        {Array.from({ length: 4 }).map((_, i) => {
          const isFilled = i < starCount
          return (
            <svg
              key={i}
              width="15"
              height="15"
              viewBox="0 0 24 24"
              style={{
                transition: 'transform 200ms ease',
                transform: isFilled ? 'scale(1)' : 'scale(0.9)',
                opacity: isFilled ? 1 : 0.25,
                flexShrink: 0
              }}
            >
              <path
                d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                fill={isFilled ? '#eab308' : 'transparent'}
                stroke={isFilled ? '#eab308' : 'var(--color-text-muted)'}
                strokeWidth={isFilled ? '1' : '1.5'}
                strokeLinejoin="round"
              />
            </svg>
          )
        })}
      </div>
    </div>
  )
}


// Icons
const PlusIcon = ({ size = 16, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
)

const TargetIcon = ({ size = 14, color = 'var(--color-accent-primary)' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </svg>
)

const ClockIcon = ({ size = 14, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
)

const CheckIcon = ({ size = 12, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

const FolderIcon = ({ size = 14, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
  </svg>
)

const LinkIcon = ({ size = 14, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
)

const FileTextIcon = ({ size = 14, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <polyline points="10 9 9 9 8 9" />
  </svg>
)

const AlertTriangleIcon = ({ size = 20, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
)

const AwardIcon = ({ size = 20, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="8" r="7" />
    <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
  </svg>
)

const SearchIcon = ({ size = 20, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
)

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = (error) => reject(error)
  })
}

export const TasksPage: React.FC = () => {
  const { tasks, fetchTasks, createTask, completeTask } = useTaskStore()
  const { language } = useUiStore()
  const t = translations[language]

  const [newTitle, setNewTitle] = useState('')
  const [definitionOfDone, setDefinitionOfDone] = useState('')
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard' | 'epic'>('medium')
  const [category, setCategory] = useState<'work' | 'study' | 'health' | 'personal' | 'general'>(
    'work'
  )

  // Deadline States
  const [deadlineType, setDeadlineType] = useState<
    'today' | 'week' | 'month' | 'year' | 'specific'
  >('today')
  const [specificDate, setSpecificDate] = useState('')

  // Confirmation Modal States
  const [showCommitConfirm, setShowCommitConfirm] = useState(false)

  // Tab & Modal Rework States
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false)
  const [activeTab, setActiveTab] = useState<'todo' | 'danger' | 'completed'>('todo')
  const [now, setNow] = useState(Date.now())

  // Evidence Upload States
  const [showEvidenceModal, setShowEvidenceModal] = useState(false)
  const [evidenceTaskId, setEvidenceTaskId] = useState<string | null>(null)
  const [evidencePaths, setEvidencePaths] = useState<string[]>([])
  const [evidenceNotes, setEvidenceNotes] = useState('')
  const [evidenceFiles, setEvidenceFiles] = useState<File[]>([])
  const [evidencePreviews, setEvidencePreviews] = useState<string[]>([])
  const [isDragging, setIsDragging] = useState(false)
  // Evidence Viewing State
  const [showEvidenceDetails, setShowEvidenceDetails] = useState<Task | null>(null)
  const [lightboxImage, setLightboxImage] = useState<string | null>(null)
  const [evidenceImagesBase64, setEvidenceImagesBase64] = useState<string[]>([])

  useEffect(() => {
    fetchTasks()
  }, [])

  // Timer to tick every 10 seconds for real-time remaining calculations
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now())
    }, 10000)
    return () => clearInterval(timer)
  }, [])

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
  }

  const handleCommitClick = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim() || !definitionOfDone.trim()) return
    if (deadlineType === 'specific' && !specificDate) {
      alert(t.specificDateRequired)
      return
    }
    setShowCommitConfirm(true)
  }

  const handleConfirmCommit = () => {
    let dueDate: string | undefined = undefined

    const currentDate = new Date()
    switch (deadlineType) {
      case 'today':
        dueDate = endOfDay(currentDate).toISOString()
        break
      case 'week':
        dueDate = endOfWeek(currentDate, { weekStartsOn: 1 }).toISOString()
        break
      case 'month':
        dueDate = endOfMonth(currentDate).toISOString()
        break
      case 'year':
        dueDate = endOfYear(currentDate).toISOString()
        break
      case 'specific':
        if (specificDate) {
          dueDate = new Date(specificDate).toISOString()
        }
        break
    }

    createTask(newTitle, { difficulty, category, dueDate, definitionOfDone })
    setNewTitle('')
    setDefinitionOfDone('')
    setDeadlineType('today')
    setSpecificDate('')
    setShowCommitConfirm(false)
    setShowCreateTaskModal(false)
  }

  const getLocalizedCategory = (cat: string) => {
    switch (cat) {
      case 'work':
        return t.categoryWork
      case 'study':
        return t.categoryStudy
      case 'health':
        return t.categoryHealth
      case 'personal':
        return t.categoryPersonal
      default:
        return cat
    }
  }

  const getLocalizedDifficulty = (diff: string) => {
    switch (diff) {
      case 'easy':
        return t.difficultyEasy
      case 'medium':
        return t.difficultyMedium
      case 'hard':
        return t.difficultyHard
      case 'epic':
        return t.difficultyEpic
      default:
        return diff
    }
  }

  const getLocalizedStatus = (status: string) => {
    switch (status) {
      case 'pending':
        return t.statusPending
      case 'completed':
        return t.statusCompleted
      case 'failed':
        return t.statusFailed
      default:
        return status
    }
  }

  // Filter categories
  const todoTasks = tasks.filter(
    (t) =>
      t.status === 'pending' &&
      (!t.dueDate || new Date(t.dueDate).getTime() - now > 3600000)
  )

  const dangerTasks = tasks.filter(
    (t) =>
      t.status === 'pending' &&
      t.dueDate &&
      new Date(t.dueDate).getTime() - now <= 3600000
  )

  const completedTasks = tasks.filter(
    (t) => t.status === 'completed' || t.status === 'failed'
  )

  const getFilteredTasks = () => {
    switch (activeTab) {
      case 'todo':
        return todoTasks
      case 'danger':
        return dangerTasks
      case 'completed':
        return completedTasks
      default:
        return todoTasks
    }
  }

  const filteredTasks = getFilteredTasks()

  const getRemainingTimeText = (dueDateStr: string) => {
    const diff = new Date(dueDateStr).getTime() - now
    if (diff <= 0) return language === 'en' ? 'Expired' : 'Đã hết hạn'

    const minutes = Math.floor(diff / 60000)
    if (minutes < 60) {
      return language === 'en' ? `${minutes}m left` : `${minutes}p còn lại`
    }

    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60
    if (hours < 24) {
      return language === 'en'
        ? `${hours}h ${remainingMinutes}m left`
        : `${hours}g ${remainingMinutes}p còn lại`
    }

    const days = Math.floor(hours / 24)
    const remainingHours = hours % 24
    return language === 'en'
      ? `${days}d ${remainingHours}h left`
      : `${days}ngày ${remainingHours}g còn lại`
  }

  const backdropStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.75)',
    backdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    animation: 'fadeIn var(--transition-fast)'
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-6)',
        position: 'relative'
      }}
      className="animate-fade"
    >
      {/* Top Header Row with Tabs and Add Task Button */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 'var(--space-4)',
          flexWrap: 'wrap',
          borderBottom: '1px solid var(--color-border)',
          paddingBottom: 'var(--space-4)'
        }}
      >
        {/* Left Side: Tabs */}
        <div
          style={{
            display: 'flex',
            background: 'var(--color-bg-secondary)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            padding: '4px',
            gap: '4px'
          }}
        >
          {(['todo', 'danger', 'completed'] as const).map((tab) => {
            const isActive = activeTab === tab
            let label = ''
            let count = 0

            if (tab === 'todo') {
              label = language === 'en' ? 'Todo' : 'Cần làm'
              count = todoTasks.length
            } else if (tab === 'danger') {
              label = language === 'en' ? 'Danger' : 'Nguy hiểm'
              count = dangerTasks.length
            } else if (tab === 'completed') {
              label = language === 'en' ? 'Completed' : 'Hoàn thành'
              count = completedTasks.length
            }

            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                style={{
                  background: isActive ? 'var(--color-bg-tertiary)' : 'transparent',
                  border: isActive ? '1px solid var(--color-border-accent)' : '1px solid transparent',
                  color: isActive ? 'var(--color-accent-primary-light)' : 'var(--color-text-secondary)',
                  padding: 'var(--space-2) var(--space-4)',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: 'var(--font-size-sm)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-2)',
                  transition: 'all var(--transition-fast)'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = 'var(--color-text-primary)'
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = 'var(--color-text-secondary)'
                    e.currentTarget.style.background = 'transparent'
                  }
                }}
              >
                {label}
                <span
                  style={{
                    background: tab === 'danger' && count > 0
                      ? 'var(--color-accent-danger)'
                      : 'var(--color-bg-tertiary)',
                    color: tab === 'danger' && count > 0 ? '#fff' : 'var(--color-text-muted)',
                    fontSize: 'var(--font-size-xs)',
                    padding: '2px 6px',
                    borderRadius: 'var(--radius-full)',
                    minWidth: '20px',
                    textAlign: 'center',
                    fontWeight: 700
                  }}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Right Side: Add Task Button */}
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowCreateTaskModal(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)'
          }}
        >
          <PlusIcon size={16} /> {language === 'en' ? 'Add Task' : 'Thêm nhiệm vụ'}
        </button>
      </div>

      {/* Task List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {filteredTasks.length === 0 ? (
          <div
            className="glass-card"
            style={{
              padding: 'var(--space-8)',
              textAlign: 'center',
              color: 'var(--color-text-muted)',
              fontSize: 'var(--font-size-sm)'
            }}
          >
            {activeTab === 'todo' && (language === 'en' ? 'No pending tasks left. Go take a break!' : 'Không còn nhiệm vụ cần làm. Hãy nghỉ ngơi!')}
            {activeTab === 'danger' && (language === 'en' ? 'No urgent tasks. Good job!' : 'Không có nhiệm vụ khẩn cấp. Rất tốt!')}
            {activeTab === 'completed' && (language === 'en' ? 'No completed tasks yet. Keep moving forward!' : 'Chưa hoàn thành nhiệm vụ nào. Cố gắng lên!')}
          </div>
        ) : (
          filteredTasks.map((task) => {
            const hasEvidence = task.status === 'completed' && task.evidenceType
            const isCompleted = task.status === 'completed'
            const isFailed = task.status === 'failed'
            const isPending = task.status === 'pending'
            return (
              <div
                key={task.id}
                className="glass-card"
                onClick={() => {
                  if (hasEvidence) {
                    setShowEvidenceDetails(task)
                  }
                }}
                style={{
                  display: 'flex',
                  alignItems: 'stretch',
                  padding: 0,
                  cursor: hasEvidence ? 'pointer' : 'default',
                  overflow: 'hidden',
                  minHeight: '112px'
                }}
              >
                {/* Rotated Category Vertical Strip */}
                <div className={`task-category-strip cat-${task.category}`}>
                  <span className="task-category-text">
                    {getLocalizedCategory(task.category)}
                  </span>
                </div>

                {/* Right Side Content Area */}
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: 'var(--space-4) var(--space-6)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                    <div>
                      <h3
                        style={{
                          fontSize: 'var(--font-size-base)',
                          fontWeight: 700,
                          letterSpacing: '-0.01em',
                          marginBottom: '6px',
                          textDecoration: isCompleted ? 'line-through' : 'none',
                          textTransform: 'uppercase',
                          color:
                            isCompleted || isFailed
                              ? 'var(--color-text-muted)'
                              : 'var(--color-text-primary)'
                        }}
                      >
                        {task.title}
                      </h3>
                      {task.definitionOfDone && (
                        <p
                          style={{
                            fontSize: 'var(--font-size-xs)',
                            color: 'var(--color-text-secondary)',
                            margin: '0 0 8px 0',
                            fontStyle: 'italic',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            opacity: 0.95
                          }}
                        >
                          <TargetIcon size={12} color="var(--color-text-muted)" /> 
                          <span style={{ fontWeight: 600, color: 'var(--color-text-secondary)' }}>DoD:</span> {task.definitionOfDone}
                        </p>
                      )}
                      <div
                        style={{
                          display: 'flex',
                          gap: 'var(--space-3)',
                          alignItems: 'center',
                          marginTop: 'var(--space-1)',
                          flexWrap: 'wrap'
                        }}
                      >
                        {/* Difficulty Stars */}
                        <StarRating difficulty={task.difficulty as any} tooltip={getLocalizedDifficulty(task.difficulty)} />

                      {task.status !== 'pending' && task.status !== 'completed' && (
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-sm)',
                            background: 'rgba(239, 68, 68, 0.12)',
                            color: 'var(--color-accent-danger)',
                            border: '1px solid rgba(239, 68, 68, 0.2)'
                          }}
                        >
                          {getLocalizedStatus(task.status)}
                        </span>
                      )}
                      {task.dueDate && (
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-sm)',
                            background: isPending && new Date(task.dueDate).getTime() - now <= 3600000
                              ? 'rgba(239, 68, 68, 0.08)'
                              : 'rgba(245, 158, 11, 0.08)',
                            border: isPending && new Date(task.dueDate).getTime() - now <= 3600000
                              ? '1px solid rgba(239, 68, 68, 0.2)'
                              : '1px solid rgba(245, 158, 11, 0.2)',
                            color:
                              isPending && new Date(task.dueDate).getTime() - now <= 3600000
                                ? 'var(--color-accent-danger)'
                                : 'var(--color-accent-warning)'
                          }}
                        >
                          <ClockIcon size={12} color="currentColor" /> {new Date(task.dueDate).toLocaleString()}
                          {isPending && ` (${getRemainingTimeText(task.dueDate)})`}
                        </span>
                      )}
                      {isCompleted && task.evidenceType && (
                        <span
                          style={{
                            fontSize: 'var(--font-size-xs)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 'var(--space-1)'
                          }}
                        >
                          <span style={{ color: 'var(--color-text-muted)' }}>
                            {t.evidenceSavedLabel}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setShowEvidenceDetails(task)
                            }}
                            style={{
                              background: 'var(--color-bg-tertiary)',
                              border: '1px solid var(--color-border)',
                              borderRadius: 'var(--radius-sm)',
                              color: 'var(--color-accent-primary-light)',
                              padding: '2px 8px',
                              fontSize: 'var(--font-size-xs)',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px'
                            }}
                          >
                            {task.evidenceType === 'file' ? (
                              <FolderIcon size={12} />
                            ) : task.evidenceType === 'link' ? (
                              <LinkIcon size={12} />
                            ) : (
                              <FileTextIcon size={12} />
                            )}{' '}
                            {t.viewEvidence}
                          </button>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div
                  style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {isPending && (
                    <button
                      type="button"
                      className="btn btn-success"
                      style={{
                        padding: '8px 16px',
                        fontSize: 'var(--font-size-xs)',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: '0 4px 12px rgba(16, 185, 129, 0.15)',
                        borderRadius: 'var(--radius-md)',
                        cursor: 'pointer'
                      }}
                      onClick={(e) => {
                        e.stopPropagation()
                        setEvidenceTaskId(task.id)
                        setShowEvidenceModal(true)
                      }}
                    >
                      <CheckIcon size={12} /> {language === 'en' ? 'Complete' : 'Hoàn thành'}
                    </button>
                  )}
                  {isFailed ? (
                    <span
                      style={{
                        color: 'var(--color-accent-danger)',
                        fontSize: 'var(--font-size-base)',
                        fontWeight: 700,
                        whiteSpace: 'nowrap'
                      }}
                    >
                      -{task.pointsReward * 2} {t.pointsVal}
                    </span>
                  ) : (
                    <span
                      style={{
                        color: 'var(--color-accent-success)',
                        fontSize: 'var(--font-size-base)',
                        fontWeight: 700,
                        whiteSpace: 'nowrap'
                      }}
                    >
                      +{task.pointsReward} {t.pointsVal}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )
          })
        )}
      </div>

      {/* Create Task Modal */}
      {showCreateTaskModal && (
        <div style={backdropStyle}>
          <div
            className="glass-card animate-scale-in"
            style={{
              padding: 'var(--space-6)',
              borderRadius: 'var(--radius-lg)',
              maxWidth: '600px',
              width: '90%',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-4)',
              boxShadow: 'var(--shadow-lg)',
              borderColor: 'var(--color-border-accent)',
              background: 'var(--color-bg-secondary)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <FileTextIcon size={20} color="var(--color-accent-primary)" /> {language === 'en' ? 'Declare New Task' : 'Khai báo nhiệm vụ mới'}
              </h3>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setShowCreateTaskModal(false)}
                style={{
                  padding: 'var(--space-1) var(--space-2)',
                  border: 'none',
                  fontSize: 'var(--font-size-base)',
                  minWidth: 'unset',
                  height: 'unset'
                }}
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleCommitClick}
              style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                <label style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                  {language === 'en' ? 'Task Title:' : 'Tên nhiệm vụ:'}
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder={t.declareTask}
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                  <label style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                    {language === 'en' ? 'Category:' : 'Danh mục:'}
                  </label>
                  <select
                    className="input-field"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                  >
                    <option value="work">{t.categoryWork}</option>
                    <option value="study">{t.categoryStudy}</option>
                    <option value="health">{t.categoryHealth}</option>
                    <option value="personal">{t.categoryPersonal}</option>
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                  <label style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                    {language === 'en' ? 'Difficulty:' : 'Độ khó:'}
                  </label>
                  <select
                    className="input-field"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as any)}
                  >
                    <option value="easy">
                      {t.difficultyEasy} (+15 {t.pointsVal})
                    </option>
                    <option value="medium">
                      {t.difficultyMedium} (+30 {t.pointsVal})
                    </option>
                    <option value="hard">
                      {t.difficultyHard} (+60 {t.pointsVal})
                    </option>
                    <option value="epic">
                      {t.difficultyEpic} (+120 {t.pointsVal})
                    </option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                <label
                  style={{
                    fontSize: 'var(--font-size-xs)',
                    fontWeight: 600,
                    color: 'var(--color-text-secondary)'
                  }}
                >
                  {t.dodLabel}
                </label>
                <textarea
                  className="input-field"
                  style={{ width: '100%', minHeight: '80px', resize: 'vertical' }}
                  placeholder={t.dodPlaceholder}
                  value={definitionOfDone}
                  onChange={(e) => setDefinitionOfDone(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)', alignItems: 'end' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                  <label
                    style={{
                      fontSize: 'var(--font-size-xs)',
                      fontWeight: 600,
                      color: 'var(--color-text-secondary)'
                    }}
                  >
                    {t.deadlineLabel}
                  </label>
                  <select
                    className="input-field"
                    value={deadlineType}
                    onChange={(e) => setDeadlineType(e.target.value as any)}
                  >
                    <option value="today">{t.deadlineToday}</option>
                    <option value="week">{t.deadlineWeek}</option>
                    <option value="month">{t.deadlineMonth}</option>
                    <option value="year">{t.deadlineYear}</option>
                    <option value="specific">{t.deadlineSpecific}</option>
                  </select>
                </div>

                {deadlineType === 'specific' ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                    <label
                      style={{
                        fontSize: 'var(--font-size-xs)',
                        fontWeight: 600,
                        color: 'var(--color-text-secondary)'
                      }}
                    >
                      {language === 'en' ? 'Select Date & Time:' : 'Chọn ngày & giờ:'}
                    </label>
                    <input
                      type="datetime-local"
                      className="input-field"
                      value={specificDate}
                      onChange={(e) => setSpecificDate(e.target.value)}
                      required
                    />
                  </div>
                ) : (
                  <div />
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: 'var(--space-3)',
                  justifyContent: 'flex-end',
                  marginTop: 'var(--space-4)'
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowCreateTaskModal(false)}
                  className="btn btn-ghost"
                >
                  {language === 'en' ? 'Cancel' : 'Hủy bỏ'}
                </button>
                <button type="submit" className="btn btn-primary">
                  {t.commitTask}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Commit Confirmation Modal */}
      {showCommitConfirm && (
        <div style={{ ...backdropStyle, zIndex: 1050 }}>
          <div
            className="glass-card animate-scale-in"
            style={{
              padding: 'var(--space-6)',
              borderRadius: 'var(--radius-lg)',
              maxWidth: '450px',
              width: '90%',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-4)',
              boxShadow: 'var(--shadow-lg)',
              borderColor: 'var(--color-border-accent)',
              background: 'var(--color-bg-secondary)'
            }}
          >
            <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <AlertTriangleIcon size={20} color="var(--color-accent-warning)" /> {t.confirmTaskTitle}
            </h3>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              {t.confirmTaskMessage}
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
                type="button"
                onClick={() => setShowCommitConfirm(false)}
                className="btn btn-ghost"
              >
                {t.confirmNo}
              </button>
              <button type="button" onClick={handleConfirmCommit} className="btn btn-primary">
                {t.confirmYes}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Evidence Submission Modal */}
      {showEvidenceModal && (
        <div style={backdropStyle}>
          <div
            className="glass-card animate-scale-in"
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
              background: 'var(--color-bg-secondary)'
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
              <AwardIcon size={20} color="var(--color-accent-success)" /> {t.evidenceModalTitle}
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
              id="evidence-file-input"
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
                      onClick={() => document.getElementById('evidence-file-input')?.click()}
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

      {/* Evidence Details Modal */}
      {showEvidenceDetails && (
        <div style={backdropStyle}>
          <div
            className="glass-card animate-scale-in"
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
              background: 'var(--color-bg-secondary)'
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
              <SearchIcon size={20} color="var(--color-accent-primary)" /> {language === 'en' ? 'Work Evidence Details' : 'Chi tiết minh chứng công việc'}
            </h3>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-3)',
                marginTop: 'var(--space-2)'
              }}
            >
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

      {/* Global SVG Gradients for Stars */}
      <svg width="0" height="0" style={{ position: 'absolute', zIndex: -1 }}>
        <defs>
          {/* Easy: Emerald */}
          <linearGradient id="star-grad-easy" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          {/* Medium: Violet */}
          <linearGradient id="star-grad-medium" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
          {/* Hard: Amber */}
          <linearGradient id="star-grad-hard" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
          {/* Epic: Rose/Red */}
          <linearGradient id="star-grad-epic" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#e11d48" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  )
}
