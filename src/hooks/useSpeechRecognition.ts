import { useState, useRef, useCallback } from 'react'

interface SpeechRecognitionHook {
    isListening: boolean
    transcript: string
    error: string | null
    isSupported: boolean
    start: () => void
    stop: () => void
    reset: () => void
}

export function useSpeechRecognition(): SpeechRecognitionHook {
    const [isListening, setIsListening] = useState(false)
    const [transcript, setTranscript] = useState('')
    const [error, setError] = useState<string | null>(null)
    const recognitionRef = useRef<SpeechRecognition | null>(null)

    const SpeechRecognitionAPI =
        typeof window !== 'undefined'
            ? window.SpeechRecognition || window.webkitSpeechRecognition
            : null

    const isSupported = !!SpeechRecognitionAPI

    const start = useCallback(() => {
        if (!SpeechRecognitionAPI) {
            setError('Speech recognition not supported in this browser')
            return
        }

        const recognition = new SpeechRecognitionAPI()
        recognition.continuous = true
        recognition.interimResults = true
        recognition.lang = 'en-US'

        recognition.onresult = (event: SpeechRecognitionEvent) => {
            let result = ''
            for (let i = 0; i < event.results.length; i++) {
                result += event.results[i][0].transcript
            }
            setTranscript(result)
        }

        recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
            setError(event.error)
            setIsListening(false)
        }

        recognition.onend = () => {
            setIsListening(false)
        }

        recognitionRef.current = recognition
        recognition.start()
        setIsListening(true)
        setError(null)
    }, [SpeechRecognitionAPI])

    const stop = useCallback(() => {
        recognitionRef.current?.stop()
        setIsListening(false)
    }, [])

    const reset = useCallback(() => {
        setTranscript('')
        setError(null)
    }, [])

    return { isListening, transcript, error, isSupported, start, stop, reset }
}
