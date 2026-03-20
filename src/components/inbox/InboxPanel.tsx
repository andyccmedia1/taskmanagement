import { useState } from 'react'
import { X, Inbox, Clock, ArrowRight, Trash2, AlertTriangle } from 'lucide-react'
import { useAppStore } from '../../stores/useAppStore'

interface Props {
    onClose: () => void
}

export default function InboxPanel({ onClose }: Props) {
    const inbox = useAppStore((s) => s.inbox)
    const buckets = useAppStore((s) => s.buckets)
    const projects = useAppStore((s) => s.projects)
    const assignInboxItem = useAppStore((s) => s.assignInboxItem)
    const deleteInboxItem = useAppStore((s) => s.deleteInboxItem)
    const [assigningId, setAssigningId] = useState<string | null>(null)

    const isOld = (date: string) => {
        const diff = Date.now() - new Date(date).getTime()
        return diff > 7 * 24 * 60 * 60 * 1000
    }

    const timeAgo = (date: string) => {
        const diff = Date.now() - new Date(date).getTime()
        const mins = Math.floor(diff / 60000)
        if (mins < 1) return 'just now'
        if (mins < 60) return `${mins}m ago`
        const hrs = Math.floor(mins / 60)
        if (hrs < 24) return `${hrs}h ago`
        const days = Math.floor(hrs / 24)
        return `${days}d ago`
    }

    return (
        <div
            className="animate-slide-right"
            style={{
                position: 'fixed',
                top: 0,
                right: 0,
                bottom: 0,
                width: 420,
                background: '#202020',
                borderLeft: '1px solid #373c3f',
                zIndex: 900,
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '-8px 0 40px rgba(0,0,0,0.15)',
            }}
        >
            {/* Header */}
            <div
                style={{
                    padding: '20px 24px',
                    borderBottom: '1px solid #373c3f',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Inbox size={20} color="#7a8cff" />
                    <span style={{ fontSize: 16, fontWeight: 700, color: '#ebebeb' }}>
                        Capture Inbox
                    </span>
                    {inbox.length > 0 && (
                        <span
                            style={{
                                background: '#7a8cff',
                                color: 'white',
                                fontSize: 11,
                                fontWeight: 700,
                                padding: '2px 8px',
                                borderRadius: 10,
                            }}
                        >
                            {inbox.length}
                        </span>
                    )}
                </div>
                <button
                    onClick={onClose}
                    style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 4,
                        color: '#7a7a7a',
                    }}
                >
                    <X size={20} />
                </button>
            </div>

            {/* Items */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
                {inbox.length === 0 ? (
                    <div
                        style={{
                            textAlign: 'center',
                            padding: '60px 20px',
                            color: '#7a7a7a',
                        }}
                    >
                        <Inbox size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                        <p style={{ fontSize: 15, fontWeight: 600 }}>Your inbox is clear 🎉</p>
                        <p style={{ fontSize: 13, marginTop: 4 }}>
                            Captured items will appear here.
                        </p>
                    </div>
                ) : (
                    inbox.map((item) => (
                        <div
                            key={item.id}
                            style={{
                                background: '#191919',
                                borderRadius: 10,
                                padding: '14px 16px',
                                marginBottom: 8,
                                border: isOld(item.capturedAt) ? '1px solid #78350f' : '1px solid #373c3f',
                            }}
                        >
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    justifyContent: 'space-between',
                                    gap: 8,
                                }}
                            >
                                <p style={{ fontSize: 14, color: '#ebebeb', lineHeight: 1.5, flex: 1, margin: 0 }}>
                                    {item.text}
                                </p>
                            </div>

                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    marginTop: 10,
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <Clock size={11} color="#7a7a7a" />
                                    <span style={{ fontSize: 11, color: '#7a7a7a' }}>{timeAgo(item.capturedAt)}</span>
                                    {item.method === 'voice' && (
                                        <span
                                            style={{
                                                fontSize: 10,
                                                color: '#9db0ff',
                                                background: 'rgba(122,140,255,0.1)',
                                                padding: '1px 6px',
                                                borderRadius: 4,
                                                fontWeight: 600,
                                            }}
                                        >
                                            VOICE
                                        </span>
                                    )}
                                    {isOld(item.capturedAt) && (
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                                            <AlertTriangle size={11} color="#ffae5a" />
                                            <span style={{ fontSize: 10, color: '#ffae5a', fontWeight: 600 }}>OLD</span>
                                        </span>
                                    )}
                                </div>

                                <div style={{ display: 'flex', gap: 4 }}>
                                    {assigningId === item.id ? (
                                        <div
                                            style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: 4,
                                                background: '#2a2a2a',
                                                borderRadius: 8,
                                                padding: 8,
                                                position: 'absolute',
                                                right: 24,
                                                zIndex: 10,
                                                minWidth: 180,
                                                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                                                border: '1px solid #373c3f',
                                            }}
                                        >
                                            <span style={{ fontSize: 11, color: '#7a7a7a', fontWeight: 600, padding: '0 4px' }}>
                                                ASSIGN TO PROJECT
                                            </span>
                                            {buckets.map((bucket) => {
                                                const bucketProjects = projects.filter((p) => p.bucketId === bucket.id)
                                                if (bucketProjects.length === 0) return null
                                                return (
                                                    <div key={bucket.id}>
                                                        <span
                                                            style={{
                                                                fontSize: 10,
                                                                color: '#9b9b9b',
                                                                textTransform: 'uppercase',
                                                                letterSpacing: '0.05em',
                                                                padding: '4px 4px 2px',
                                                                display: 'block',
                                                            }}
                                                        >
                                                            {bucket.name}
                                                        </span>
                                                        {bucketProjects.map((proj) => (
                                                            <button
                                                                key={proj.id}
                                                                onClick={() => {
                                                                    assignInboxItem(item.id, proj.id)
                                                                    setAssigningId(null)
                                                                }}
                                                                style={{
                                                                    width: '100%',
                                                                    textAlign: 'left',
                                                                    padding: '6px 8px',
                                                                    borderRadius: 6,
                                                                    border: 'none',
                                                                    background: 'transparent',
                                                                    color: '#ebebeb',
                                                                    fontSize: 13,
                                                                    cursor: 'pointer',
                                                                    transition: 'background 0.1s',
                                                                }}
                                                                onMouseEnter={(e) => {
                                                                    e.currentTarget.style.background = '#2f3437'
                                                                }}
                                                                onMouseLeave={(e) => {
                                                                    e.currentTarget.style.background = 'transparent'
                                                                }}
                                                            >
                                                                {proj.name}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )
                                            })}
                                            <button
                                                onClick={() => setAssigningId(null)}
                                                style={{
                                                    fontSize: 12,
                                                    color: '#7a7a7a',
                                                    background: 'none',
                                                    border: 'none',
                                                    cursor: 'pointer',
                                                    marginTop: 4,
                                                    padding: '4px',
                                                }}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <button
                                                onClick={() => setAssigningId(item.id)}
                                                style={{
                                                    padding: '4px 10px',
                                                    borderRadius: 6,
                                                    border: 'none',
                                                    cursor: 'pointer',
                                                    background: 'rgba(122,140,255,0.15)',
                                                    color: '#9db0ff',
                                                    fontSize: 12,
                                                    fontWeight: 600,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 4,
                                                }}
                                            >
                                                <ArrowRight size={12} /> Assign
                                            </button>
                                            <button
                                                onClick={() => deleteInboxItem(item.id)}
                                                style={{
                                                    padding: '4px 8px',
                                                    borderRadius: 6,
                                                    border: 'none',
                                                    cursor: 'pointer',
                                                    background: 'rgba(255,126,130,0.1)',
                                                    color: '#ff7e82',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                }}
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}
