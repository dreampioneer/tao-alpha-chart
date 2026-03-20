import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'TAO Alpha Chart — Subnet Trade Analyzer',
  description: 'Bittensor subnet alpha price chart with trade event analysis',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
