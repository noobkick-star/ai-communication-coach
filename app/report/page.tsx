'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import type { AnalyzeResponse, ReportSection } from '@/lib/types'

const SECTION_COLORS: Record<string, { accent: string; bg: string; icon: string }> = {
  went_well: { accent: 'var(--green)', bg: 'rgba(74,222,128,0.08)', icon: '✓' },
  doing_wrong: { accent: 'var(--red)', bg: 'rgba(248,113,113,0.08)', icon: '!' },
  final_suggestion: { accent: 'var(--amber)', bg: 'rgba(251,191,36,0.08)', icon: '→' },
}

function getColors(key: string) {
  return SECTION_COLORS[key] ?? { accent: 'var(--accent)', bg: 'var(--accent-muted)', icon: '·' }
}

function SectionCard({ section, value }: { section: ReportSection; value: string | string[] }) {
  const colors = getColors(section.key)
  const isList = Array.isArray(value)

  return (
    <div className="flex flex-col gap-4 p-6 rounded-2xl border" style={{ background: colors.bg, borderColor: colors.accent + '30' }}>
      <div className="flex items-center gap-3">
        <span className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold shrink-0"
          style={{ background: colors.accent + '20', color: colors.accent }}>
          {colors.icon}
        </span>
        <h2 className="font-semibold text-base" style={{ color: 'var(--text-primary)' }}>
          {section.label}
        </h2>
      </div>

      {isList ? (
        <ul className="flex flex-col gap-2.5 pl-1">
          {(value as string[]).map((point, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: colors.accent }} />
              {point}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
          {value as string}
        </p>
      )}
    </div>
  )
}

export default function ReportPage() {
  const router = useRouter()
  const [report, setReport] = useState<AnalyzeResponse | null>(null)

  useEffect(() => {
    const raw = sessionStorage.getItem('report_data')
    if (!raw) {
      router.replace('/upload')
      return
    }
    try {
      setReport(JSON.parse(raw))
    } catch {
      router.replace('/upload')
    }
  }, [router])

  const handleStartOver = () => {
    sessionStorage.clear()
    router.push('/')
  }

  if (!report) {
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
          <span>Upload</span>
          <span style={{ color: 'var(--border)' }}>—</span>
          <span>Questions</span>
          <span style={{ color: 'var(--border)' }}>—</span>
          <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: 'var(--accent)', color: '#fff' }}>3</span>
          Report
        </div>
      </nav>

      <div className="flex flex-col items-center flex-1 px-6 py-12 max-w-2xl mx-auto w-full gap-8">
        {/* Header */}
        <div className="flex flex-col gap-2 text-center w-full">
          <div className="inline-flex items-center justify-center gap-2 text-xs px-3 py-1 rounded-full mx-auto"
            style={{ background: 'var(--accent-muted)', color: 'var(--accent)' }}>
            Analysis complete
          </div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {report.report_title}
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Based on your conversation and context. Specific to your chat — not generic advice.
          </p>
        </div>

        {/* Report sections — driven by config order */}
        <div className="flex flex-col gap-5 w-full">
          {report.sections.map((section) => {
            const value = report.result[section.key]
            if (!value) return null
            return <SectionCard key={section.key} section={section} value={value} />
          })}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 w-full pt-4">
          <button
            onClick={handleStartOver}
            className="w-full py-3.5 rounded-xl font-semibold text-sm border transition-colors"
            style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', background: 'transparent' }}
          >
            Analyse another chat
          </button>
        </div>

        <p className="text-xs text-center" style={{ color: 'var(--text-secondary)' }}>
          Your chat data was not stored. This report only exists in your browser session.
        </p>
      </div>
    </main>
  )
}
