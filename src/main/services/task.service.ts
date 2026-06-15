import { getDatabase } from '../database/connection'
import { tasks } from '../database/schema'
import { eq, and } from 'drizzle-orm'
import { PointsService } from './points.service'

const difficultyRewards = {
  easy: 5,
  medium: 10,
  hard: 20,
  epic: 50
}

export class TaskService {
  private db = getDatabase()
  private pointsService: PointsService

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
  }) {
    const difficulty = data.difficulty || 'medium'
    const pointsReward = difficultyRewards[difficulty]

    return this.db.insert(tasks).values({
      title: data.title,
      description: data.description || '',
      category: data.category || 'general',
      difficulty,
      pointsReward,
      isPermanent: data.isPermanent ? 1 : 0,
      recurrence: data.recurrence || null,
      status: 'pending',
      dueDate: data.dueDate || null
    }).returning().get()
  }

  updateTask(id: string, data: any) {
    if (data.difficulty) {
      data.pointsReward = difficultyRewards[data.difficulty as keyof typeof difficultyRewards]
    }
    return this.db.update(tasks).set(data).where(eq(tasks.id, id)).returning().get()
  }

  completeTask(id: string) {
    const task = this.db.select().from(tasks).where(eq(tasks.id, id)).get()
    if (!task || task.status === 'completed') {
      throw new Error('Task not found or already completed')
    }

    const completedTime = new Date().toISOString()
    const updated = this.db
      .update(tasks)
      .set({ status: 'completed', completedAt: completedTime })
      .where(eq(tasks.id, id))
      .returning()
      .get()

    this.pointsService.earnPoints(task.pointsReward, 'task_completed', task.id)

    return { task: updated, pointsEarned: task.pointsReward }
  }

  deleteTask(id: string): boolean {
    const task = this.db.select().from(tasks).where(eq(tasks.id, id)).get()
    if (!task) return false
    
    // Prevent deletion of permanent tasks directly
    if (task.isPermanent) {
      this.db.update(tasks).set({ status: 'archived' }).where(eq(tasks.id, id)).run()
      return true
    }

    this.db.delete(tasks).where(eq(tasks.id, id)).run()
    return true
  }

  resetRecurringTasks() {
    // Fetch completed recurring tasks to reset
    const recurring = this.db
      .select()
      .from(tasks)
      .where(and(eq(tasks.isPermanent, 1), eq(tasks.status, 'completed')))
      .all()

    let resetCount = 0
    for (const t of recurring) {
      // Calculate if reset is needed depending on recurrence
      let shouldReset = false
      if (t.recurrence === 'daily') {
        shouldReset = true // Simplification: reset every day
      }
      
      if (shouldReset) {
        this.db.update(tasks).set({ status: 'pending', completedAt: null }).where(eq(tasks.id, t.id)).run()
        resetCount++
      }
    }
    return resetCount
  }
}
