import { useState, useMemo } from 'react'
import { useAppStore } from '../../stores/useAppStore'
import { X, ChevronDown, ChevronRight, Circle, CheckCircle2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { Task } from '../../types'

const accentMap: Record<string, { accent: string; fill: string }> = {
    violet: { accent: '#9b8bff', fill: 'rgba(155,139,255,0.08)' },
    emerald: { accent: '#75d398', fill: 'rgba(117,211,152,0.08)' },
    amber: { accent: '#ffae5a', fill: 'rgba(255,174,90,0.08)' },
}

const statusStyle: Record<string, { bg: string; text: string; label: string }> = {
    todo: { bg: 'rgba(155,155,155,0.12)', text: '#9b9b9b', label: 'To Do' },
    inprogress: { bg: 'rgba(122,140,255,0.12)', text: '#9db0ff', label: 'In Progress' },
    waiting: { bg: 'rgba(255,174,90,0.12)', text: '#ffae5a', label: 'Waiting' },
    done: { bg: 'rgba(133,224,163,0.12)', text: '#85e0a3', label: 'Done' },
    archived: { bg: 'rgba(100,116,139,0.08)', text: '#7a7a7a', label: 'Archived' },
}

const priorityColors: Record<string, string> = {
    low: '#7a7a7a',
    medium: '#ffae5a',
    high: '#ff7e82',
}

interface TasksOverviewPanelProps {
    onClose: () => void
    onOpenTask?: (task: Task) => void
}

export default function TasksOverviewPanel({ onClose, onOpenTask }: TasksOverviewPanelProps) {
    const navigate = useNavigate()
    const buckets = useAppStore((s) => s.buckets)
    const projects = useAppStore((s) => s.projects)
    const allTasks = useAppStore((s) => s.tasks)
    const updateTask = useAppStore((s) => s.updateTask)

    const [collapsedBuckets, setCollapsedBuckets] = useState<Set<string>>(new Set())
    const [hideDone, setHideDone] = useState(false)

    const toggleBucket = (id: string) => {
        setCollapsedBuckets((prev) => {
            const next = new Set(prev)
            next.has(id) ? next.delete(id) : next.add(id)
            return next
        })
    }

    // Group tasks by bucket
    const groupedData = useMemo(() => {
        return buckets.map((bucket) => {
            const bucketProjects = projects.filter((p) => p.bucketId === bucket.id)
            const bucketTasks = allTasks.filter((t) =>
                bucketProjects.some((p) => p.id === t.projectId)
            )
            const filteredTasks = hideDone
                ? bucketTasks.filter((t) => t.status !== 'done' && t.status !== 'archived')
                : bucketTasks

            // Sort: active first, then by priority
            const priorityOrder = { high: 0, medium: 1, low: 2 }
            const statusSortOrder = { inprogress: 0, todo: 1, waiting: 2, done: 3, archived: 4 }
            const sorted = [...filteredTasks].sort((a, b) => {
                const sa = statusSortOrder[a.status as keyof typeof statusSortOrder] ?? 5
                const sb = statusSortOrder[b.status as keyof typeof statusSortOrder] ?? 5
                if (sa !== sb) return sa - sb
                return (priorityOrder[a.priority as keyof typeof priorityOrder] ?? 1) - (priorityOrder[b.priority as keyof typeof priorityOrder] ?? 1)
            })

            return {
                bucket,
                projects: bucketProjects,
                tasks: sorted,
                totalTasks: bucketTasks.length,
                doneTasks: bucketTasks.filter((t) => t.status === 'done').length,
            }
        })
    }, [buckets, projects, allTasks, hideDone])

    const totalAll = groupedData.reduce((s, g) => s + g.totalTasks, 0)
    const doneAll = groupedData.reduce((s, g) => s + g.doneTasks, 0)

    const toggleTaskDone = (task: Task) => {
        updateTask(task.id, {
            status: task.status === 'done' ? 'todo' : 'done',
        })
    }

    return (
        <div
            className="animate-slide-right"
            style={{
                position: 'absolute',
                top: 0,
                right: 0,
                height: '100%',
                width: 420,
                background: '#202020',
                borderLeft: '1px solid #373c3f',
                zIndex: 150,
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '-8px 0 32px rgba(0,0,0,0.15)',
            }}
        >
            {/* Header */}
            <div
                style={{
                    padding: '16px 20px',
                    borderBottom: '1px solid #373c3f',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexShrink: 0,
                }}
            >
                <div>
                    <h2 style={{ fontSize: 16, fontWeight: 700, color: '#ebebeb', margin: 0 }}>
                        All Tasks
                    </h2>
                    <span style={{ fontSize: 12, color: '#7a7a7a', marginTop: 2, display: 'block' }}>
                        {doneAll}/{totalAll} completed
                    </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                        onClick={() => setHideDone(!hideDone)}
                        style={{
                            padding: '4px 10px',
                            borderRadius: 6,
                            border: '1px solid #373c3f',
                            background: hideDone ? 'rgba(122,140,255,0.1)' : 'transparent',
                            color: hideDone ? '#9db0ff' : '#7a7a7a',
                            fontSize: 11,
                            fontWeight: 600,
                            cursor: 'pointer',
                            transition: 'all 0.15s',
                        }}
                    >
                        {hideDone ? 'Show done' : 'Hide done'}
                    </button>
                    <button
                        onClick={onClose}
                        style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#7a7a7a',
                            padding: 4,
                            display: 'flex',
                        }}
                    >
                        <X size={18} />
                    </button>
                </div>
            </div>

            {/* Task list grouped by bucket */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
                {groupedData.map(({ bucket, projects: bucketProjects, tasks, totalTasks: bt, doneTasks: bd }) => {
                    const colors = accentMap[bucket.color] || accentMap.violet
                    const isCollapsed = collapsedBuckets.has(bucket.id)

                    return (
                        <div key={bucket.id} style={{ marginBottom: 4 }}>
                            {/* Bucket header */}
                            <button
                                onClick={() => toggleBucket(bucket.id)}
                                style={{
                                    width: '100%',
                                    padding: '10px 20px',
                                    background: 'transparent',
                                    border: 'none',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    textAlign: 'left',
                                    transition: 'background 0.1s',
                                }}
                                onMouseEnter={(e) => (e.currentTarget.style.background = '#2a2a2a')}
                                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                            >
                                {isCollapsed ? (
                                    <ChevronRight size={14} color="#7a7a7a" />
                                ) : (
                                    <ChevronDown size={14} color="#7a7a7a" />
                                )}
                                <div
                                    style={{
                                        width: 8,
                                        height: 8,
                                        borderRadius: '50%',
                                        background: colors.accent,
                                        flexShrink: 0,
                                    }}
                                />
                                <span style={{ fontSize: 13, fontWeight: 700, color: '#ebebeb', flex: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                    {bucket.name}
                                </span>
                                <span style={{ fontSize: 11, color: '#7a7a7a', fontWeight: 500 }}>
                                    {bd}/{bt}
                                </span>
                            </button>

                            {/* Tasks */}
                            {!isCollapsed && (
                                <div style={{ padding: '0 12px 4px 12px' }}>
                                    {tasks.length === 0 ? (
                                        <div style={{ padding: '8px 20px', fontSize: 12, color: '#4b5563' }}>
                                            No {hideDone ? 'active ' : ''}tasks
                                        </div>
                                    ) : (
                                        tasks.map((task) => {
                                            const st = statusStyle[task.status]
                                            const project = bucketProjects.find((p) => p.id === task.projectId)
                                            const isDone = task.status === 'done'

                                            return (
                                                <div
                                                    key={task.id}
                                                    style={{
                                                        padding: '8px 12px',
                                                        borderRadius: 8,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 10,
                                                        cursor: 'pointer',
                                                        transition: 'background 0.1s',
                                                        marginBottom: 2,
                                                    }}
                                                    onMouseEnter={(e) => (e.currentTarget.style.background = '#2a2a2a')}
                                                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                                                >
                                                    {/* Checkbox */}
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            toggleTaskDone(task)
                                                        }}
                                                        style={{
                                                            background: 'none',
                                                            border: 'none',
                                                            cursor: 'pointer',
                                                            padding: 0,
                                                            display: 'flex',
                                                            flexShrink: 0,
                                                            color: isDone ? '#85e0a3' : priorityColors[task.priority],
                                                        }}
                                                    >
                                                        {isDone ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                                                    </button>

                                                    {/* Task info */}
                                                    <div
                                                        style={{ flex: 1, minWidth: 0 }}
                                                        onClick={() => {
                                                            if (project) navigate(`/board/${project.id}`)
                                                        }}
                                                    >
                                                        <div
                                                            style={{
                                                                fontSize: 13,
                                                                fontWeight: 500,
                                                                color: isDone ? '#7a7a7a' : '#ebebeb',
                                                                textDecoration: isDone ? 'line-through' : 'none',
                                                                whiteSpace: 'nowrap',
                                                                overflow: 'hidden',
                                                                textOverflow: 'ellipsis',
                                                            }}
                                                        >
                                                            {task.title}
                                                        </div>
                                                        <div style={{ fontSize: 11, color: '#4b5563', marginTop: 1 }}>
                                                            {project?.name || 'Unknown'}
                                                        </div>
                                                    </div>

                                                    {/* Status chip */}
                                                    <span
                                                        style={{
                                                            fontSize: 10,
                                                            fontWeight: 600,
                                                            padding: '2px 6px',
                                                            borderRadius: 4,
                                                            background: st.bg,
                                                            color: st.text,
                                                            flexShrink: 0,
                                                            whiteSpace: 'nowrap',
                                                        }}
                                                    >
                                                        {st.label}
                                                    </span>

                                                    {/* Due date */}
                                                    {task.dueDate && (
                                                        <span style={{ fontSize: 10, color: '#7a7a7a', flexShrink: 0 }}>
                                                            {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                        </span>
                                                    )}
                                                </div>
                                            )
                                        })
                                    )}
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
