'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { HiSearch } from 'react-icons/hi'
import clsx from 'clsx'

export default function SearchBar({ compact, autoFocus }: { compact?: boolean; autoFocus?: boolean }) {
  const [q, setQ] = useState('')
  const [focused, setFocused] = useState(false)
  const router = useRouter()

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const v = q.trim()
    if (v) { router.push(`/search?q=${encodeURIComponent(v)}`); setQ('') }
  }

  return (
    <form onSubmit={submit} role="search" className="w-full">
      <div
        className={clsx(
          'relative flex items-center rounded-lg transition-all duration-200',
          focused
            ? 'ring-2 ring-doma-gold-light/60'
            : 'ring-1 ring-white/15 hover:ring-white/30'
        )}
        style={{ background: 'rgba(255,255,255,0.09)' }}
      >
        <HiSearch className={clsx(
          'absolute left-2.5 pointer-events-none transition-colors duration-150',
          focused ? 'text-doma-gold-light' : 'text-white/40',
          compact ? 'w-3.5 h-3.5' : 'w-4 h-4'
        )} />
        <input
          type="search"
          value={q}
          onChange={e => setQ(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Search Doma…"
          aria-label="Search"
          autoFocus={autoFocus}
          className={clsx(
            'w-full bg-transparent text-white placeholder:text-white/35 caret-doma-gold-light focus:outline-none',
            compact ? 'pl-7 pr-3 py-1.5 text-xs' : 'pl-9 pr-3 py-2 text-sm'
          )}
        />
      </div>
    </form>
  )
}
