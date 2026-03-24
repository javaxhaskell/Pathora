import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Pathora — Diagnostic Intelligence',
  description: 'We don\'t diagnose. We illuminate.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-bg text-text-primary min-h-screen antialiased">
        {children}
      </body>
    </html>
  )
}
