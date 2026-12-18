'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { HiMenu, HiX, HiSearch } from 'react-icons/hi'
import SearchBar from './SearchBar'
import clsx from 'clsx'

const NAV = [
  { href: '/history', label: 'History' },
  { href: '/music',   label: 'Music'   },
  { href: '/videos',  label: 'Videos'  },
  { href: '/gallery', label: 'Gallery' },
  { href: '/leaders', label: 'Leaders' },
  { href: '/news',    label: 'News'    },
  { href: '/events',  label: 'Events'  },
  { href: '/about',   label: 'About'   },
  { href: '/login',   label: 'Sign In' },
]

export default function NavBar() {
  const [open,     setOpen]     = useState(false)
  const [srchOpen, setSrchOpen] = useState(false)
  const [raised,   setRaised]   = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const fn = () => setRaised(window.scrollY > 4)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])
  useEffect(() => { setOpen(false); setSrchOpen(false) }, [pathname])

  return (
    <header className="sticky top-0 z-50">

      {/* ── Main bar ─────────────────────────────── */}
      <div
        className={clsx('transition-shadow duration-300', raised && 'shadow-nav')}
        style={{ background: 'linear-gradient(135deg, #0a3d1e 0%, #15803d 55%, #0369a1 100%)' }}
      >
        <div className="wrap-lg">
          <div className="flex items-center h-14 gap-3">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group mr-3">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center font-heading font-black text-doma-ink text-sm flex-shrink-0 transition-transform duration-200 group-hover:scale-110"
                style={{ background: 'linear-gradient(135deg, #fcd34d, #f59e0b)', boxShadow: '0 0 12px rgba(245,158,11,0.4)' }}
              >D</div>
              <span className="hidden sm:block font-heading font-bold text-white text-[14px] leading-tight">
                Doma Community
              </span>
            </Link>

            {/* Separator */}
            <div className="hidden lg:block w-px h-5 bg-white/20 mr-1 flex-shrink-0" />

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-0.5 flex-1 min-w-0" aria-label="Main">
              {NAV.map(item => {
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={clsx('npill', isActive && 'npill-on')}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </nav>

            {/* Right: search + hamburger */}
            <div className="ml-auto flex items-center gap-1.5">
              <div className="hidden md:block w-44 lg:w-52">
                <SearchBar compact />
              </div>
              <button
                type="button"
                onClick={() => { setSrchOpen(v => !v); setOpen(false) }}
                className="md:hidden p-2 rounded-md text-white/60 hover:bg-white/10 hover:text-white transition-colors"
                aria-label="Search"
                aria-expanded={srchOpen}
                aria-controls="mobile-search"
              ><HiSearch className="h-5 w-5" /></button>
              <button
                type="button"
                onClick={() => { setOpen(v => !v); setSrchOpen(false) }}
                className="lg:hidden p-2 rounded-md text-white/60 hover:bg-white/10 hover:text-white transition-colors"
                aria-label={open ? 'Close menu' : 'Open menu'}
                aria-expanded={open}
                aria-controls="mobile-navigation"
              >{open ? <HiX className="h-5 w-5" /> : <HiMenu className="h-5 w-5" />}</button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Accent strip ────────────────────────── */}
      <div
        className="h-0.5"
        style={{ background: 'linear-gradient(90deg, #15803d 0%, #fcd34d 40%, #0ea5e9 70%, #15803d 100%)' }}
      />

      {/* ── Mobile search ───────────────────────── */}
      {srchOpen && (
        <div id="mobile-search" className="md:hidden animate-slide-dn" style={{ background: '#0a3d1e' }}>
          <div className="wrap-lg py-3"><SearchBar autoFocus /></div>
        </div>
      )}

      {/* ── Mobile nav ──────────────────────────── */}
      {open && (
        <div
          id="mobile-navigation"
          className="lg:hidden animate-slide-dn border-b border-white/10"
          style={{ background: 'linear-gradient(180deg, #0a3d1e 0%, #0c4a6e 100%)' }}
        >
          <div className="wrap-lg py-3">
            <div className="grid grid-cols-4 gap-1.5">
              {NAV.map(item => {
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={clsx(
                      'flex items-center justify-center py-2.5 rounded-lg text-[12px] font-medium transition-all duration-150',
                      isActive
                        ? 'bg-white/20 text-white font-semibold'
                        : 'text-white/65 hover:bg-white/10 hover:text-white'
                    )}
                  >{item.label}</Link>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
