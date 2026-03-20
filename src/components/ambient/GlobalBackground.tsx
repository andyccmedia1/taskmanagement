import { useAppStore } from '../../stores/useAppStore'

export default function GlobalBackground() {
    const activeBackground = useAppStore((s) => s.activeBackground)

    if (!activeBackground) return null

    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                backgroundImage: `url(${activeBackground})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                transition: 'background-image 0.5s ease-in-out',
            }}
        >
            {/* Dark overlay to ensure text contrast */}
            <div
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    background: 'rgba(10, 14, 26, 0.4)', // Matching focal dark theme #0a0e1a
                }}
            />
        </div>
    )
}
