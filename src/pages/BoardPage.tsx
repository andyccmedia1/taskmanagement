import { useState, useCallback, useMemo, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
    ReactFlow,
    Background,
    Controls,
    type Node,
    type OnNodesChange,
    applyNodeChanges,
    BackgroundVariant,
    ReactFlowProvider,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useAppStore } from '../stores/useAppStore'
import TaskCardNode from '../components/board/TaskCardNode'
import TaskDetailModal from '../components/ui/TaskDetailModal'
import { ArrowLeft, Plus, LayoutGrid, List, Circle, CheckCircle2 } from 'lucide-react'
import type { Task } from '../types'

const nodeTypes = { taskCard: TaskCardNode }

const statusOrder = ['todo', 'inprogress', 'waiting', 'done', 'archived']

function BoardInner() {
    const { projectId } = useParams<{ projectId: string }>()
    const navigate = useNavigate()

    const allProjects = useAppStore((s) => s.projects)
    const allBuckets = useAppStore((s) => s.buckets)
    const allTasks = useAppStore((s) => s.tasks)
    const updateTask = useAppStore((s) => s.updateTask)
    const addTask = useAppStore((s) => s.addTask)
    const activeBackground = useAppStore((s) => s.activeBackground)

    const project = useMemo(() => allProjects.find((p) => p.id === projectId), [allProjects, projectId])
    const bucket = useMemo(() => allBuckets.find((b) => b.id === project?.bucketId), [allBuckets, project?.bucketId])
    const tasks = useMemo(() => allTasks.filter((t) => t.projectId === projectId), [allTasks, projectId])

    const [selectedTask, setSelectedTask] = useState<Task | null>(null)
    const [viewMode, setViewMode] = useState<'canvas' | 'list'>('list')

    // Inline task adder state
    const [showAdder, setShowAdder] = useState(false)
    const [adderTitle, setAdderTitle] = useState('')
    const [adderDescription, setAdderDescription] = useState('')
    const [adderPriority, setAdderPriority] = useState<'low' | 'medium' | 'high'>('medium')
    const [adderDueDate, setAdderDueDate] = useState('')

    const handleOpenTask = useCallback(
        (taskId: string) => {
            const task = allTasks.find((t) => t.id === taskId)
            if (task) setSelectedTask(task)
        },
        [allTasks]
    )

    const initialNodes: Node[] = useMemo(
        () =>
            tasks.map((t) => ({
                id: t.id,
                type: 'taskCard',
                position: t.position,
                data: {
                    label: t.title,
                    taskId: t.id,
                    status: t.status,
                    priority: t.priority,
                    dueDate: t.dueDate,
                    onOpen: handleOpenTask,
                },
                draggable: true,
            })),
        [tasks, handleOpenTask]
    )

    const [nodes, setNodes] = useState<Node[]>(initialNodes)

    useEffect(() => {
        setNodes(initialNodes)
    }, [initialNodes])

    const onNodesChange: OnNodesChange = useCallback(
        (changes) => {
            setNodes((nds) => applyNodeChanges(changes, nds))

            for (const change of changes) {
                if (change.type === 'position' && 'dragging' in change && !change.dragging && 'position' in change && change.position) {
                    const pos = change.position as { x: number; y: number }
                    updateTask(change.id, { position: pos })
                }
            }
        },
        [updateTask]
    )

    const handleAddTask = () => {
        if (!adderTitle.trim() || !projectId) return
        addTask(projectId, adderTitle.trim(), {
            description: adderDescription.trim() || undefined,
            priority: adderPriority,
            dueDate: adderDueDate || undefined,
        })
        setAdderTitle('')
        setAdderDescription('')
        setAdderPriority('medium')
        setAdderDueDate('')
        // Keep adder open for rapid entry
    }

    const toggleTaskDone = (e: React.MouseEvent, task: Task) => {
        e.stopPropagation()
        updateTask(task.id, {
            status: task.status === 'done' ? 'todo' : 'done',
        })
    }

    const closeAdder = () => {
        setShowAdder(false)
        setAdderTitle('')
        setAdderDescription('')
        setAdderPriority('medium')
        setAdderDueDate('')
    }

    if (!project) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: '#7a7a7a' }}>
                Project not found.
                <button onClick={() => navigate('/')} style={{ marginLeft: 12, color: '#7a8cff', background: 'none', border: 'none', cursor: 'pointer' }}>
                    Go back
                </button>
            </div>
        )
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

    return (
        <div style={{ width: '100vw', height: '100vh', background: activeBackground ? 'transparent' : '#0a0e1a', display: 'flex', flexDirection: 'column' }}>
            {/* Top bar */}
            <div
                style={{
                    padding: '12px 20px',
                    borderBottom: '1px solid #373c3f',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    background: '#202020',
                    flexShrink: 0,
                }}
            >
                <button
                    onClick={() => navigate('/')}
                    style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: '#9b9b9b',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 13,
                        fontWeight: 500,
                        padding: '4px 8px',
                        borderRadius: 6,
                        transition: 'color 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#ebebeb')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = '#9b9b9b')}
                >
                    <ArrowLeft size={16} />
                    Focal
                </button>
                <span style={{ color: '#454a4d' }}>/</span>
                {bucket && (
                    <>
                        <span style={{ fontSize: 13, color: '#9b9b9b' }}>{bucket.name}</span>
                        <span style={{ color: '#454a4d' }}>/</span>
                    </>
                )}
                <span style={{ fontSize: 14, fontWeight: 700, color: '#ebebeb' }}>{project.name}</span>

                <div style={{ flex: 1 }} />

                {/* View toggle */}
                <div
                    style={{
                        display: 'flex',
                        background: '#191919',
                        borderRadius: 8,
                        padding: 3,
                        gap: 2,
                    }}
                >
                    <button
                        onClick={() => setViewMode('canvas')}
                        style={{
                            padding: '5px 10px',
                            borderRadius: 6,
                            border: 'none',
                            cursor: 'pointer',
                            background: viewMode === 'canvas' ? '#2a2a2a' : 'transparent',
                            color: viewMode === 'canvas' ? '#ebebeb' : '#7a7a7a',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: 12,
                            fontWeight: 600,
                            transition: 'all 0.15s',
                        }}
                    >
                        <LayoutGrid size={13} /> Canvas
                    </button>
                    <button
                        onClick={() => setViewMode('list')}
                        style={{
                            padding: '5px 10px',
                            borderRadius: 6,
                            border: 'none',
                            cursor: 'pointer',
                            background: viewMode === 'list' ? '#2a2a2a' : 'transparent',
                            color: viewMode === 'list' ? '#ebebeb' : '#7a7a7a',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: 12,
                            fontWeight: 600,
                            transition: 'all 0.15s',
                        }}
                    >
                        <List size={13} /> List
                    </button>
                </div>
            </div>

            {/* Content */}
            <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
                {viewMode === 'canvas' ? (
                    <ReactFlow
                        nodes={nodes}
                        edges={[]}
                        nodeTypes={nodeTypes}
                        onNodesChange={onNodesChange}
                        fitView
                        minZoom={0.3}
                        maxZoom={2}
                        defaultViewport={{ x: 0, y: 0, zoom: 0.9 }}
                        proOptions={{ hideAttribution: true }}
                    >
                        {!activeBackground && <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#373c3f" />}
                        <Controls position="bottom-right" />
                    </ReactFlow>
                ) : (
                    <div style={{ padding: '20px 24px 20px 80px', overflowY: 'auto', height: '100%' }}>

                        {/* Minimal Inline Adder */}
                        {!showAdder ? (
                            <button
                                onClick={() => setShowAdder(true)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    padding: '8px 12px',
                                    background: '#2a2a2a',
                                    border: 'none',
                                    borderRadius: 6,
                                    color: '#9b9b9b',
                                    fontSize: 13,
                                    fontWeight: 500,
                                    cursor: 'pointer',
                                    marginBottom: 16,
                                    transition: 'background 0.15s, color 0.15s',
                                    width: '100%',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = '#373c3f';
                                    e.currentTarget.style.color = '#ebebeb';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = '#2a2a2a';
                                    e.currentTarget.style.color = '#9b9b9b';
                                }}
                            >
                                <Plus size={14} /> Add task
                            </button>
                        ) : (
                            <div style={{
                                padding: '10px 14px',
                                background: '#202020',
                                border: '1px solid #373c3f',
                                borderRadius: 8,
                                marginBottom: 16,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 12,
                                boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                            }}>
                                <div style={{ width: 14, height: 14, border: '1px solid #7a7a7a', borderRadius: 4, flexShrink: 0 }} />
                                <input
                                    autoFocus
                                    value={adderTitle}
                                    onChange={(e) => setAdderTitle(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && adderTitle.trim()) {
                                            handleAddTask()
                                        }
                                        if (e.key === 'Escape') closeAdder()
                                    }}
                                    onBlur={() => {
                                        if (!adderTitle.trim()) closeAdder()
                                    }}
                                    placeholder="Task name"
                                    style={{
                                        flex: 1,
                                        background: 'transparent',
                                        border: 'none',
                                        outline: 'none',
                                        color: '#ebebeb',
                                        fontSize: 14,
                                        fontWeight: 500,
                                        fontFamily: 'inherit',
                                    }}
                                />
                            </div>
                        )}

                        {/* Task list */}
                        {tasks.length === 0 && !showAdder && (
                            <div style={{ textAlign: 'center', padding: 40, color: '#7a7a7a' }}>
                                <p style={{ fontSize: 15, fontWeight: 600 }}>No tasks yet</p>
                                <p style={{ fontSize: 13, marginTop: 4 }}>
                                    Click "Add task" above to get started.
                                </p>
                            </div>
                        )}

                        {[...tasks]
                            .sort((a, b) => statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status))
                            .map((task) => {
                                const st = statusStyle[task.status]
                                return (
                                    <div
                                        key={task.id}
                                        onClick={() => setSelectedTask(task)}
                                        style={{
                                            padding: '12px 16px',
                                            background: '#202020',
                                            border: '1px solid #373c3f',
                                            borderRadius: 10,
                                            marginBottom: 6,
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 12,
                                            transition: 'all 0.15s',
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.borderColor = '#454a4d'
                                            e.currentTarget.style.background = '#2a2a2a'
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.borderColor = '#373c3f'
                                            e.currentTarget.style.background = '#202020'
                                        }}
                                    >
                                        <button
                                            onClick={(e) => toggleTaskDone(e, task)}
                                            style={{
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                padding: 0,
                                                display: 'flex',
                                                flexShrink: 0,
                                                color: task.status === 'done' ? '#85e0a3' : priorityColors[task.priority],
                                            }}
                                        >
                                            {task.status === 'done' ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                                        </button>
                                        <span
                                            style={{
                                                flex: 1,
                                                fontSize: 14,
                                                fontWeight: 500,
                                                color: task.status === 'done' ? '#7a7a7a' : '#ebebeb',
                                                textDecoration: task.status === 'done' ? 'line-through' : 'none'
                                            }}
                                        >
                                            {task.title}
                                        </span>
                                        <span
                                            style={{
                                                fontSize: 11,
                                                fontWeight: 600,
                                                padding: '3px 8px',
                                                borderRadius: 5,
                                                background: st.bg,
                                                color: st.text,
                                            }}
                                        >
                                            {st.label}
                                        </span>
                                        {task.dueDate && (
                                            <span style={{ fontSize: 11, color: '#7a7a7a' }}>
                                                {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                            </span>
                                        )}
                                    </div>
                                )
                            })}

                    </div>
                )}
            </div>

            {/* Task Detail */}
            {selectedTask && (
                <TaskDetailModal
                    task={selectedTask}
                    onClose={() => setSelectedTask(null)}
                />
            )}
        </div>
    )
}

export default function BoardPage() {
    return (
        <ReactFlowProvider>
            <BoardInner />
        </ReactFlowProvider>
    )
}
