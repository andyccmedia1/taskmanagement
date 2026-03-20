// ─── Focal Data Model ───

export type BucketColor = 'violet' | 'emerald' | 'amber'

export interface Bucket {
    id: string
    name: string
    color: BucketColor
    position: { x: number; y: number }
    width: number
    height: number
}

export interface Project {
    id: string
    bucketId: string
    name: string
    description?: string
    position: { x: number; y: number }
    createdAt: string
}

export type TaskStatus = 'todo' | 'inprogress' | 'waiting' | 'done' | 'archived'
export type TaskPriority = 'low' | 'medium' | 'high'

export interface Task {
    id: string
    projectId: string
    title: string
    description?: string
    status: TaskStatus
    priority: TaskPriority
    dueDate?: string
    position: { x: number; y: number }
    createdAt: string
    updatedAt: string
}

export interface InboxItem {
    id: string
    text: string
    capturedAt: string
    method: 'voice' | 'type'
    assignedProjectId?: string
}

export interface CanvasState {
    x: number
    y: number
    zoom: number
}
