import { useState, useEffect } from 'react'
import { Mic, MicOff, Keyboard, Send, Volume2 } from 'lucide-react'
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition'
import { useAppStore } from '../../stores/useAppStore'

interface Props {
    onClose: () => void
}

export default function CaptureModal({ onClose }: Props) {
    const [mode, setMode] = useState<'voice' | 'type'>('voice')
    const [typeText, setTypeText] = useState('')
    const [showSuccess, setShowSuccess] = useState(false)
    const { isListening, transcript, isSupported, start, stop, reset } = useSpeechRecognition()
    const addInboxItem = useAppStore((s) => s.addInboxItem)

    // Keyboard shortcut: Escape to close
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', handler)
        return () => window.removeEventListener('keydown', handler)
    }, [onClose])

    const submitCapture = (text: string, method: 'voice' | 'type') => {
        if (!text.trim()) return
        addInboxItem(text.trim(), method)
        setShowSuccess(true)
        setTimeout(() => {
            setShowSuccess(false)
            onClose()
        }, 800)
    }

    const handleVoiceSubmit = () => {
        if (isListening) stop()
        submitCapture(transcript, 'voice')
        reset()
    }

    const handleTypeSubmit = () => {
        submitCapture(typeText, 'type')
        setTypeText('')
    }

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 999,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                background: 'rgba(0,0,0,0.15)',
                backdropFilter: 'blur(4px)',
            }}
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose()
            }}
        >
            <div
                className="animate-slide-up"
                style={{
                    width: '100%',
                    maxWidth: 480,
                    background: '#202020',
                    border: '1px solid #373c3f',
                    borderRadius: '20px 20px 0 0',
                    padding: '24px 24px 32px',
                    marginBottom: 0,
                }}
            >
                {showSuccess ? (
                    <div
                        style={{
                            textAlign: 'center',
                            padding: 32,
                        }}
                    >
                        <div
                            style={{
                                width: 56,
                                height: 56,
                                borderRadius: '50%',
                                background: 'rgba(16, 185, 129, 0.15)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 12px',
                            }}
                        >
                            <Send size={24} color="#85e0a3" />
                        </div>
                        <p style={{ color: '#85e0a3', fontWeight: 600, fontSize: 16 }}>
                            Captured!
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Tabs */}
                        <div
                            style={{
                                display: 'flex',
                                gap: 4,
                                marginBottom: 20,
                                background: '#191919',
                                borderRadius: 10,
                                padding: 4,
                            }}
                        >
                            <button
                                onClick={() => setMode('voice')}
                                style={{
                                    flex: 1,
                                    padding: '8px 12px',
                                    borderRadius: 8,
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontSize: 13,
                                    fontWeight: 600,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: 6,
                                    background: mode === 'voice' ? '#2a2a2a' : 'transparent',
                                    color: mode === 'voice' ? '#ebebeb' : '#7a7a7a',
                                    transition: 'all 0.15s ease',
                                }}
                            >
                                <Volume2 size={14} /> Voice
                            </button>
                            <button
                                onClick={() => setMode('type')}
                                style={{
                                    flex: 1,
                                    padding: '8px 12px',
                                    borderRadius: 8,
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontSize: 13,
                                    fontWeight: 600,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: 6,
                                    background: mode === 'type' ? '#2a2a2a' : 'transparent',
                                    color: mode === 'type' ? '#ebebeb' : '#7a7a7a',
                                    transition: 'all 0.15s ease',
                                }}
                            >
                                <Keyboard size={14} /> Type
                            </button>
                        </div>

                        {/* Voice mode */}
                        {mode === 'voice' && (
                            <div style={{ textAlign: 'center' }}>
                                {!isSupported ? (
                                    <p style={{ color: '#ff7e82', fontSize: 14 }}>
                                        Voice not supported in this browser. Use Type mode.
                                    </p>
                                ) : (
                                    <>
                                        <button
                                            onClick={isListening ? stop : start}
                                            style={{
                                                width: 80,
                                                height: 80,
                                                borderRadius: '50%',
                                                border: 'none',
                                                cursor: 'pointer',
                                                background: isListening
                                                    ? 'linear-gradient(135deg, #ff7e82, #dc2626)'
                                                    : 'linear-gradient(135deg, #7a8cff, #9b8bff)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                margin: '0 auto 16px',
                                                boxShadow: isListening
                                                    ? '0 0 30px rgba(255,126,130,0.4)'
                                                    : '0 0 30px rgba(122,140,255,0.3)',
                                                transition: 'all 0.2s ease',
                                            }}
                                            className={isListening ? 'animate-recording' : ''}
                                        >
                                            {isListening ? (
                                                <MicOff size={32} color="white" />
                                            ) : (
                                                <Mic size={32} color="white" />
                                            )}
                                        </button>
                                        <p style={{ color: '#9b9b9b', fontSize: 13, marginBottom: 16 }}>
                                            {isListening ? 'Listening… tap to stop' : 'Tap to start recording'}
                                        </p>
                                        {transcript && (
                                            <div
                                                style={{
                                                    background: '#191919',
                                                    borderRadius: 10,
                                                    padding: '12px 16px',
                                                    textAlign: 'left',
                                                    marginBottom: 16,
                                                    minHeight: 40,
                                                    fontSize: 14,
                                                    color: '#ebebeb',
                                                    lineHeight: 1.5,
                                                }}
                                            >
                                                {transcript}
                                            </div>
                                        )}
                                        {transcript && (
                                            <button
                                                onClick={handleVoiceSubmit}
                                                style={{
                                                    width: '100%',
                                                    padding: '12px',
                                                    borderRadius: 10,
                                                    border: 'none',
                                                    cursor: 'pointer',
                                                    background: 'linear-gradient(135deg, #7a8cff, #9b8bff)',
                                                    color: 'white',
                                                    fontWeight: 600,
                                                    fontSize: 14,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    gap: 8,
                                                }}
                                            >
                                                <Send size={16} /> Capture
                                            </button>
                                        )}
                                    </>
                                )}
                            </div>
                        )}

                        {/* Type mode */}
                        {mode === 'type' && (
                            <div>
                                <textarea
                                    autoFocus
                                    value={typeText}
                                    onChange={(e) => setTypeText(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault()
                                            handleTypeSubmit()
                                        }
                                    }}
                                    placeholder="What's on your mind?"
                                    style={{
                                        width: '100%',
                                        minHeight: 80,
                                        background: '#191919',
                                        border: '1px solid #373c3f',
                                        borderRadius: 10,
                                        padding: '12px 16px',
                                        color: '#ebebeb',
                                        fontSize: 14,
                                        resize: 'none',
                                        outline: 'none',
                                        fontFamily: 'inherit',
                                        lineHeight: 1.5,
                                        marginBottom: 12,
                                    }}
                                />
                                <button
                                    onClick={handleTypeSubmit}
                                    disabled={!typeText.trim()}
                                    style={{
                                        width: '100%',
                                        padding: '12px',
                                        borderRadius: 10,
                                        border: 'none',
                                        cursor: typeText.trim() ? 'pointer' : 'not-allowed',
                                        background: typeText.trim()
                                            ? 'linear-gradient(135deg, #7a8cff, #9b8bff)'
                                            : '#373c3f',
                                        color: typeText.trim() ? 'white' : '#7a7a7a',
                                        fontWeight: 600,
                                        fontSize: 14,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: 8,
                                        transition: 'all 0.15s ease',
                                    }}
                                >
                                    <Send size={16} /> Capture
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    )
}
