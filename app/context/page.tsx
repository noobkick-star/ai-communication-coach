'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import type { MCQQuestion, MCQAnswer, ChatSummary } from '@/lib/types'

export default function ContextPage() {
  const router = useRouter()
  const [questions, setQuestions] = useState<MCQQuestion[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const raw = sessionStorage.getItem('chat_questions')
    if (!raw) {
      router.replace('/upload')
      return
    }
    try {
      setQuestions(JSON.parse(raw))
      setReady(true)
    } catch {
      router.replace('/upload')
    }
  }, [router])

  const allAnswered = questions.length > 0 && questions.every((q) => answers[q.id])

  const handleSubmit = async () => {
    if (!allAnswered) return
    setLoading(true)
    setError(null)

    try {
      const raw_text = sessionStorage.getItem('chat_raw_text') || ''
      const summary: ChatSummary = JSON.parse(sessionStorage.getItem('chat_summary') || '{}')

      const mcqAnswers: MCQAnswer[] = questions.map((q) => ({
        question_id: q.id,
        question: q.question,
        answer: answers[q.id],
      }))

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ raw_text, summary, answers: mcqAnswers }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Analysis failed.')
        setLoading(false)
        return
      }

      sessionStorage.setItem('report_data', JSON.stringify(data))
      router.push('/report')
    } catch {
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="w-7 h-7 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }} />
      </div>
    )
  }

  return (
    <main className="flex flex-col min-h-screen">
      <nav className="flex items-center justify-between px-8 py-5 border-b" style={{ borderColor: 'var(--border)' }}>
        <Link href="/" className="font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
          CommCoach
        </Link>
        <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Upload</span>
          <span style={{ color: 'var(--border)' }}>—</span>
          <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: 'var(--accent)', color: '#fff' }}>2</span>
          Questions
          <span style={{ color: 'var(--border)' }}>—</span>
          <span>Report</span>
        </div>
      </nav>

      <div className="flex flex-col items-center flex-1 px-6 py-12 max-w-2xl mx-auto w-full gap-8">
        <div className="flex flex-col gap-2 text-center">
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            A few quick questions
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            These are based on what we found in your specific chat — not generic questions.
          </p>
        </div>

        {/* Progress */}
        <div className="w-full flex items-center gap-1.5">
          {questions.map((q) => (
            <div key={q.id} className="flex-1 h-1 rounded-full transition-colors"
              style={{ background: answers[q.id] ? 'var(--accent)' : 'var(--border)' }} />
          ))}
        </div>

        {/* Questions */}
        <div className="flex flex-col gap-6 w-full">
          {questions.map((q, i) => (
            <div key={q.id} className="flex flex-col gap-3 p-5 rounded-2xl border" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
              <div className="flex items-start gap-3">
                <span className="text-xs font-mono mt-0.5 shrink-0" style={{ color: 'var(--accent)' }}>Q{i + 1}</span>
                <p className="text-sm font-medium leading-relaxed" style={{ color: 'var(--text-primary)' }}>{q.question}</p>
              </div>
              <div className="flex flex-col gap-2 pl-5">
                {q.options.map((opt) => {
                  const selected = answers[q.id] === opt.label
                  return (
                    <button
                      key={opt.value}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.label }))}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-left transition-all border"
                      style={{
                        background: selected ? 'var(--accent-muted)' : 'var(--surface-raised)',
                        borderColor: selected ? 'var(--accent)' : 'transparent',
                        color: selected ? 'var(--accent)' : 'var(--text-primary)',
                      }}
                    >
                      <span className="w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center"
                        style={{ borderColor: selected ? 'var(--accent)' : 'var(--border)' }}>
                        {selected && <span className="w-2 h-2 rounded-full" style={{ background: 'var(--accent)' }} />}
                      </span>
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        {error && (
          <div className="w-full rounded-xl px-4 py-3 text-sm" style={{ background: 'rgba(248,113,113,0.1)', color: 'var(--red)', border: '1px solid rgba(248,113,113,0.2)' }}>
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center gap-3 py-4">
            <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }} />
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Analysing your conversation with Claude Opus... this takes ~20 seconds
            </span>
          </div>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={!allAnswered}
            className="w-full py-3.5 rounded-xl font-semibold text-sm transition-opacity"
            style={{
              background: 'var(--accent)',
              color: '#fff',
              opacity: allAnswered ? 1 : 0.4,
              cursor: allAnswered ? 'pointer' : 'not-allowed',
            }}
          >
            Get my coaching report
          </button>
        )}
      </div>
    </main>
  )
}
