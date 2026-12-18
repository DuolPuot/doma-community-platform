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
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 4)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])
  useEffect(() => { setOpen(false); setSrchOpen(false) }, [pathname])

  return (
    <header className="sticky top-0 z-50">
      {/* ── Main bar ── */}
      <div
        className="transition-shadow duration-300"
        style={{
          background:  'linear-gradient(135deg, #071f12 0%, #0a3d1e 45%, #15803d 70%, #0369a1 100%)',
          boxShadow: scrolled ? '0 2px 20px rgba(7,31,18,0.35)' : 'none',
        }}
      >
        <div className="wrap-lg">
          <div className="flex items-center h-14 gap-2">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group mr-3">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center font-heading font-black text-doma-ink text-sm flex-shrink-0"
                style={{
                  background:  'linear-gradient(135deg, #fcd34d, #f59e0b)',
                  boxShadow:   '0 0 10px rgba(245,158,11,0.35)',
                  transition:  'transform 0.2s cubic-bezier(0.16,1,0.3,1), box-shadow 0.2s ease',
                }}
              >D</div>
              <span className="hidden sm:block font-heading font-bold text-white text-[14px] leading-tight
                               transition-opacity duration-150 group-hover:opacity-80">
                Doma Community
              </span>
            </Link>

            <div className="hidden lg:block w-px h-5 bg-white/15 mr-1 flex-shrink-0" />

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-0.5 flex-1 min-w-0" aria-label="Main navigation">
              {NAV.map(item => {
                const isActive = pathname === item.href || (item.href !== '/login' && pathname.startsWith(`${item.href}/`))
                const isSignIn = item.href === '/login'
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={clsx(
                      'relative px-3 py-1.5 rounded-md text-[13px] font-medium transition-all duration-150 select-none',
                      isActive
                        ? 'bg-white/20 text-white font-semibold'
                        : isSignIn
                          ? 'text-doma-gold-light hover:text-white hover:bg-white/12 font-semibold border border-white/20 hover:border-white/35'
                          : 'text-white/70 hover:text-white hover:bg-white/12'
                    )}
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
                className="md:hidden p-2 rounded-md text-white/60 hover:bg-white/10 hover:text-white transition-all duration-150 active:scale-95"
                aria-label="Search"
                aria-expanded={srchOpen}
              ><HiSearch className="h-5 w-5" /></button>
              <button
                type="button"
                onClick={() => { setOpen(v => !v); setSrchOpen(false) }}
                className="lg:hidden p-2 rounded-md text-white/60 hover:bg-white/10 hover:text-white transition-all duration-150 active:scale-95"
                aria-label={open ? 'Close menu' : 'Open menu'}
                aria-expanded={open}
              >
                <span className={clsx('block transition-transform duration-200', open ? 'rotate-90' : 'rotate-0')}>
                  {open ? <HiX className="h-5 w-5" /> : <HiMenu className="h-5 w-5" />}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Accent strip ── */}
      <div className="h-[2px]"
        style={{ background: 'linear-gradient(90deg, #15803d 0%, #fcd34d 35%, #0ea5e9 68%, #15803d 100%)' }} />

      {/* ── Mobile search ── */}
      {srchOpen && (
        <div className="md:hidden animate-slide-dn border-b border-white/10" style={{ background: '#071f12' }}>
          <div className="wrap-lg py-3"><SearchBar autoFocus /></div>
        </div>
      )}

      {/* ── Mobile nav ── */}
      {open && (
        <div className="lg:hidden animate-slide-dn border-b border-white/10"
          style={{ background: 'linear-gradient(180deg, #0a3d1e 0%, #0c4a6e 100%)' }}>
          <div className="wrap-lg py-3">
            <div className="grid grid-cols-4 gap-1.5">
              {NAV.map(item => {
                const isActive = pathname === item.href || (item.href !== '/login' && pathname.startsWith(`${item.href}/`))
                return (
                  <Link key={item.href} href={item.href} aria-current={isActive ? 'page' : undefined}
                    className={clsx(
                      'flex items-center justify-center py-2.5 rounded-lg text-[12px] font-medium transition-all duration-150 active:scale-95',
                      isActive ? 'bg-white/20 text-white font-semibold' : 'text-white/65 hover:bg-white/10 hover:text-white'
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
