import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AI Communication Coach',
  description: 'Get honest, AI-powered feedback on your conversations.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col" style={{ background: 'var(--background)', color: 'var(--text-primary)' }}>
        {children}
      </body>
    </html>
  )
}
