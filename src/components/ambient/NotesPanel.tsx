import { useAppStore } from '../../stores/useAppStore'
import { X } from 'lucide-react'

export default function NotesPanel({ onClose }: { onClose: () => void }) {
    const globalNotes = useAppStore((s) => s.globalNotes)
    const setGlobalNotes = useAppStore((s) => s.setGlobalNotes)

    return (
        <div
            className="animate-slide-right"
            style={{
                position: 'fixed',
                top: 80,
                left: 80,
                width: 360,
                height: 480,
                background: '#191919',
                border: '1px solid #373c3f',
                borderRadius: 16,
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 12px 32px rgba(0,0,0,0.5)',
                zIndex: 1000,
                color: '#ebebeb',
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid #373c3f' }}>
                <h3 style={{ fontSize: 16, fontWeight: 700 }}>Scratchpad</h3>
                <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#7a7a7a', cursor: 'pointer', padding: 4 }}>
                    <X size={18} />
                </button>
            </div>

            <textarea
                value={globalNotes}
                onChange={(e) => setGlobalNotes(e.target.value)}
                placeholder="Jot down quick thoughts here..."
                style={{
                    flex: 1,
                    width: '100%',
                    padding: '20px',
                    border: 'none',
                    background: 'transparent',
                    color: '#ebebeb',
                    fontSize: 15,
                    lineHeight: 1.6,
                    resize: 'none',
                    outline: 'none',
                    fontFamily: 'inherit',
                }}
            />
        </div>
    )
}
