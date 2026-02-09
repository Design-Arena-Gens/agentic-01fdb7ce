import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'AGI Personal Assistant',
  description: 'Self-improving AGI assistant with multi-agent system',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
