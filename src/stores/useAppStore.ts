import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Bucket, Project, Task, InboxItem, CanvasState } from '../types'

function uid(): string {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

// ─── Default seed data ───
const defaultBuckets: Bucket[] = [
    { id: 'bucket-ecom', name: 'E-commerce Business', color: 'violet', position: { x: 50, y: 100 }, width: 520, height: 500 },
    { id: 'bucket-personal', name: 'Personal Life', color: 'emerald', position: { x: 620, y: 100 }, width: 520, height: 500 },
    { id: 'bucket-bigpic', name: 'Big Picture', color: 'amber', position: { x: 1190, y: 100 }, width: 520, height: 500 },
]

const defaultProjects: Project[] = [
    { id: 'proj-purdori', bucketId: 'bucket-ecom', name: 'Purdori Client Work', position: { x: 100, y: 200 }, createdAt: new Date().toISOString() },
    { id: 'proj-sourcing', bucketId: 'bucket-ecom', name: 'Product Sourcing', position: { x: 100, y: 340 }, createdAt: new Date().toISOString() },
    { id: 'proj-health', bucketId: 'bucket-personal', name: 'Health & Fitness', position: { x: 670, y: 200 }, createdAt: new Date().toISOString() },
    { id: 'proj-errands', bucketId: 'bucket-personal', name: 'Errands & Admin', position: { x: 670, y: 340 }, createdAt: new Date().toISOString() },
    { id: 'proj-goals', bucketId: 'bucket-bigpic', name: 'Business Goals 2026', position: { x: 1240, y: 200 }, createdAt: new Date().toISOString() },
    { id: 'proj-ideas', bucketId: 'bucket-bigpic', name: 'Idea Parking Lot', position: { x: 1240, y: 340 }, createdAt: new Date().toISOString() },
]

const defaultTasks: Task[] = [
    { id: 'task-1', projectId: 'proj-purdori', title: 'Review Q1 ad performance', status: 'todo', priority: 'high', position: { x: 60, y: 100 }, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'task-2', projectId: 'proj-purdori', title: 'Update product feed', status: 'inprogress', priority: 'medium', position: { x: 300, y: 100 }, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'task-3', projectId: 'proj-sourcing', title: 'Contact Guangzhou supplier', status: 'waiting', priority: 'high', position: { x: 60, y: 100 }, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'task-4', projectId: 'proj-health', title: 'Book dentist appointment', status: 'todo', priority: 'low', position: { x: 60, y: 100 }, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'task-5', projectId: 'proj-goals', title: 'Draft Q2 growth strategy', status: 'todo', priority: 'high', position: { x: 60, y: 100 }, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
]

// ─── Store shape ───
interface AppStore {
    // Data
    buckets: Bucket[]
    projects: Project[]
    tasks: Task[]
    inbox: InboxItem[]
    canvasState: CanvasState
    activeBackground: string | null
    globalNotes: string

    // Ambient actions
    setActiveBackground: (url: string | null) => void
    setGlobalNotes: (text: string) => void

    // Bucket actions
    addBucket: (name: string, color: Bucket['color']) => void
    updateBucket: (id: string, patch: Partial<Bucket>) => void

    // Project actions
    addProject: (name: string, bucketId: string, position?: { x: number; y: number }) => void
    updateProject: (id: string, patch: Partial<Project>) => void
    deleteProject: (id: string) => void

    // Task actions
    addTask: (projectId: string, title: string, extra?: { description?: string; priority?: 'low' | 'medium' | 'high'; dueDate?: string }) => void
    updateTask: (id: string, patch: Partial<Task>) => void
    deleteTask: (id: string) => void

    // Inbox actions
    addInboxItem: (text: string, method: 'voice' | 'type') => void
    assignInboxItem: (itemId: string, projectId: string) => void
    deleteInboxItem: (id: string) => void

    // Canvas
    setCanvasState: (state: CanvasState) => void

    // Reset
    resetAll: () => void
}

export const useAppStore = create<AppStore>()(
    persist(
        (set) => ({
            buckets: defaultBuckets,
            projects: defaultProjects,
            tasks: defaultTasks,
            inbox: [],
            canvasState: { x: 0, y: 0, zoom: 0.8 },
            activeBackground: null,
            globalNotes: '',

            setActiveBackground: (url) => set({ activeBackground: url }),
            setGlobalNotes: (text) => set({ globalNotes: text }),

            addBucket: (name, color) => {
                const newBucket: Bucket = {
                    id: uid(),
                    name,
                    color,
                    position: { x: 50 + Math.random() * 200, y: 100 + Math.random() * 100 },
                    width: 520,
                    height: 500,
                }
                set((s) => ({ buckets: [...s.buckets, newBucket] }))
            },

            updateBucket: (id, patch) =>
                set((s) => ({
                    buckets: s.buckets.map((b) => (b.id === id ? { ...b, ...patch } : b)),
                })),

            addProject: (name, bucketId, position) => {
                const bucket = defaultBuckets.find((b) => b.id === bucketId)
                const newProject: Project = {
                    id: uid(),
                    bucketId,
                    name,
                    position: position || {
                        x: (bucket?.position.x ?? 100) + 50,
                        y: (bucket?.position.y ?? 200) + 100 + Math.random() * 100,
                    },
                    createdAt: new Date().toISOString(),
                }
                set((s) => ({ projects: [...s.projects, newProject] }))
            },

            updateProject: (id, patch) =>
                set((s) => ({
                    projects: s.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
                })),

            deleteProject: (id) =>
                set((s) => ({
                    projects: s.projects.filter((p) => p.id !== id),
                    tasks: s.tasks.filter((t) => t.projectId !== id),
                })),

            addTask: (projectId, title, extra) => {
                const newTask: Task = {
                    id: uid(),
                    projectId,
                    title,
                    description: extra?.description,
                    status: 'todo',
                    priority: extra?.priority || 'medium',
                    dueDate: extra?.dueDate,
                    position: { x: 60 + Math.random() * 200, y: 80 + Math.random() * 200 },
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                }
                set((s) => ({ tasks: [...s.tasks, newTask] }))
            },

            updateTask: (id, patch) =>
                set((s) => ({
                    tasks: s.tasks.map((t) =>
                        t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t
                    ),
                })),

            deleteTask: (id) =>
                set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

            addInboxItem: (text, method) => {
                const item: InboxItem = {
                    id: uid(),
                    text,
                    capturedAt: new Date().toISOString(),
                    method,
                }
                set((s) => ({ inbox: [...s.inbox, item] }))
            },

            assignInboxItem: (itemId, projectId) =>
                set((s) => {
                    const item = s.inbox.find((i) => i.id === itemId)
                    if (!item) return s
                    const newTask: Task = {
                        id: uid(),
                        projectId,
                        title: item.text,
                        status: 'todo',
                        priority: 'medium',
                        position: { x: 60 + Math.random() * 200, y: 80 + Math.random() * 200 },
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                    }
                    return {
                        inbox: s.inbox.filter((i) => i.id !== itemId),
                        tasks: [...s.tasks, newTask],
                    }
                }),

            deleteInboxItem: (id) =>
                set((s) => ({ inbox: s.inbox.filter((i) => i.id !== id) })),

            setCanvasState: (canvasState) => set({ canvasState }),

            resetAll: () =>
                set({
                    buckets: defaultBuckets,
                    projects: defaultProjects,
                    tasks: defaultTasks,
                    inbox: [],
                    canvasState: { x: 0, y: 0, zoom: 0.8 },
                }),
        }),
        {
            name: 'focal-storage',
        }
    )
)
