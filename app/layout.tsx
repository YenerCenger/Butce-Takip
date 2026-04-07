import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'

const geist = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Bütçe Takip',
  description: 'Günlük harcama ve gelir takip uygulaması',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="tr" className={`${geist.variable} antialiased`}>
      <body className="min-h-screen bg-gray-950 text-white">{children}</body>
    </html>
  )
}
