import { useState, useEffect } from 'react'
import { X, Play, Pause, RotateCcw } from 'lucide-react'

type TimerMode = 'pomodoro' | 'shortBreak' | 'longBreak'

const MODE_TIMES = {
    pomodoro: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60,
}

export default function TimerPanel({ onClose }: { onClose: () => void }) {
    const [mode, setMode] = useState<TimerMode>('pomodoro')
    const [timeLeft, setTimeLeft] = useState(MODE_TIMES.pomodoro)
    const [isActive, setIsActive] = useState(false)

    useEffect(() => {
        let interval: number | null = null
        if (isActive && timeLeft > 0) {
            interval = window.setInterval(() => {
                setTimeLeft((t) => t - 1)
            }, 1000)
        } else if (timeLeft === 0) {
            setIsActive(false)
            // Play sound? (Optional)
        }
        return () => {
            if (interval) clearInterval(interval)
        }
    }, [isActive, timeLeft])

    const handleModeSwitch = (newMode: TimerMode) => {
        setMode(newMode)
        setTimeLeft(MODE_TIMES[newMode])
        setIsActive(false)
    }

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60)
        const s = seconds % 60
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
    }

    return (
        <div
            className="animate-slide-right"
            style={{
                position: 'fixed',
                top: 80,
                left: 80,
                width: 320,
                background: '#191919',
                border: '1px solid #373c3f',
                borderRadius: 16,
                padding: '20px 24px',
                boxShadow: '0 12px 32px rgba(0,0,0,0.5)',
                zIndex: 1000,
                color: '#ebebeb',
                textAlign: 'center',
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700 }}>Timer</h3>
                <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#7a7a7a', cursor: 'pointer', padding: 4 }}>
                    <X size={18} />
                </button>
            </div>

            <div style={{ fontSize: 64, fontWeight: 800, letterSpacing: '-0.03em', margin: '20px 0', fontFamily: 'monospace' }}>
                {formatTime(timeLeft)}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 24 }}>
                <button
                    onClick={() => setIsActive(!isActive)}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '10px 24px',
                        background: isActive ? '#373c3f' : '#ebebeb',
                        color: isActive ? '#ebebeb' : '#0a0e1a',
                        border: 'none',
                        borderRadius: 30,
                        fontSize: 15,
                        fontWeight: 700,
                        cursor: 'pointer',
                    }}
                >
                    {isActive ? <Pause size={18} /> : <Play size={18} />}
                    {isActive ? 'Pause' : 'Start'}
                </button>
                <button
                    onClick={() => {
                        setIsActive(false)
                        setTimeLeft(MODE_TIMES[mode])
                    }}
                    style={{
                        padding: '10px 14px',
                        background: 'transparent',
                        color: '#9b9b9b',
                        border: '1px solid #373c3f',
                        borderRadius: 30,
                        cursor: 'pointer',
                    }}
                >
                    <RotateCcw size={18} />
                </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 6 }}>
                {(['pomodoro', 'shortBreak', 'longBreak'] as TimerMode[]).map((m) => (
                    <button
                        key={m}
                        onClick={() => handleModeSwitch(m)}
                        style={{
                            padding: '6px 10px',
                            background: mode === m ? '#2a2a2a' : 'transparent',
                            color: mode === m ? '#ebebeb' : '#7a7a7a',
                            border: 'none',
                            borderRadius: 6,
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: 'pointer',
                        }}
                    >
                        {m === 'pomodoro' ? 'Pomodoro' : m === 'shortBreak' ? 'Short Break' : 'Long Break'}
                    </button>
                ))}
            </div>
        </div>
    )
}
