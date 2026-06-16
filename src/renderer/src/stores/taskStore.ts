import { create } from 'zustand'
import { Task } from '../types'

interface TaskState {
  tasks: Task[]
  isLoading: boolean
  fetchTasks: (filters?: { status?: string; category?: string }) => Promise<void>
  createTask: (title: string, data: Partial<Task>) => Promise<void>
  updateTask: (id: string, data: Partial<Task>) => Promise<void>
  completeTask: (
    id: string,
    evidence?: {
      type: string
      path?: string
      paths?: string[]
      images?: { name: string; base64: string }[]
      notes?: string
    }
  ) => Promise<number> // Returns points earned
  deleteTask: (id: string) => Promise<void>
}

export const useTaskStore = create<TaskState>((set) => ({
  tasks: [],
  isLoading: false,

  fetchTasks: async (filters) => {
    set({ isLoading: true })
    try {
      const data = await window.api.tasks.getAll(filters)
      set({ tasks: data, isLoading: false })
    } catch (err) {
      console.error(err)
      set({ isLoading: false })
    }
  },

  createTask: async (title, data) => {
    const payload = { title, ...data }
    const newTask = await window.api.tasks.create(payload)
    set((state) => ({ tasks: [...state.tasks, newTask] }))
  },

  updateTask: async (id, data) => {
    const updated = await window.api.tasks.update(id, data)
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? updated : t))
    }))
  },

  completeTask: async (id, evidence) => {
    const { task, pointsEarned } = await window.api.tasks.complete(id, evidence)
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? task : t))
    }))
    return pointsEarned
  },

  deleteTask: async (id) => {
    await window.api.tasks.delete(id)
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id)
    }))
  }
}))
