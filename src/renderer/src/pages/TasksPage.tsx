import React, { useEffect, useState } from 'react'
import { useTaskStore } from '../stores/taskStore'
import { useUiStore } from '../stores/uiStore'
import { translations } from '../utils/translations'
import { endOfDay, endOfWeek, endOfMonth, endOfYear } from 'date-fns'
import { Task } from '../types'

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

    const now = new Date()
    switch (deadlineType) {
      case 'today':
        dueDate = endOfDay(now).toISOString()
        break
      case 'week':
        dueDate = endOfWeek(now, { weekStartsOn: 1 }).toISOString()
        break
      case 'month':
        dueDate = endOfMonth(now).toISOString()
        break
      case 'year':
        dueDate = endOfYear(now).toISOString()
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
      {/* Create Task Form */}
      <form
        onSubmit={handleCommitClick}
        className="glass-panel"
        style={{
          padding: 'var(--space-5)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-4)'
        }}
      >
        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="input-field"
            style={{ flex: 1, minWidth: '200px' }}
            placeholder={t.declareTask}
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <select
            className="input-field"
            style={{ width: '150px' }}
            value={category}
            onChange={(e) => setCategory(e.target.value as any)}
          >
            <option value="work">{t.categoryWork}</option>
            <option value="study">{t.categoryStudy}</option>
            <option value="health">{t.categoryHealth}</option>
            <option value="personal">{t.categoryPersonal}</option>
          </select>
          <select
            className="input-field"
            style={{ width: '220px' }}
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
            style={{ width: '100%', minHeight: '60px', resize: 'vertical' }}
            placeholder={t.dodPlaceholder}
            value={definitionOfDone}
            onChange={(e) => setDefinitionOfDone(e.target.value)}
          />
        </div>

        {/* Deadline Options */}
        <div
          style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center', flexWrap: 'wrap' }}
        >
          <span
            style={{
              fontSize: 'var(--font-size-sm)',
              color: 'var(--color-text-secondary)',
              fontWeight: 600
            }}
          >
            {t.deadlineLabel}
          </span>
          <select
            className="input-field"
            style={{ width: '200px' }}
            value={deadlineType}
            onChange={(e) => setDeadlineType(e.target.value as any)}
          >
            <option value="today">{t.deadlineToday}</option>
            <option value="week">{t.deadlineWeek}</option>
            <option value="month">{t.deadlineMonth}</option>
            <option value="year">{t.deadlineYear}</option>
            <option value="specific">{t.deadlineSpecific}</option>
          </select>

          {deadlineType === 'specific' && (
            <input
              type="datetime-local"
              className="input-field"
              style={{ width: '220px' }}
              value={specificDate}
              onChange={(e) => setSpecificDate(e.target.value)}
            />
          )}

          <button type="submit" className="btn btn-primary" style={{ marginLeft: 'auto' }}>
            {t.commitTask}
          </button>
        </div>
      </form>

      {/* Task List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {tasks
          .filter((t) => t.status !== 'archived')
          .map((task) => {
            const hasEvidence = task.status === 'completed' && task.evidenceType
            return (
              <div
                key={task.id}
                className="glass-panel"
                onClick={() => {
                  if (hasEvidence) {
                    setShowEvidenceDetails(task)
                  }
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: 'var(--space-4) var(--space-5)',
                  borderRadius: 'var(--radius-lg)',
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
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                  <input
                    type="checkbox"
                    checked={task.status === 'completed'}
                    disabled={task.status === 'completed' || task.status === 'failed'}
                    onChange={() => {
                      setEvidenceTaskId(task.id)
                      setShowEvidenceModal(true)
                    }}
                    onClick={(e) => e.stopPropagation()}
                    style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                  />
                  <div>
                    <h3
                      style={{
                        fontSize: 'var(--font-size-base)',
                        textDecoration: task.status === 'completed' ? 'line-through' : 'none',
                        color:
                          task.status === 'completed' || task.status === 'failed'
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
                          color: 'var(--color-text-muted)',
                          margin: 'var(--space-1) 0 0 0',
                          fontStyle: 'italic'
                        }}
                      >
                        🎯 DoD: {task.definitionOfDone}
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
                      <span
                        style={{
                          fontSize: 'var(--font-size-xs)',
                          color: 'var(--color-text-muted)'
                        }}
                      >
                        {getLocalizedCategory(task.category)} •{' '}
                        {getLocalizedDifficulty(task.difficulty)}
                      </span>
                      <span
                        style={{
                          fontSize: 'var(--font-size-xs)',
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-sm)',
                          background: 'var(--color-bg-tertiary)',
                          color: 'var(--color-text-secondary)'
                        }}
                      >
                        {getLocalizedStatus(task.status)}
                      </span>
                      {task.dueDate && (
                        <span
                          style={{
                            fontSize: 'var(--font-size-xs)',
                            color: 'var(--color-accent-warning)'
                          }}
                        >
                          ⏱️ {new Date(task.dueDate).toLocaleString()}
                        </span>
                      )}
                      {task.status === 'completed' && task.evidenceType && (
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
                            {task.evidenceType === 'file'
                              ? '📁'
                              : task.evidenceType === 'link'
                                ? '🔗'
                                : '📝'}{' '}
                            {t.viewEvidence}
                          </button>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div
                  style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {task.status === 'pending' && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{
                        padding: 'var(--space-2) var(--space-4)',
                        fontSize: 'var(--font-size-xs)'
                      }}
                      onClick={(e) => {
                        e.stopPropagation()
                        setEvidenceTaskId(task.id)
                        setShowEvidenceModal(true)
                      }}
                    >
                      ✔️ {language === 'en' ? 'Complete' : 'Hoàn thành'}
                    </button>
                  )}
                  <span style={{ color: 'var(--color-accent-success)', fontWeight: 600 }}>
                    +{task.pointsReward} {t.pointsVal}
                  </span>
                </div>
              </div>
            )
          })}
      </div>

      {/* Custom Modal Backdrop */}
      {(showCommitConfirm || showEvidenceModal || showEvidenceDetails) && (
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
          {/* Commit Confirmation Modal */}
          {showCommitConfirm && (
            <div
              className="glass-panel"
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
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700 }}>
                ⚠️ {t.confirmTaskTitle}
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
          )}

          {/* Evidence Submission Modal */}
          {showEvidenceModal && (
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
                🏆 {t.evidenceModalTitle}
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

              {/* Hidden File Input */}
              <input
                type="file"
                id="evidence-file-input"
                accept="image/*"
                multiple
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />

              {/* 3x3 Grid with previews and slots */}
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

              {/* Notes field */}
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

              {/* Submit Buttons */}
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
          )}

          {/* Evidence Details Modal */}
          {showEvidenceDetails && (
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
      )}
    </div>
  )
}
