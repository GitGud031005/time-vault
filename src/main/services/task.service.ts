import { getDatabase } from '../database/connection'
import { tasks } from '../database/schema'
import { eq, and, sql } from 'drizzle-orm'
import { PointsService } from './points.service'

const difficultyRewards = {
  easy: 15,
  medium: 30,
  hard: 60,
  epic: 120
}

export class TaskService {
  private db = getDatabase()
  public pointsService: PointsService

  constructor(pointsService: PointsService) {
    this.pointsService = pointsService
  }

  getAllTasks(filters?: { status?: string; category?: string }) {
    let query = this.db.select().from(tasks)
    const conditions: any[] = []

    if (filters?.status) {
      conditions.push(eq(tasks.status, filters.status))
    }
    if (filters?.category) {
      conditions.push(eq(tasks.category, filters.category))
    }

    if (conditions.length > 0) {
      return query.where(and(...conditions)).all()
    }
    return query.all()
  }

  createTask(data: {
    title: string
    description?: string
    category?: string
    difficulty?: 'easy' | 'medium' | 'hard' | 'epic'
    isPermanent?: boolean
    recurrence?: string
    dueDate?: string
    definitionOfDone?: string
  }) {
    if (!data.dueDate) {
      throw new Error('Deadline is required')
    }

    const difficulty = data.difficulty || 'medium'
    const pointsReward = difficultyRewards[difficulty]

    return this.db
      .insert(tasks)
      .values({
        title: data.title,
        description: data.description || '',
        category: data.category || 'general',
        difficulty,
        pointsReward,
        isPermanent: 1, // All committed tasks are permanent by default
        recurrence: data.recurrence || null,
        status: 'pending',
        dueDate: data.dueDate,
        definitionOfDone: data.definitionOfDone || null
      })
      .returning()
      .get()
  }

  updateTask(id: string, data: any) {
    if (data.difficulty) {
      data.pointsReward = difficultyRewards[data.difficulty as keyof typeof difficultyRewards]
    }
    return this.db.update(tasks).set(data).where(eq(tasks.id, id)).returning().get()
  }

  completeTask(
    id: string,
    evidence?: {
      type: string
      path?: string
      paths?: string[]
      images?: { name: string; base64: string }[]
      notes?: string
    }
  ) {
    const task = this.db.select().from(tasks).where(eq(tasks.id, id)).get()
    if (!task || task.status === 'completed' || task.status === 'failed') {
      throw new Error('Task not found or already completed/failed')
    }

    let finalPath = evidence?.path || null

    if (evidence && evidence.type === 'file') {
      try {
        const fs = require('fs')
        const pathLib = require('path')
        const { app } = require('electron')

        const evidenceDir = pathLib.join(app.getPath('userData'), 'evidence')
        if (!fs.existsSync(evidenceDir)) {
          fs.mkdirSync(evidenceDir, { recursive: true })
        }

        const copiedPaths: string[] = []

        if (evidence.images && evidence.images.length > 0) {
          for (const img of evidence.images) {
            if (!img.base64) continue
            const matches = img.base64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/)
            let base64Data = img.base64
            if (matches && matches.length === 3) {
              base64Data = matches[2]
            } else {
              base64Data = img.base64.replace(/^data:image\/\w+;base64,/, '')
            }
            const buffer = Buffer.from(base64Data, 'base64')
            const fileName = `${task.id}-${Date.now()}-${img.name}`
            const destPath = pathLib.join(evidenceDir, fileName)
            fs.writeFileSync(destPath, buffer)
            copiedPaths.push(destPath)
          }
        } else {
          const inputPaths = evidence.paths || (evidence.path ? [evidence.path] : [])
          for (const inputPath of inputPaths) {
            if (!inputPath) continue
            const fileName = `${task.id}-${Date.now()}-${pathLib.basename(inputPath)}`
            const destPath = pathLib.join(evidenceDir, fileName)
            fs.copyFileSync(inputPath, destPath)
            copiedPaths.push(destPath)
          }
        }

        if (copiedPaths.length > 0) {
          finalPath = JSON.stringify(copiedPaths)
        }
      } catch (err) {
        console.error('Failed to copy evidence files:', err)
      }
    }

    const completedTime = new Date().toISOString()
    const updated = this.db
      .update(tasks)
      .set({
        status: 'completed',
        completedAt: completedTime,
        evidenceType: evidence?.type || null,
        evidencePath: finalPath,
        evidenceNotes: evidence?.notes || null
      })
      .where(eq(tasks.id, id))
      .returning()
      .get()

    this.pointsService.earnPoints(task.pointsReward, 'task_completed', task.id)

    return { task: updated, pointsEarned: task.pointsReward }
  }

  deleteTask(id: string): boolean {
    const task = this.db.select().from(tasks).where(eq(tasks.id, id)).get()
    if (!task) return false

    // Prevent deletion/archival of permanent tasks
    if (task.isPermanent) {
      throw new Error('Committed tasks cannot be deleted or archived')
    }

    this.db.delete(tasks).where(eq(tasks.id, id)).run()
    return true
  }

  resetRecurringTasks() {
    // Fetch completed or failed recurring tasks to reset
    const recurring = this.db
      .select()
      .from(tasks)
      .where(and(eq(tasks.isPermanent, 1), sql`status IN ('completed', 'failed')`))
      .all()

    let resetCount = 0
    for (const t of recurring) {
      // Calculate if reset is needed depending on recurrence
      let shouldReset = false
      if (t.recurrence === 'daily') {
        shouldReset = true // Simplification: reset every day
      }

      if (shouldReset) {
        this.db
          .update(tasks)
          .set({ status: 'pending', completedAt: null })
          .where(eq(tasks.id, t.id))
          .run()
        resetCount++
      }
    }
    return resetCount
  }

  checkDeadlines(): number {
    const now = new Date().toISOString()
    const expiredTasks = this.db
      .select()
      .from(tasks)
      .where(and(eq(tasks.status, 'pending'), sql`due_date IS NOT NULL AND due_date < ${now}`))
      .all()

    for (const t of expiredTasks) {
      this.db.update(tasks).set({ status: 'failed' }).where(eq(tasks.id, t.id)).run()

      const penalty = t.pointsReward * 2
      this.pointsService.spendPoints(penalty, 'task_failed', t.id, true)
    }

    return expiredTasks.length
  }
}
