import { useState } from 'react'
import { Image as ImageIcon, Clock, Edit3 } from 'lucide-react'
import SpacesPanel from './SpacesPanel'
import TimerPanel from './TimerPanel'
import NotesPanel from './NotesPanel'

type ActivePanel = 'spaces' | 'timer' | 'notes' | null

export default function GlobalSidebar() {
    const [activePanel, setActivePanel] = useState<ActivePanel>(null)

    const togglePanel = (panel: ActivePanel) => {
        setActivePanel((prev) => (prev === panel ? null : panel))
    }

    return (
        <>
            <div
                style={{
                    position: 'fixed',
                    top: 80,
                    left: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    background: '#202020',
                    border: '1px solid #373c3f',
                    borderRadius: 16,
                    padding: '12px 0',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
                    zIndex: 1000,
                }}
            >
                <SidebarButton
                    icon={<ImageIcon size={20} />}
                    label="Spaces"
                    isActive={activePanel === 'spaces'}
                    onClick={() => togglePanel('spaces')}
                />
                <SidebarButton
                    icon={<Clock size={20} />}
                    label="Timer"
                    isActive={activePanel === 'timer'}
                    onClick={() => togglePanel('timer')}
                />
                <SidebarButton
                    icon={<Edit3 size={20} />}
                    label="Notes"
                    isActive={activePanel === 'notes'}
                    onClick={() => togglePanel('notes')}
                />
            </div>

            {/* Panels */}
            {activePanel === 'spaces' && <SpacesPanel onClose={() => setActivePanel(null)} />}
            {activePanel === 'timer' && <TimerPanel onClose={() => setActivePanel(null)} />}
            {activePanel === 'notes' && <NotesPanel onClose={() => setActivePanel(null)} />}
        </>
    )
}

function SidebarButton({
    icon,
    label,
    isActive,
    onClick,
}: {
    icon: React.ReactNode
    label: string
    isActive: boolean
    onClick: () => void
}) {
    return (
        <button
            onClick={onClick}
            style={{
                background: 'transparent',
                border: 'none',
                color: isActive ? '#ebebeb' : '#7a7a7a',
                padding: '12px 16px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                transition: 'color 0.15s',
            }}
            title={label}
            onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.color = '#9b9b9b'
            }}
            onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.color = '#7a7a7a'
            }}
        >
            {icon}
            {isActive && (
                <div
                    style={{
                        position: 'absolute',
                        left: 0,
                        top: '20%',
                        height: '60%',
                        width: 3,
                        background: '#7a8cff',
                        borderRadius: '0 4px 4px 0',
                    }}
                />
            )}
        </button>
    )
}
