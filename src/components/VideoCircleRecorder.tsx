'use client'
import { useState, useRef, useEffect } from 'react'
import { Video, StopCircle, Send, X, RotateCcw } from 'lucide-react'

interface Props {
  onSend: (blob: Blob) => void
  onClose: () => void
}

const getSupportedMimeType = () => {
  const types = [
    'video/mp4;codecs=avc1',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm',
  ]
  return types.find(t => MediaRecorder.isTypeSupported(t)) ?? ''
}

export default function VideoCircleRecorder({ onSend, onClose }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const [phase, setPhase] = useState<'idle' | 'recording' | 'preview'>('idle')
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null)
  const [seconds, setSeconds] = useState(0)
  const MAX_SEC = 60

  useEffect(() => {
    startCamera()
    return () => stopStream()
  }, [])

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 400, height: 400, facingMode: 'user' },
        audio: true,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.muted = true
      }
    } catch {
      alert('Нет доступа к камере')
      onClose()
    }
  }

  const stopStream = () => {
    streamRef.current?.getTracks().forEach(t => t.stop())
    if (timerRef.current) clearInterval(timerRef.current)
  }

  const startRecording = () => {
    if (!streamRef.current) return
    chunksRef.current = []

    const mimeType = getSupportedMimeType()
    const options = mimeType ? { mimeType } : {}
    const recorder = new MediaRecorder(streamRef.current, options)

    recorder.ondataavailable = e => {
      if (e.data.size > 0) chunksRef.current.push(e.data)
    }

    recorder.onstop = () => {
      const detectedType = (mimeType || recorder.mimeType || 'video/mp4').split(';')[0]
      const blob = new Blob(chunksRef.current, { type: detectedType })
      const url = URL.createObjectURL(blob)
      setPreviewBlob(blob)
      setPreviewUrl(url)
      setPhase('preview')
      if (videoRef.current) {
        videoRef.current.srcObject = null
        videoRef.current.src = url
        videoRef.current.muted = false
        videoRef.current.loop = true
        videoRef.current.play()
      }
    }

    recorder.start(100)
    mediaRecorderRef.current = recorder
    setPhase('recording')
    setSeconds(0)
    timerRef.current = setInterval(() => {
      setSeconds(s => {
        if (s + 1 >= MAX_SEC) { stopRecording(); return MAX_SEC }
        return s + 1
      })
    }, 1000)
  }

  const stopRecording = () => {
    mediaRecorderRef.current?.stop()
    if (timerRef.current) clearInterval(timerRef.current)
    stopStream()
  }

  const retake = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(null)
    setPreviewBlob(null)
    setSeconds(0)
    setPhase('idle')
    startCamera()
  }

  const handleSend = () => {
    if (previewBlob) {
      onSend(previewBlob)
      stopStream()
    }
  }

  const progress = (seconds / MAX_SEC) * 283

  return (
    <div className="flex flex-col items-center gap-4 p-4 bg-[var(--surface)] border border-[var(--border)] rounded-2xl w-72">
      <div className="relative">
        <svg className="absolute inset-0 -rotate-90" width="200" height="200" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="none" stroke="var(--border)" strokeWidth="3" />
          {phase === 'recording' && (
            <circle
              cx="50" cy="50" r="45"
              fill="none" stroke="#ef4444" strokeWidth="3"
              strokeDasharray="283"
              strokeDashoffset={283 - progress}
              strokeLinecap="round"
              className="transition-all duration-1000"
            />
          )}
        </svg>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className="w-[200px] h-[200px] rounded-full object-cover bg-black"
          style={{ transform: phase !== 'preview' ? 'scaleX(-1)' : 'none' }}
        />
        {phase === 'recording' && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">
            {seconds}с
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        {phase === 'idle' && (
          <>
            <button onClick={onClose} className="p-2 rounded-full border border-[var(--border)] text-[var(--muted)] hover:bg-gray-100">
              <X size={18} />
            </button>
            <button onClick={startRecording} className="p-3 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors">
              <Video size={20} />
            </button>
          </>
        )}
        {phase === 'recording' && (
          <button onClick={stopRecording} className="p-3 rounded-full bg-red-500 text-white hover:bg-red-600 animate-pulse">
            <StopCircle size={20} />
          </button>
        )}
        {phase === 'preview' && (
          <>
            <button onClick={onClose} className="p-2 rounded-full border border-[var(--border)] text-[var(--muted)] hover:bg-gray-100">
              <X size={18} />
            </button>
            <button onClick={retake} className="p-2 rounded-full border border-[var(--border)] text-[var(--muted)] hover:bg-gray-100">
              <RotateCcw size={18} />
            </button>
            <button onClick={handleSend} className="p-3 rounded-full bg-brand-500 text-white hover:bg-brand-600 transition-colors">
              <Send size={18} />
            </button>
          </>
        )}
      </div>
      <p className="text-xs text-[var(--muted)]">
        {phase === 'idle' && 'Нажмите для записи (до 60 сек)'}
        {phase === 'recording' && `Запись... ${MAX_SEC - seconds}с`}
        {phase === 'preview' && 'Отправить или перезаписать?'}
      </p>
    </div>
  )
}
