import { useState, useEffect } from 'react'
import { X, Trash2, Calendar } from 'lucide-react'
import { useAppStore } from '../../stores/useAppStore'
import type { Task, TaskStatus, TaskPriority } from '../../types'

interface Props {
    task: Task
    onClose: () => void
}

const statusOptions: { value: TaskStatus; label: string; color: string }[] = [
    { value: 'todo', label: 'To Do', color: '#9b9b9b' },
    { value: 'inprogress', label: 'In Progress', color: '#7a8cff' },
    { value: 'waiting', label: 'Waiting', color: '#ffae5a' },
    { value: 'done', label: 'Done', color: '#85e0a3' },
    { value: 'archived', label: 'Archived', color: '#7a7a7a' },
]

const priorityOptions: { value: TaskPriority; label: string; color: string }[] = [
    { value: 'low', label: 'Low', color: '#7a7a7a' },
    { value: 'medium', label: 'Medium', color: '#ffae5a' },
    { value: 'high', label: 'High', color: '#ff7e82' },
]

export default function TaskDetailModal({ task, onClose }: Props) {
    const updateTask = useAppStore((s) => s.updateTask)
    const deleteTask = useAppStore((s) => s.deleteTask)
    const [title, setTitle] = useState(task.title)
    const [description, setDescription] = useState(task.description || '')
    const [status, setStatus] = useState<TaskStatus>(task.status)
    const [priority, setPriority] = useState<TaskPriority>(task.priority)
    const [dueDate, setDueDate] = useState(task.dueDate || '')
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', handler)
        return () => window.removeEventListener('keydown', handler)
    }, [onClose])

    const save = () => {
        updateTask(task.id, { title, description, status, priority, dueDate: dueDate || undefined })
        onClose()
    }

    const handleDelete = () => {
        deleteTask(task.id)
        onClose()
    }

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 950,
                display: 'flex',
                justifyContent: 'flex-end',
                background: 'rgba(0,0,0,0.15)',
                backdropFilter: 'blur(2px)',
            }}
            onClick={(e) => {
                if (e.target === e.currentTarget) save()
            }}
        >
            <div
                className="animate-slide-right"
                style={{
                    width: 440,
                    height: '100%',
                    background: '#202020',
                    borderLeft: '1px solid #373c3f',
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    overflowY: 'auto',
                }}
            >
                {/* Header */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: 24,
                    }}
                >
                    <span style={{ fontSize: 12, color: '#7a7a7a', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Task Detail
                    </span>
                    <button
                        onClick={save}
                        style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#7a7a7a',
                            padding: 4,
                        }}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Title */}
                <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    style={{
                        width: '100%',
                        background: 'transparent',
                        border: 'none',
                        fontSize: 20,
                        fontWeight: 700,
                        color: '#ebebeb',
                        outline: 'none',
                        marginBottom: 20,
                        fontFamily: 'inherit',
                    }}
                    placeholder="Task title"
                />

                {/* Status */}
                <label style={{ fontSize: 12, color: '#9b9b9b', fontWeight: 600, marginBottom: 6, display: 'block' }}>
                    Status
                </label>
                <div style={{ display: 'flex', gap: 4, marginBottom: 20, flexWrap: 'wrap' }}>
                    {statusOptions.map((opt) => (
                        <button
                            key={opt.value}
                            onClick={() => setStatus(opt.value)}
                            style={{
                                padding: '6px 12px',
                                borderRadius: 8,
                                border: status === opt.value ? `1.5px solid ${opt.color}` : '1px solid #373c3f',
                                background: status === opt.value ? `${opt.color}18` : 'transparent',
                                color: status === opt.value ? opt.color : '#9b9b9b',
                                fontSize: 12,
                                fontWeight: 600,
                                cursor: 'pointer',
                                transition: 'all 0.15s ease',
                            }}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>

                {/* Priority */}
                <label style={{ fontSize: 12, color: '#9b9b9b', fontWeight: 600, marginBottom: 6, display: 'block' }}>
                    Priority
                </label>
                <div style={{ display: 'flex', gap: 4, marginBottom: 20 }}>
                    {priorityOptions.map((opt) => (
                        <button
                            key={opt.value}
                            onClick={() => setPriority(opt.value)}
                            style={{
                                padding: '6px 12px',
                                borderRadius: 8,
                                border: priority === opt.value ? `1.5px solid ${opt.color}` : '1px solid #373c3f',
                                background: priority === opt.value ? `${opt.color}18` : 'transparent',
                                color: priority === opt.value ? opt.color : '#9b9b9b',
                                fontSize: 12,
                                fontWeight: 600,
                                cursor: 'pointer',
                                transition: 'all 0.15s ease',
                            }}
                        >
                            <span
                                style={{
                                    display: 'inline-block',
                                    width: 6,
                                    height: 6,
                                    borderRadius: '50%',
                                    background: opt.color,
                                    marginRight: 6,
                                }}
                            />
                            {opt.label}
                        </button>
                    ))}
                </div>

                {/* Due Date */}
                <label style={{ fontSize: 12, color: '#9b9b9b', fontWeight: 600, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={12} /> Due Date
                </label>
                <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 8,
                        border: '1px solid #373c3f',
                        background: '#191919',
                        color: '#ebebeb',
                        fontSize: 14,
                        outline: 'none',
                        fontFamily: 'inherit',
                        marginBottom: 20,
                    }}
                />

                {/* Description */}
                <label style={{ fontSize: 12, color: '#9b9b9b', fontWeight: 600, marginBottom: 6, display: 'block' }}>
                    Description
                </label>
                <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add notes, details, or context…"
                    style={{
                        width: '100%',
                        minHeight: 120,
                        padding: '12px 14px',
                        borderRadius: 8,
                        border: '1px solid #373c3f',
                        background: '#191919',
                        color: '#ebebeb',
                        fontSize: 14,
                        lineHeight: 1.5,
                        outline: 'none',
                        fontFamily: 'inherit',
                        resize: 'vertical',
                        marginBottom: 20,
                    }}
                />

                {/* Actions */}
                <div style={{ marginTop: 'auto', display: 'flex', gap: 8 }}>
                    <button
                        onClick={save}
                        style={{
                            flex: 1,
                            padding: '12px',
                            borderRadius: 10,
                            border: 'none',
                            cursor: 'pointer',
                            background: 'linear-gradient(135deg, #7a8cff, #9b8bff)',
                            color: 'white',
                            fontWeight: 600,
                            fontSize: 14,
                        }}
                    >
                        Save Changes
                    </button>
                    {showDeleteConfirm ? (
                        <button
                            onClick={handleDelete}
                            style={{
                                padding: '12px 16px',
                                borderRadius: 10,
                                border: '1px solid #ff7e82',
                                background: 'rgba(255,126,130,0.15)',
                                color: '#ff7e82',
                                fontWeight: 600,
                                fontSize: 14,
                                cursor: 'pointer',
                            }}
                        >
                            Confirm Delete
                        </button>
                    ) : (
                        <button
                            onClick={() => setShowDeleteConfirm(true)}
                            style={{
                                padding: '12px 16px',
                                borderRadius: 10,
                                border: '1px solid #373c3f',
                                background: 'transparent',
                                color: '#7a7a7a',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                            }}
                        >
                            <Trash2 size={16} />
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}
