import { useState } from 'react'
import { Mic, X } from 'lucide-react'
import CaptureModal from './CaptureModal'

export default function CaptureButton() {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                style={{
                    position: 'fixed',
                    bottom: 32,
                    right: 32,
                    zIndex: 1000,
                    width: 56,
                    height: 56,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #7a8cff, #9b8bff)',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 8px rgba(122, 140, 255, 0.2)',
                    transition: 'all 0.2s ease',
                }}
                className="animate-pulse-ring"
                title="Quick Capture (C)"
                onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.08)'
                    e.currentTarget.style.boxShadow = '0 6px 28px rgba(122, 140, 255, 0.2)'
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)'
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(122, 140, 255, 0.2)'
                }}
            >
                {isOpen ? <X size={24} color="white" /> : <Mic size={24} color="white" />}
            </button>

            {isOpen && <CaptureModal onClose={() => setIsOpen(false)} />}
        </>
    )
}
