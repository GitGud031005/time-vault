import React, { useEffect, useState } from 'react'
import { useTaskStore } from '../stores/taskStore'
import { useUiStore } from '../stores/uiStore'
import { translations } from '../utils/translations'
import { endOfDay, endOfWeek, endOfMonth, endOfYear } from 'date-fns'
import { Task } from '../types'

export const TasksPage: React.FC = () => {
  const { tasks, fetchTasks, createTask, completeTask, deleteTask } = useTaskStore()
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
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null) // Stores taskId to delete

  // Evidence Upload States
  const [showEvidenceModal, setShowEvidenceModal] = useState(false)
  const [evidenceTaskId, setEvidenceTaskId] = useState<string | null>(null)
  const [evidenceType, setEvidenceType] = useState<'file' | 'link' | 'text'>('file')
  const [evidencePath, setEvidencePath] = useState('')
  const [evidenceNotes, setEvidenceNotes] = useState('')
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null)
  const [dodConfirmed, setDodConfirmed] = useState(false)

  // Evidence Viewing State
  const [showEvidenceDetails, setShowEvidenceDetails] = useState<Task | null>(null)

  const currentTaskForEvidence = tasks.find((t) => t.id === evidenceTaskId)

  useEffect(() => {
    fetchTasks()
  }, [])

  const resetEvidenceForm = () => {
    setEvidenceTaskId(null)
    setEvidenceType('file')
    setEvidencePath('')
    setEvidenceNotes('')
    setEvidenceFile(null)
    setDodConfirmed(false)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setEvidenceFile(file)
      const absolutePath = (file as any).path || file.name
      setEvidencePath(absolutePath)
    }
  }

  const handleSubmitEvidence = () => {
    if (!evidenceTaskId || !evidencePath) return
    const currentTask = tasks.find((t) => t.id === evidenceTaskId)
    if (currentTask?.definitionOfDone && !dodConfirmed) return

    completeTask(evidenceTaskId, {
      type: evidenceType,
      path: evidencePath,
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

  const handleConfirmDelete = () => {
    if (showDeleteConfirm) {
      deleteTask(showDeleteConfirm)
      setShowDeleteConfirm(null)
    }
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
          .map((task) => (
            <div
              key={task.id}
              className="glass-panel"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: 'var(--space-4) var(--space-5)',
                borderRadius: 'var(--radius-lg)'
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
                      style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}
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
                          onClick={() => setShowEvidenceDetails(task)}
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

              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                <span style={{ color: 'var(--color-accent-success)', fontWeight: 600 }}>
                  +{task.pointsReward} {t.pointsVal}
                </span>
                <button
                  onClick={() => setShowDeleteConfirm(task.id)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '1.2rem'
                  }}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
      </div>

      {/* Custom Modal Backdrop */}
      {(showCommitConfirm || showDeleteConfirm || showEvidenceModal || showEvidenceDetails) && (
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

          {/* Delete Confirmation Modal */}
          {showDeleteConfirm && (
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
                borderColor: 'var(--color-accent-danger)',
                background: 'var(--color-bg-secondary)'
              }}
            >
              <h3
                style={{
                  fontSize: 'var(--font-size-lg)',
                  fontWeight: 700,
                  color: 'var(--color-accent-danger)'
                }}
              >
                🚨 {language === 'en' ? 'Archive Task?' : 'Lưu trữ nhiệm vụ?'}
              </h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                {language === 'en'
                  ? 'Since this task is permanent, it will be moved to archives and hidden from your active list. Proceed?'
                  : 'Vì đây là nhiệm vụ vĩnh viễn, nó sẽ được chuyển vào mục lưu trữ và ẩn khỏi danh sách chính. Tiến hành?'}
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
                  onClick={() => setShowDeleteConfirm(null)}
                  className="btn btn-ghost"
                >
                  {t.confirmNo}
                </button>
                <button type="button" onClick={handleConfirmDelete} className="btn btn-danger">
                  {language === 'en' ? 'Yes, Archive' : 'Lưu trữ'}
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
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                {t.evidenceModalDesc}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                <label
                  style={{
                    fontSize: 'var(--font-size-sm)',
                    fontWeight: 600,
                    color: 'var(--color-text-primary)'
                  }}
                >
                  {t.evidenceTypeLabel}
                </label>
                <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                  {(['file', 'link', 'text'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setEvidenceType(type)
                        setEvidencePath('')
                        setEvidenceFile(null)
                      }}
                      className="btn"
                      style={{
                        flex: 1,
                        background:
                          evidenceType === type
                            ? 'var(--gradient-primary)'
                            : 'var(--color-bg-tertiary)',
                        color: 'var(--color-text-primary)',
                        border: '1px solid',
                        borderColor:
                          evidenceType === type
                            ? 'var(--color-accent-primary)'
                            : 'var(--color-border)',
                        borderRadius: 'var(--radius-md)',
                        padding: 'var(--space-2) var(--space-3)'
                      }}
                    >
                      {type === 'file' ? '📁 File' : type === 'link' ? '🔗 Link' : '📝 Text'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Input based on Type */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {evidenceType === 'file' && (
                  <>
                    <label
                      style={{
                        fontSize: 'var(--font-size-sm)',
                        color: 'var(--color-text-secondary)'
                      }}
                    >
                      {t.evidenceFileSelect}
                    </label>
                    <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
                      <input
                        type="file"
                        id="evidence-file-input"
                        style={{ display: 'none' }}
                        onChange={handleFileChange}
                      />
                      <button
                        type="button"
                        onClick={() => document.getElementById('evidence-file-input')?.click()}
                        className="btn btn-ghost"
                        style={{ width: '100%' }}
                      >
                        📂{' '}
                        {evidenceFile
                          ? evidenceFile.name
                          : language === 'en'
                            ? 'Choose File'
                            : 'Chọn Tệp'}
                      </button>
                    </div>
                    {evidenceFile && (
                      <span
                        style={{
                          fontSize: 'var(--font-size-xs)',
                          color: 'var(--color-accent-success)',
                          wordBreak: 'break-all'
                        }}
                      >
                        📍 {evidencePath}
                      </span>
                    )}
                  </>
                )}

                {evidenceType === 'link' && (
                  <>
                    <label
                      style={{
                        fontSize: 'var(--font-size-sm)',
                        color: 'var(--color-text-secondary)'
                      }}
                    >
                      {t.evidenceLinkLabel}
                    </label>
                    <input
                      type="url"
                      className="input-field"
                      placeholder="https://example.com/work"
                      value={evidencePath}
                      onChange={(e) => setEvidencePath(e.target.value)}
                      style={{ width: '100%' }}
                    />
                  </>
                )}

                {evidenceType === 'text' && (
                  <>
                    <label
                      style={{
                        fontSize: 'var(--font-size-sm)',
                        color: 'var(--color-text-secondary)'
                      }}
                    >
                      {t.evidenceTextLabel}
                    </label>
                    <textarea
                      className="input-field"
                      placeholder={t.evidenceNotesLabel}
                      value={evidencePath}
                      onChange={(e) => setEvidencePath(e.target.value)}
                      style={{ width: '100%', minHeight: '80px', resize: 'vertical' }}
                    />
                  </>
                )}
              </div>

              {/* Notes field (for File and Link types, or text description) */}
              {evidenceType !== 'text' && (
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
              )}

              {/* Definition of Done Confirmation */}
              {currentTaskForEvidence?.definitionOfDone && (
                <div
                  style={{
                    background: 'var(--color-bg-tertiary)',
                    padding: 'var(--space-3)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-2)',
                    marginTop: 'var(--space-2)'
                  }}
                >
                  <span
                    style={{
                      fontSize: 'var(--font-size-sm)',
                      fontWeight: 600,
                      color: 'var(--color-text-primary)'
                    }}
                  >
                    📝{' '}
                    {language === 'en'
                      ? 'Definition of Done Required:'
                      : 'Yêu cầu Định nghĩa Hoàn thành:'}
                  </span>
                  <p
                    style={{
                      fontSize: 'var(--font-size-sm)',
                      color: 'var(--color-text-secondary)',
                      margin: 0,
                      fontStyle: 'italic'
                    }}
                  >
                    "{currentTaskForEvidence.definitionOfDone}"
                  </p>
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-2)',
                      fontSize: 'var(--font-size-sm)',
                      cursor: 'pointer',
                      marginTop: 'var(--space-1)',
                      userSelect: 'none'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={dodConfirmed}
                      onChange={(e) => setDodConfirmed(e.target.checked)}
                    />
                    <span>{t.dodConfirmLabel}</span>
                  </label>
                </div>
              )}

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
                  disabled={
                    !evidencePath || (!!currentTaskForEvidence?.definitionOfDone && !dodConfirmed)
                  }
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
                    {language === 'en' ? 'Evidence Type:' : 'Loại minh chứng:'}
                  </span>
                  <span
                    style={{
                      fontWeight: 600,
                      fontSize: 'var(--font-size-sm)',
                      textTransform: 'capitalize'
                    }}
                  >
                    {showEvidenceDetails.evidenceType === 'file'
                      ? '📁 File'
                      : showEvidenceDetails.evidenceType === 'link'
                        ? '🔗 Link'
                        : '📝 Text'}
                  </span>
                </div>

                {showEvidenceDetails.evidenceType !== 'text' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                    <span
                      style={{
                        color: 'var(--color-text-secondary)',
                        fontSize: 'var(--font-size-sm)'
                      }}
                    >
                      {showEvidenceDetails.evidenceType === 'file'
                        ? language === 'en'
                          ? 'Stored Path:'
                          : 'Đường dẫn tệp:'
                        : language === 'en'
                          ? 'URL Link:'
                          : 'Liên kết URL:'}
                    </span>
                    <code
                      style={{
                        fontSize: 'var(--font-size-xs)',
                        background: 'var(--color-bg-tertiary)',
                        padding: 'var(--space-2)',
                        borderRadius: 'var(--radius-sm)',
                        wordBreak: 'break-all',
                        color: 'var(--color-text-primary)'
                      }}
                    >
                      {showEvidenceDetails.evidencePath}
                    </code>
                  </div>
                )}

                {/* Action Button to Open File/Link */}
                {showEvidenceDetails.evidenceType !== 'text' &&
                  showEvidenceDetails.evidencePath && (
                    <button
                      type="button"
                      onClick={() => {
                        if (showEvidenceDetails.evidenceType === 'file') {
                          window.api.shell.openPath(showEvidenceDetails.evidencePath!)
                        } else {
                          window.api.shell.openExternal(showEvidenceDetails.evidencePath!)
                        }
                      }}
                      className="btn btn-primary"
                      style={{ alignSelf: 'flex-start', marginTop: 'var(--space-1)' }}
                    >
                      {showEvidenceDetails.evidenceType === 'file'
                        ? language === 'en'
                          ? '📂 Open File'
                          : '📂 Mở Tệp Tin'
                        : language === 'en'
                          ? '🌐 Open Link'
                          : '🌐 Mở Liên Kết'}
                    </button>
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
        </div>
      )}
    </div>
  )
}
