import { useAppStore } from '../../stores/useAppStore'
import { X } from 'lucide-react'

const SPACES = [
    { id: 'none', label: 'Default Dark', url: null },
    { id: 'lofi1', label: 'Sunset Cityscape', url: '/backgrounds/media__1773966772851.jpg' },
    { id: 'lofi2', label: 'Lake at Dusk', url: '/backgrounds/media__1773966773019.jpg' },
    { id: 'lofi3', label: 'Evening Riverside', url: '/backgrounds/media__1773966773075.jpg' },
    { id: 'lofi4', label: 'Neon Stargazing', url: '/backgrounds/media__1773966773445.jpg' },
    { id: 'lofi5', label: 'Mountain Retreat', url: '/backgrounds/media__1773966773565.jpg' },
]

export default function SpacesPanel({ onClose }: { onClose: () => void }) {
    const activeBackground = useAppStore((s) => s.activeBackground)
    const setActiveBackground = useAppStore((s) => s.setActiveBackground)

    return (
        <div
            className="animate-slide-right"
            style={{
                position: 'fixed',
                top: 80,
                left: 80, // Offset from the sidebar
                width: 340,
                background: '#191919', // solid dark
                border: '1px solid #373c3f',
                borderRadius: 16,
                padding: 20,
                boxShadow: '0 12px 32px rgba(0,0,0,0.5)',
                zIndex: 1000,
                color: '#ebebeb',
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700 }}>Spaces</h3>
                <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#7a7a7a', cursor: 'pointer', padding: 4 }}>
                    <X size={18} />
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {SPACES.map((space) => {
                    const isActive = space.url === activeBackground
                    return (
                        <div
                            key={space.id}
                            onClick={() => setActiveBackground(space.url)}
                            style={{
                                height: 100,
                                borderRadius: 12,
                                background: space.url ? `url(${space.url})` : '#202020',
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                border: isActive ? '2px solid #7a8cff' : '2px solid transparent',
                                cursor: 'pointer',
                                position: 'relative',
                                overflow: 'hidden',
                                transition: 'all 0.2s',
                            }}
                        >
                            <div
                                style={{
                                    position: 'absolute',
                                    bottom: 0,
                                    left: 0,
                                    right: 0,
                                    padding: '24px 8px 8px',
                                    background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)',
                                    fontSize: 12,
                                    fontWeight: 600,
                                    color: 'white',
                                    textShadow: '0 1px 2px rgba(0,0,0,0.8)',
                                }}
                            >
                                {space.label}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
