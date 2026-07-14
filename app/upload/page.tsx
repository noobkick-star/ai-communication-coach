'use client'

import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'text/plain']
const MAX_SIZE_MB = 5

export default function UploadPage() {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingStage, setLoadingStage] = useState('')

  const validate = (f: File): string | null => {
    const isImage = f.type.startsWith('image/')
    const isTxt = f.type === 'text/plain' || f.name.endsWith('.txt')
    if (!isImage && !isTxt) return 'Only .txt files or screenshots (.jpg, .png, .webp) are supported.'
    if (f.size > MAX_SIZE_MB * 1024 * 1024) return `File too large. Max ${MAX_SIZE_MB}MB.`
    return null
  }

  const handleFile = useCallback((f: File) => {
    const err = validate(f)
    setError(err)
    setFile(err ? null : f)
  }, [])

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }, [handleFile])

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) handleFile(f)
  }

  const handleSubmit = async () => {
    if (!file) return
    setLoading(true)
    setError(null)

    try {
      setLoadingStage('Reading your chat...')
      const form = new FormData()
      form.append('file', file)

      const parseRes = await fetch('/api/parse', { method: 'POST', body: form })
      const parseData = await parseRes.json()

      if (!parseRes.ok) {
        setError(parseData.error || 'Failed to read file.')
        setLoading(false)
        return
      }

      setLoadingStage('Understanding your conversation...')
      const questionsRes = await fetch('/api/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ raw_text: parseData.raw_text }),
      })
      const questionsData = await questionsRes.json()

      if (!questionsRes.ok) {
        setError(questionsData.error || 'Failed to analyse chat.')
        setLoading(false)
        return
      }

      // Store state in sessionStorage — no URL params for large payloads
      sessionStorage.setItem('chat_raw_text', parseData.raw_text)
      sessionStorage.setItem('chat_summary', JSON.stringify(questionsData.summary))
      sessionStorage.setItem('chat_questions', JSON.stringify(questionsData.questions))

      router.push('/context')
    } catch {
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <main className="flex flex-col min-h-screen">
      <nav className="flex items-center justify-between px-8 py-5 border-b" style={{ borderColor: 'var(--border)' }}>
        <Link href="/" className="font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
          CommCoach
        </Link>
        <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
          <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: 'var(--accent)', color: '#fff' }}>1</span>
          Upload
          <span style={{ color: 'var(--border)' }}>—</span>
          <span>Questions</span>
          <span style={{ color: 'var(--border)' }}>—</span>
          <span>Report</span>
        </div>
      </nav>

      <div className="flex flex-col items-center justify-center flex-1 px-6 py-16 max-w-xl mx-auto w-full gap-8">
        <div className="flex flex-col gap-2 text-center">
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Upload your chat</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            WhatsApp .txt export or a screenshot. Processed in-memory — never stored.
          </p>
        </div>

        {/* Drop zone */}
        <div
          className="w-full rounded-2xl border-2 border-dashed p-10 flex flex-col items-center gap-4 cursor-pointer transition-colors"
          style={{
            borderColor: dragOver ? 'var(--accent)' : file ? 'var(--green)' : 'var(--border)',
            background: dragOver ? 'var(--accent-muted)' : 'var(--surface)',
          }}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
        >
          <input ref={inputRef} type="file" accept={ACCEPTED_TYPES.join(',')} className="hidden" onChange={onInputChange} />

          {file ? (
            <>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'rgba(74,222,128,0.12)' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{file.name}</span>
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {(file.size / 1024).toFixed(1)} KB · {file.type.startsWith('image/') ? 'Screenshot' : 'Text export'}
                </span>
              </div>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Click to change file</span>
            </>
          ) : (
            <>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'var(--accent-muted)' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Drop your file here</span>
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>or click to browse</span>
              </div>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                .txt (WhatsApp export) · .jpg · .png · .webp · max 5MB
              </span>
            </>
          )}
        </div>

        {error && (
          <div className="w-full rounded-xl px-4 py-3 text-sm" style={{ background: 'rgba(248,113,113,0.1)', color: 'var(--red)', border: '1px solid rgba(248,113,113,0.2)' }}>
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }} />
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{loadingStage}</span>
          </div>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={!file}
            className="w-full py-3.5 rounded-xl font-semibold text-sm transition-opacity"
            style={{
              background: 'var(--accent)',
              color: '#fff',
              opacity: file ? 1 : 0.4,
              cursor: file ? 'pointer' : 'not-allowed',
            }}
          >
            Analyse my chat
          </button>
        )}

        <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0110 0v4" />
          </svg>
          Your chat is processed in-memory and never saved to any database.
        </div>
      </div>
    </main>
  )
}
