import { memo, useState, useMemo, useRef, useEffect } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../../stores/useAppStore'
import { FolderOpen, ChevronRight, CheckCircle2, Trash2 } from 'lucide-react'

interface ProjectCardData {
    label: string
    projectId: string
    bucketColor: 'violet' | 'emerald' | 'amber'
}

const accentMap = {
    violet: '#9b8bff',
    emerald: '#75d398',
    amber: '#ffae5a',
}

function ProjectCardNode({ data }: NodeProps) {
    const d = data as unknown as ProjectCardData
    const navigate = useNavigate()
    const deleteProject = useAppStore((s) => s.deleteProject)

    const allTasks = useAppStore((s) => s.tasks)
    const { doneTasks, totalTasks } = useMemo(() => {
        const projectTasks = allTasks.filter((t) => t.projectId === d.projectId)
        return {
            doneTasks: projectTasks.filter((t) => t.status === 'done').length,
            totalTasks: projectTasks.length,
        }
    }, [allTasks, d.projectId])

    const accent = accentMap[d.bucketColor] || accentMap.violet

    const [showMenu, setShowMenu] = useState(false)
    const [confirmDelete, setConfirmDelete] = useState(false)
    const menuRef = useRef<HTMLDivElement>(null)

    // Close menu on outside click
    useEffect(() => {
        if (!showMenu) return
        const handler = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as HTMLElement)) {
                setShowMenu(false)
                setConfirmDelete(false)
            }
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [showMenu])

    const handleContextMenu = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setShowMenu(true)
        setConfirmDelete(false)
    }

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation()
        if (!confirmDelete) {
            setConfirmDelete(true)
            return
        }
        deleteProject(d.projectId)
        setShowMenu(false)
    }

    return (
        <div
            onClick={() => navigate(`/board/${d.projectId}`)}
            onContextMenu={handleContextMenu}
            style={{
                width: 210,
                background: '#202020',
                border: '1px solid #373c3f',
                borderRadius: 12,
                padding: '14px 16px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                position: 'relative',
            }}
            onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#454a4d'
                e.currentTarget.style.transform = 'translateY(-2px)'
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)'
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#373c3f'
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = 'none'
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <FolderOpen size={16} color={accent} />
                <span style={{ fontSize: 14, fontWeight: 600, color: '#ebebeb', flex: 1 }}>
                    {d.label}
                </span>
                <ChevronRight size={14} color="#7a7a7a" />
            </div>

            {totalTasks > 0 ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <CheckCircle2 size={12} color="#7a7a7a" />
                    <span style={{ fontSize: 12, color: '#9b9b9b' }}>
                        {doneTasks}/{totalTasks} tasks
                    </span>
                    <div
                        style={{
                            flex: 1,
                            height: 3,
                            background: '#373c3f',
                            borderRadius: 2,
                            marginLeft: 4,
                            overflow: 'hidden',
                        }}
                    >
                        <div
                            style={{
                                width: `${(doneTasks / totalTasks) * 100}%`,
                                height: '100%',
                                background: accent,
                                borderRadius: 2,
                                transition: 'width 0.3s ease',
                            }}
                        />
                    </div>
                </div>
            ) : (
                <span style={{ fontSize: 12, color: '#7a7a7a' }}>No tasks yet</span>
            )}

            {/* Context menu */}
            {showMenu && (
                <div
                    ref={menuRef}
                    className="animate-fade-in"
                    style={{
                        position: 'absolute',
                        top: -4,
                        right: -160,
                        zIndex: 50,
                        background: '#2a2a2a',
                        border: '1px solid #454a4d',
                        borderRadius: 10,
                        padding: 4,
                        minWidth: 150,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    }}
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        onClick={handleDelete}
                        style={{
                            width: '100%',
                            padding: '8px 12px',
                            borderRadius: 7,
                            border: 'none',
                            cursor: 'pointer',
                            background: confirmDelete ? 'rgba(255,126,130,0.15)' : 'transparent',
                            color: '#ff7e82',
                            fontSize: 13,
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            textAlign: 'left',
                            transition: 'background 0.1s',
                        }}
                        onMouseEnter={(e) => {
                            if (!confirmDelete) e.currentTarget.style.background = 'rgba(255,126,130,0.08)'
                        }}
                        onMouseLeave={(e) => {
                            if (!confirmDelete) e.currentTarget.style.background = 'transparent'
                        }}
                    >
                        <Trash2 size={14} />
                        {confirmDelete ? 'Click again to confirm' : 'Delete Project'}
                    </button>
                </div>
            )}

            <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
            <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
        </div>
    )
}

export default memo(ProjectCardNode)
