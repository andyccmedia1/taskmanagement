import { memo, useState } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import type { TaskStatus, TaskPriority } from '../../types'

interface TaskCardData {
    label: string
    taskId: string
    status: TaskStatus
    priority: TaskPriority
    dueDate?: string
    onOpen: (taskId: string) => void
}

const statusColors: Record<TaskStatus, { bg: string; text: string; label: string }> = {
    todo: { bg: 'rgba(155,155,155,0.12)', text: '#9b9b9b', label: 'To Do' },
    inprogress: { bg: 'rgba(122,140,255,0.12)', text: '#9db0ff', label: 'In Progress' },
    waiting: { bg: 'rgba(255,174,90,0.12)', text: '#ffae5a', label: 'Waiting' },
    done: { bg: 'rgba(133,224,163,0.12)', text: '#85e0a3', label: 'Done' },
    archived: { bg: 'rgba(100,116,139,0.08)', text: '#7a7a7a', label: 'Archived' },
}

const priorityColors: Record<TaskPriority, string> = {
    low: '#7a7a7a',
    medium: '#ffae5a',
    high: '#ff7e82',
}

function TaskCardNode({ data }: NodeProps) {
    const d = data as unknown as TaskCardData
    const [hovered, setHovered] = useState(false)
    const statusStyle = statusColors[d.status] || statusColors.todo

    const isOverdue = d.dueDate && new Date(d.dueDate) < new Date() && d.status !== 'done'

    return (
        <div
            onClick={() => d.onOpen(d.taskId)}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
                width: 220,
                background: hovered ? '#2a2a2a' : '#202020',
                border: `1px solid ${hovered ? '#454a4d' : '#373c3f'}`,
                borderRadius: 10,
                padding: '12px 14px',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                transform: hovered ? 'translateY(-1px)' : 'none',
                boxShadow: hovered ? '0 6px 20px rgba(0,0,0,0.15)' : 'none',
            }}
        >
            {/* Priority dot + title */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <div
                    style={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        background: priorityColors[d.priority],
                        marginTop: 5,
                        flexShrink: 0,
                    }}
                />
                <span style={{ fontSize: 13, fontWeight: 600, color: '#ebebeb', lineHeight: 1.4 }}>
                    {d.label}
                </span>
            </div>

            {/* Tags row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 10 }}>
                <span
                    style={{
                        fontSize: 10,
                        fontWeight: 600,
                        padding: '2px 8px',
                        borderRadius: 5,
                        background: statusStyle.bg,
                        color: statusStyle.text,
                    }}
                >
                    {statusStyle.label}
                </span>
                {d.dueDate && (
                    <span
                        style={{
                            fontSize: 10,
                            fontWeight: 600,
                            color: isOverdue ? '#ff7e82' : '#7a7a7a',
                        }}
                    >
                        {new Date(d.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                )}
            </div>

            <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
            <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
        </div>
    )
}

export default memo(TaskCardNode)
