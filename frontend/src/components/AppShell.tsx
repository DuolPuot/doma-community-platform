'use client'

import { usePathname } from 'next/navigation'
import NavBar from '@/components/NavBar'
import Footer from '@/components/Footer'
import BotChatWidget from '@/components/BotChatWidget'

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isDashboard = pathname === '/dashboard' || pathname?.startsWith('/dashboard/')
  const isAdmin = pathname?.startsWith('/admin/')

  if (isDashboard || isAdmin) {
    return (
      <>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <main id="main-content" tabIndex={-1} className="min-h-screen">{children}</main>
      </>
    )
  }

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <NavBar />
      <main id="main-content" tabIndex={-1} className="flex-1">{children}</main>
      <Footer />
      <BotChatWidget />
    </>
  )
}
