import Link from 'next/link'

export default function LandingPage() {
  return (
    <main className="flex flex-col min-h-screen">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 border-b" style={{ borderColor: 'var(--border)' }}>
        <span className="font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
          CommCoach
        </span>
        <span className="text-xs px-2 py-1 rounded-full font-medium" style={{ background: 'var(--accent-muted)', color: 'var(--accent)' }}>
          Anonymous · No account needed
        </span>
      </nav>

      {/* Hero */}
      <section className="flex flex-col items-center justify-center flex-1 px-6 py-24 text-center max-w-3xl mx-auto w-full gap-8">
        <div className="flex flex-col gap-4">
          <div className="inline-flex items-center justify-center gap-2 text-sm px-3 py-1 rounded-full mx-auto"
            style={{ background: 'var(--accent-muted)', color: 'var(--accent)' }}>
            <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: 'var(--accent)' }} />
            Powered by Claude AI
          </div>
          <h1 className="text-5xl font-bold tracking-tight leading-tight" style={{ color: 'var(--text-primary)' }}>
            Honest feedback on<br />
            <span style={{ color: 'var(--accent)' }}>how you communicate</span>
          </h1>
          <p className="text-lg max-w-xl mx-auto" style={{ color: 'var(--text-secondary)' }}>
            Upload your WhatsApp or Instagram chat. Answer a few questions.
            Get a specific, no-BS coaching report — what went well, what went wrong, and exactly what to do next.
          </p>
        </div>

        <Link
          href="/upload"
          className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-base font-semibold transition-colors"
          style={{ background: 'var(--accent)', color: '#fff' }}
        >
          Upload your chat
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </Link>

        {/* How it works */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-12 w-full">
          {[
            {
              step: '01',
              title: 'Upload your chat',
              desc: 'Screenshot or .txt export from WhatsApp. Processed in-memory, never stored.',
              color: 'var(--accent)',
            },
            {
              step: '02',
              title: 'Answer a few questions',
              desc: 'We ask specific questions based on what we found in your actual chat — not generic forms.',
              color: 'var(--amber)',
            },
            {
              step: '03',
              title: 'Get your report',
              desc: 'What went well, what to improve, and one concrete next step. Honest and specific.',
              color: 'var(--green)',
            },
          ].map((item) => (
            <div key={item.step}
              className="flex flex-col gap-3 p-5 rounded-xl text-left border"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <span className="text-xs font-mono font-bold" style={{ color: item.color }}>
                {item.step}
              </span>
              <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Trust signals */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-4">
          {[
            'No account required',
            'Chat never stored',
            'Anonymous by default',
            'No ads, no tracking',
          ].map((item) => (
            <div key={item} className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              {item}
            </div>
          ))}
        </div>
      </section>

      <footer className="py-6 text-center text-xs" style={{ color: 'var(--text-secondary)', borderTop: '1px solid var(--border)' }}>
        CommCoach MVP — your chat stays on your device until analysis, then it&apos;s gone.
      </footer>
    </main>
  )
}
