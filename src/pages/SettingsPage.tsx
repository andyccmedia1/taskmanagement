import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../stores/useAppStore'
import { ArrowLeft, Palette, Trash2, CalendarDays, Sparkles, AlertTriangle } from 'lucide-react'
import type { BucketColor } from '../types'

const colorPresets: { value: BucketColor; name: string; accent: string }[] = [
    { value: 'violet', name: 'Violet', accent: '#9b8bff' },
    { value: 'emerald', name: 'Emerald', accent: '#75d398' },
    { value: 'amber', name: 'Amber', accent: '#ffae5a' },
]

export default function SettingsPage() {
    const navigate = useNavigate()
    const buckets = useAppStore((s) => s.buckets)
    const updateBucket = useAppStore((s) => s.updateBucket)
    const resetAll = useAppStore((s) => s.resetAll)
    const [showReset, setShowReset] = useState(false)
    const [editingBucket, setEditingBucket] = useState<string | null>(null)
    const [editName, setEditName] = useState('')

    const startEdit = (id: string, name: string) => {
        setEditingBucket(id)
        setEditName(name)
    }

    const saveEdit = () => {
        if (editingBucket && editName.trim()) {
            updateBucket(editingBucket, { name: editName.trim() })
        }
        setEditingBucket(null)
    }

    return (
        <div style={{ height: '100vh', background: '#191919', overflowY: 'auto' }}>
            {/* Header */}
            <div
                style={{
                    padding: '16px 24px',
                    borderBottom: '1px solid #373c3f',
                    background: '#202020',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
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
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#ebebeb')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = '#9b9b9b')}
                >
                    <ArrowLeft size={16} />
                    Back to Canvas
                </button>
                <span style={{ color: '#454a4d' }}>|</span>
                <span style={{ fontSize: 16, fontWeight: 700, color: '#ebebeb' }}>Settings</span>
            </div>

            <div style={{ maxWidth: 560, margin: '0 auto', padding: '32px 24px' }}>
                {/* Buckets */}
                <h2 style={{ fontSize: 14, fontWeight: 700, color: '#ebebeb', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Palette size={16} color="#7a8cff" /> Life Buckets
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 40 }}>
                    {buckets.map((bucket) => {
                        const preset = colorPresets.find((c) => c.value === bucket.color)
                        return (
                            <div
                                key={bucket.id}
                                style={{
                                    background: '#202020',
                                    border: '1px solid #373c3f',
                                    borderRadius: 10,
                                    padding: '14px 16px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 12,
                                }}
                            >
                                <div
                                    style={{
                                        width: 12,
                                        height: 12,
                                        borderRadius: '50%',
                                        background: preset?.accent || '#7a8cff',
                                        boxShadow: `0 0 8px ${preset?.accent || '#7a8cff'}`,
                                        flexShrink: 0,
                                    }}
                                />
                                {editingBucket === bucket.id ? (
                                    <input
                                        autoFocus
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') saveEdit()
                                            if (e.key === 'Escape') setEditingBucket(null)
                                        }}
                                        onBlur={saveEdit}
                                        style={{
                                            flex: 1,
                                            background: '#191919',
                                            border: '1px solid #454a4d',
                                            borderRadius: 6,
                                            padding: '4px 8px',
                                            color: '#ebebeb',
                                            fontSize: 14,
                                            outline: 'none',
                                            fontFamily: 'inherit',
                                        }}
                                    />
                                ) : (
                                    <span
                                        style={{ flex: 1, fontSize: 14, fontWeight: 600, color: '#ebebeb', cursor: 'pointer' }}
                                        onClick={() => startEdit(bucket.id, bucket.name)}
                                    >
                                        {bucket.name}
                                    </span>
                                )}

                                {/* Color picker */}
                                <div style={{ display: 'flex', gap: 4 }}>
                                    {colorPresets.map((c) => (
                                        <button
                                            key={c.value}
                                            onClick={() => updateBucket(bucket.id, { color: c.value })}
                                            style={{
                                                width: 20,
                                                height: 20,
                                                borderRadius: '50%',
                                                background: c.accent,
                                                border: bucket.color === c.value ? '2px solid #ebebeb' : '2px solid transparent',
                                                cursor: 'pointer',
                                                transition: 'border-color 0.15s',
                                            }}
                                            title={c.name}
                                        />
                                    ))}
                                </div>
                            </div>
                        )
                    })}
                </div>

                {/* Phase 2 hints */}
                <h2 style={{ fontSize: 14, fontWeight: 700, color: '#ebebeb', marginBottom: 16 }}>
                    Integrations
                </h2>

                <div
                    style={{
                        background: '#202020',
                        border: '1px solid #373c3f',
                        borderRadius: 10,
                        padding: '14px 16px',
                        marginBottom: 8,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        opacity: 0.5,
                    }}
                >
                    <CalendarDays size={16} color="#7a7a7a" />
                    <span style={{ flex: 1, fontSize: 14, color: '#9b9b9b' }}>Google Calendar</span>
                    <span
                        style={{
                            fontSize: 10,
                            fontWeight: 600,
                            color: '#ffae5a',
                            background: 'rgba(255,174,90,0.1)',
                            padding: '2px 8px',
                            borderRadius: 4,
                        }}
                    >
                        Phase 2
                    </span>
                </div>

                <div
                    style={{
                        background: '#202020',
                        border: '1px solid #373c3f',
                        borderRadius: 10,
                        padding: '14px 16px',
                        marginBottom: 40,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        opacity: 0.5,
                    }}
                >
                    <Sparkles size={16} color="#7a7a7a" />
                    <span style={{ flex: 1, fontSize: 14, color: '#9b9b9b' }}>AI Priority Engine</span>
                    <span
                        style={{
                            fontSize: 10,
                            fontWeight: 600,
                            color: '#ffae5a',
                            background: 'rgba(255,174,90,0.1)',
                            padding: '2px 8px',
                            borderRadius: 4,
                        }}
                    >
                        Phase 2
                    </span>
                </div>

                {/* Danger zone */}
                <h2 style={{ fontSize: 14, fontWeight: 700, color: '#ff7e82', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <AlertTriangle size={16} /> Danger Zone
                </h2>

                {showReset ? (
                    <div
                        style={{
                            background: 'rgba(255,126,130,0.05)',
                            border: '1px solid rgba(255,126,130,0.2)',
                            borderRadius: 10,
                            padding: '16px',
                        }}
                    >
                        <p style={{ fontSize: 14, color: '#ff7e82', margin: '0 0 12px' }}>
                            This will delete all projects, tasks, and inbox items and restore defaults. This cannot be undone.
                        </p>
                        <div style={{ display: 'flex', gap: 8 }}>
                            <button
                                onClick={() => {
                                    resetAll()
                                    setShowReset(false)
                                    navigate('/')
                                }}
                                style={{
                                    padding: '8px 16px',
                                    borderRadius: 8,
                                    border: 'none',
                                    background: '#ff7e82',
                                    color: 'white',
                                    fontWeight: 600,
                                    fontSize: 13,
                                    cursor: 'pointer',
                                }}
                            >
                                Confirm Reset
                            </button>
                            <button
                                onClick={() => setShowReset(false)}
                                style={{
                                    padding: '8px 16px',
                                    borderRadius: 8,
                                    border: '1px solid #373c3f',
                                    background: 'transparent',
                                    color: '#9b9b9b',
                                    fontWeight: 600,
                                    fontSize: 13,
                                    cursor: 'pointer',
                                }}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                ) : (
                    <button
                        onClick={() => setShowReset(true)}
                        style={{
                            padding: '10px 16px',
                            borderRadius: 8,
                            border: '1px solid rgba(255,126,130,0.3)',
                            background: 'transparent',
                            color: '#ff7e82',
                            fontWeight: 600,
                            fontSize: 13,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                        }}
                    >
                        <Trash2 size={14} /> Reset All Data
                    </button>
                )}
            </div>
        </div>
    )
}
