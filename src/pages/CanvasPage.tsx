import { useState, useCallback, useMemo, useEffect } from 'react'
import {
    ReactFlow,
    Background,
    Controls,
    type Node,
    type OnNodesChange,
    applyNodeChanges,
    BackgroundVariant,
    ReactFlowProvider,
    useReactFlow,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useAppStore } from '../stores/useAppStore'
import BucketNode from '../components/canvas/BucketNode'
import ProjectCardNode from '../components/canvas/ProjectCardNode'
import type { Bucket } from '../types'
import CaptureButton from '../components/capture/CaptureButton'
import InboxPanel from '../components/inbox/InboxPanel'
import TasksOverviewPanel from '../components/ui/TasksOverviewPanel'
import { Inbox, Plus, Settings, X, Sparkles, CalendarDays, FolderPlus, ListTodo } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const nodeTypes = {
    bucket: BucketNode,
    projectCard: ProjectCardNode,
}

function CanvasInner() {
    const navigate = useNavigate()
    const buckets = useAppStore((s) => s.buckets)
    const projects = useAppStore((s) => s.projects)
    const inbox = useAppStore((s) => s.inbox)
    const canvasState = useAppStore((s) => s.canvasState)
    const updateProject = useAppStore((s) => s.updateProject)
    const updateBucket = useAppStore((s) => s.updateBucket)
    const addProject = useAppStore((s) => s.addProject)
    const addBucket = useAppStore((s) => s.addBucket)
    const setCanvasState = useAppStore((s) => s.setCanvasState)
    const activeBackground = useAppStore((s) => s.activeBackground)
    const { screenToFlowPosition } = useReactFlow()

    const [inboxOpen, setInboxOpen] = useState(false)
    const [tasksOpen, setTasksOpen] = useState(false)

    const toggleInbox = () => {
        if (!inboxOpen) setTasksOpen(false)
        setInboxOpen(!inboxOpen)
    }

    const toggleTasks = () => {
        if (!tasksOpen) setInboxOpen(false)
        setTasksOpen(!tasksOpen)
    }

    const [newProjectModal, setNewProjectModal] = useState(false)
    const [newProjectName, setNewProjectName] = useState('')
    const [newProjectBucket, setNewProjectBucket] = useState(buckets[0]?.id || '')
    const [showDailyFocus, setShowDailyFocus] = useState(true)

    const [newBucketModal, setNewBucketModal] = useState(false)
    const [newBucketName, setNewBucketName] = useState('')
    const [newBucketColor, setNewBucketColor] = useState<Bucket['color']>('violet')

    // Right-click context menu state
    const [contextMenu, setContextMenu] = useState<{
        screenX: number
        screenY: number
        canvasX: number
        canvasY: number
    } | null>(null)

    const initialNodes: Node[] = useMemo(() => {
        const bucketNodes: Node[] = buckets.map((b) => ({
            id: b.id,
            type: 'bucket',
            position: b.position,
            data: {
                label: b.name,
                color: b.color,
                width: b.width,
                height: b.height,
            },
            draggable: true,
            selectable: false,
            zIndex: 0,
        }))

        const projectNodes: Node[] = projects.map((p) => {
            const bucket = buckets.find((b) => b.id === p.bucketId)
            return {
                id: p.id,
                type: 'projectCard',
                position: p.position,
                data: {
                    label: p.name,
                    projectId: p.id,
                    bucketColor: bucket?.color || 'violet',
                },
                draggable: true,
                zIndex: 10,
            }
        })

        return [...bucketNodes, ...projectNodes]
    }, [buckets, projects])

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
                    if (buckets.find((b) => b.id === change.id)) {
                        updateBucket(change.id, { position: pos })
                    } else {
                        updateProject(change.id, { position: pos })
                    }
                }
            }
        },
        [buckets, updateBucket, updateProject]
    )

    const handleCreateProject = () => {
        if (!newProjectName.trim()) return
        addProject(newProjectName.trim(), newProjectBucket)
        setNewProjectModal(false)
        setNewProjectName('')
        if (contextMenu) setContextMenu(null)
    }

    const handleCreateBucket = () => {
        if (!newBucketName.trim()) return
        addBucket(newBucketName.trim(), newBucketColor)
        setNewBucketModal(false)
        setNewBucketName('')
        setNewBucketColor('violet')
    }

    // Right-click on canvas background
    const handlePaneContextMenu = useCallback(
        (event: any) => {
            event.preventDefault()
            const clientX = event.clientX ?? 0
            const clientY = event.clientY ?? 0
            let canvasX = clientX
            let canvasY = clientY
            try {
                const flowPos = screenToFlowPosition({ x: clientX, y: clientY })
                canvasX = flowPos.x
                canvasY = flowPos.y
            } catch {
                // fallback to screen coords
            }
            setContextMenu({
                screenX: clientX,
                screenY: clientY,
                canvasX,
                canvasY,
            })
        },
        [screenToFlowPosition]
    )

    // Close context menu on click anywhere
    const handlePaneClick = useCallback(() => {
        if (contextMenu) setContextMenu(null)
    }, [contextMenu])

    return (
        <div style={{ width: '100vw', height: '100vh', background: activeBackground ? 'transparent' : '#0a0e1a' }}>
            {/* Top toolbar */}
            <div
                style={{
                    position: 'absolute',
                    top: 16,
                    left: 16,
                    zIndex: 100,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                }}
            >
                <div
                    style={{
                        background: '#202020',
                        border: '1px solid #373c3f',
                        borderRadius: 12,
                        padding: '8px 16px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    }}
                >
                    <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em' }}>
                        <span style={{ color: '#7a8cff' }}>F</span>
                        <span style={{ color: '#ebebeb' }}>ocal</span>
                    </span>
                </div>
            </div>

            {/* Right toolbar */}
            <div
                style={{
                    position: 'absolute',
                    top: 16,
                    right: inboxOpen || tasksOpen ? 436 : 16,
                    zIndex: 100,
                    display: 'flex',
                    gap: 8,
                    transition: 'right 0.25s ease',
                }}
            >
                <button
                    onClick={() => setNewBucketModal(true)}
                    style={{
                        padding: '8px 14px',
                        borderRadius: 10,
                        border: '1px solid #373c3f',
                        background: '#202020',
                        color: '#ebebeb',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                        transition: 'all 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#454a4d')}
                    onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#373c3f')}
                >
                    <FolderPlus size={14} /> New Bucket
                </button>

                <button
                    onClick={() => setNewProjectModal(true)}
                    style={{
                        padding: '8px 14px',
                        borderRadius: 10,
                        border: '1px solid #373c3f',
                        background: '#202020',
                        color: '#ebebeb',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                        transition: 'all 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#454a4d')}
                    onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#373c3f')}
                >
                    <Plus size={14} /> New Project
                </button>

                <button
                    onClick={toggleTasks}
                    style={{
                        padding: '8px 14px',
                        borderRadius: 10,
                        border: tasksOpen ? '1px solid #7a8cff' : '1px solid #373c3f',
                        background: tasksOpen ? 'rgba(122,140,255,0.1)' : '#202020',
                        color: tasksOpen ? '#9db0ff' : '#ebebeb',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                        transition: 'all 0.15s',
                    }}
                >
                    <ListTodo size={14} /> Tasks
                </button>

                <button
                    onClick={toggleInbox}
                    style={{
                        padding: '8px 14px',
                        borderRadius: 10,
                        border: inboxOpen ? '1px solid #7a8cff' : '1px solid #373c3f',
                        background: inboxOpen ? 'rgba(122,140,255,0.1)' : '#202020',
                        color: inboxOpen ? '#9db0ff' : '#ebebeb',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                        transition: 'all 0.15s',
                        position: 'relative',
                    }}
                >
                    <Inbox size={14} /> Inbox
                    {inbox.length > 0 && (
                        <span
                            style={{
                                position: 'absolute',
                                top: -6,
                                right: -6,
                                background: '#ff7e82',
                                color: 'white',
                                fontSize: 10,
                                fontWeight: 700,
                                width: 18,
                                height: 18,
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            {inbox.length}
                        </span>
                    )}
                </button>

                <button
                    onClick={() => navigate('/settings')}
                    style={{
                        padding: '8px 10px',
                        borderRadius: 10,
                        border: '1px solid #373c3f',
                        background: '#202020',
                        color: '#9b9b9b',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                        transition: 'all 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#ebebeb')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = '#9b9b9b')}
                >
                    <Settings size={16} />
                </button>
            </div>

            {/* Calendar strip placeholder */}
            <div
                style={{
                    position: 'absolute',
                    top: 16,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 100,
                    background: '#202020',
                    border: '1px solid #373c3f',
                    borderRadius: 10,
                    padding: '6px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                }}
            >
                <CalendarDays size={14} color="#7a7a7a" />
                <span style={{ fontSize: 12, color: '#7a7a7a', fontWeight: 500 }}>
                    Calendar — Connect in Phase 2
                </span>
            </div>

            {/* Daily Focus placeholder */}
            {showDailyFocus && (
                <div
                    className="animate-fade-in"
                    style={{
                        position: 'absolute',
                        bottom: 100,
                        left: 20,
                        zIndex: 100,
                        width: 280,
                        background: '#202020',
                        border: '1px solid #373c3f',
                        borderRadius: 14,
                        padding: '16px 18px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Sparkles size={14} color="#ffae5a" />
                            <span style={{ fontSize: 13, fontWeight: 700, color: '#ebebeb' }}>Daily Focus</span>
                        </div>
                        <button
                            onClick={() => setShowDailyFocus(false)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#7a7a7a', padding: 2 }}
                        >
                            <X size={14} />
                        </button>
                    </div>
                    <p style={{ fontSize: 12, color: '#9b9b9b', lineHeight: 1.5, margin: 0 }}>
                        AI-powered daily focus will suggest your top priorities here.
                    </p>
                    <span
                        style={{
                            fontSize: 10,
                            color: '#ffae5a',
                            fontWeight: 600,
                            background: 'rgba(255,174,90,0.1)',
                            padding: '2px 8px',
                            borderRadius: 4,
                            marginTop: 8,
                            display: 'inline-block',
                        }}
                    >
                        Coming in Phase 2
                    </span>
                </div>
            )}

            {/* Canvas */}
            <ReactFlow
                nodes={nodes}
                edges={[]}
                onNodesChange={onNodesChange}
                nodeTypes={nodeTypes}
                defaultViewport={{ x: canvasState.x, y: canvasState.y, zoom: canvasState.zoom }}
                onMoveEnd={(_event, viewport) => {
                    setCanvasState({ x: viewport.x, y: viewport.y, zoom: viewport.zoom })
                }}
                onPaneContextMenu={handlePaneContextMenu}
                onPaneClick={handlePaneClick}
                minZoom={0.2}
                maxZoom={2}
                proOptions={{ hideAttribution: true }}
            >
                {!activeBackground && <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#373c3f" />}
                <Controls position="bottom-right" />
            </ReactFlow>

            {/* Right-click context menu */}
            {contextMenu && (
                <div
                    className="animate-fade-in"
                    style={{
                        position: 'fixed',
                        left: contextMenu.screenX,
                        top: contextMenu.screenY,
                        zIndex: 200,
                        background: '#2a2a2a',
                        border: '1px solid #454a4d',
                        borderRadius: 10,
                        padding: 4,
                        minWidth: 180,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    }}
                >
                    <button
                        onClick={() => {
                            setNewProjectModal(true)
                        }}
                        style={{
                            width: '100%',
                            padding: '10px 14px',
                            borderRadius: 7,
                            border: 'none',
                            cursor: 'pointer',
                            background: 'transparent',
                            color: '#ebebeb',
                            fontSize: 13,
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            textAlign: 'left',
                            transition: 'background 0.1s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = '#2f3437')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                        <FolderPlus size={16} color="#7a8cff" />
                        New Project Here
                    </button>
                </div>
            )}

            {/* Inbox panel */}
            {inboxOpen && <InboxPanel onClose={() => setInboxOpen(false)} />}

            {/* Tasks panel */}
            {tasksOpen && <TasksOverviewPanel onClose={() => setTasksOpen(false)} />}

            {/* Capture FAB */}
            <CaptureButton />

            {/* New Project Modal */}
            {newProjectModal && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        zIndex: 1000,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'rgba(0,0,0,0.15)',
                        backdropFilter: 'blur(4px)',
                    }}
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setNewProjectModal(false)
                            setContextMenu(null)
                        }
                    }}
                >
                    <div
                        className="animate-slide-up"
                        style={{
                            background: '#202020',
                            border: '1px solid #373c3f',
                            borderRadius: 16,
                            padding: 24,
                            width: 380,
                            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        }}
                    >
                        <h3 style={{ fontSize: 18, fontWeight: 700, color: '#ebebeb', marginTop: 0, marginBottom: 20 }}>
                            New Project
                        </h3>

                        <label style={{ fontSize: 12, color: '#9b9b9b', fontWeight: 600, marginBottom: 6, display: 'block' }}>
                            Project Name
                        </label>
                        <input
                            autoFocus
                            value={newProjectName}
                            onChange={(e) => setNewProjectName(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') handleCreateProject()
                            }}
                            placeholder="e.g. Q2 Campaign Launch"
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
                                marginBottom: 16,
                            }}
                        />

                        <label style={{ fontSize: 12, color: '#9b9b9b', fontWeight: 600, marginBottom: 6, display: 'block' }}>
                            Life Bucket
                        </label>
                        <select
                            value={newProjectBucket}
                            onChange={(e) => setNewProjectBucket(e.target.value)}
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
                                marginBottom: 24,
                            }}
                        >
                            {buckets.map((b) => (
                                <option key={b.id} value={b.id}>
                                    {b.name}
                                </option>
                            ))}
                        </select>

                        <div style={{ display: 'flex', gap: 8 }}>
                            <button
                                onClick={handleCreateProject}
                                disabled={!newProjectName.trim()}
                                style={{
                                    flex: 1,
                                    padding: '10px',
                                    borderRadius: 10,
                                    border: 'none',
                                    cursor: newProjectName.trim() ? 'pointer' : 'not-allowed',
                                    background: newProjectName.trim()
                                        ? 'linear-gradient(135deg, #7a8cff, #9b8bff)'
                                        : '#373c3f',
                                    color: newProjectName.trim() ? 'white' : '#7a7a7a',
                                    fontWeight: 600,
                                    fontSize: 14,
                                }}
                            >
                                Create
                            </button>
                            <button
                                onClick={() => {
                                    setNewProjectModal(false)
                                    setContextMenu(null)
                                }}
                                style={{
                                    padding: '10px 20px',
                                    borderRadius: 10,
                                    border: '1px solid #373c3f',
                                    background: 'transparent',
                                    color: '#9b9b9b',
                                    fontWeight: 600,
                                    fontSize: 14,
                                    cursor: 'pointer',
                                }}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* New Bucket Modal */}
            {newBucketModal && (
                <div
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        background: 'rgba(0,0,0,0.6)',
                        zIndex: 200,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                    onClick={() => setNewBucketModal(false)}
                >
                    <div
                        className="animate-slide-up"
                        style={{
                            background: '#202020',
                            padding: 24,
                            borderRadius: 16,
                            width: 360,
                            border: '1px solid #373c3f',
                            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#ebebeb', marginBottom: 16 }}>
                            Create New Bucket
                        </h2>

                        <label style={{ fontSize: 13, fontWeight: 600, color: '#9b9b9b', display: 'block', marginBottom: 8 }}>
                            Bucket Name
                        </label>
                        <input
                            autoFocus
                            value={newBucketName}
                            onChange={(e) => setNewBucketName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && newBucketName.trim() && handleCreateBucket()}
                            placeholder="e.g. Freelance Work"
                            style={{
                                width: '100%',
                                padding: '10px 14px',
                                borderRadius: 8,
                                border: '1px solid #373c3f',
                                background: '#191919',
                                color: '#ebebeb',
                                fontSize: 14,
                                outline: 'none',
                                marginBottom: 16,
                            }}
                        />

                        <label style={{ fontSize: 13, fontWeight: 600, color: '#9b9b9b', display: 'block', marginBottom: 8 }}>
                            Theme Color
                        </label>
                        <select
                            value={newBucketColor}
                            onChange={(e) => setNewBucketColor(e.target.value as Bucket['color'])}
                            style={{
                                width: '100%',
                                padding: '10px 14px',
                                borderRadius: 8,
                                border: '1px solid #373c3f',
                                background: '#191919',
                                color: '#ebebeb',
                                fontSize: 14,
                                outline: 'none',
                                marginBottom: 24,
                            }}
                        >
                            <option value="violet">Lavender (Violet)</option>
                            <option value="emerald">Mint (Emerald)</option>
                            <option value="amber">Peach (Amber)</option>
                        </select>

                        <div style={{ display: 'flex', gap: 8 }}>
                            <button
                                onClick={handleCreateBucket}
                                disabled={!newBucketName.trim()}
                                style={{
                                    flex: 1,
                                    padding: '10px',
                                    borderRadius: 10,
                                    border: 'none',
                                    cursor: newBucketName.trim() ? 'pointer' : 'not-allowed',
                                    background: newBucketName.trim()
                                        ? '#7a8cff'
                                        : '#373c3f',
                                    color: newBucketName.trim() ? 'white' : '#7a7a7a',
                                    fontWeight: 600,
                                    fontSize: 14,
                                }}
                            >
                                Create
                            </button>
                            <button
                                onClick={() => setNewBucketModal(false)}
                                style={{
                                    padding: '10px 20px',
                                    borderRadius: 10,
                                    border: '1px solid #373c3f',
                                    background: 'transparent',
                                    color: '#9b9b9b',
                                    fontWeight: 600,
                                    fontSize: 14,
                                    cursor: 'pointer',
                                }}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default function CanvasPage() {
    return (
        <ReactFlowProvider>
            <CanvasInner />
        </ReactFlowProvider>
    )
}
