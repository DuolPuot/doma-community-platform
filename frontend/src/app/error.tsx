'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function ErrorBoundary({ error, reset }: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => { console.error(error) }, [error])

  return (
    <div className="wrap py-20 text-center animate-fade-in" role="alert">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 border border-red-100">
        <span className="text-3xl" aria-hidden>⚠️</span>
      </div>
      <p className="text-xs font-bold uppercase tracking-widest text-doma-gold mb-3">Something went wrong</p>
      <h1 className="font-heading text-3xl font-bold text-doma-green-dark">This page could not be loaded</h1>
      <p className="mx-auto mt-3 max-w-md text-slate-500 leading-relaxed">
        Please try again. If the problem continues, go back to the homepage.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn-green btn-md">
          Try again
        </button>
        <Link href="/" className="btn btn-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300">
          Go to homepage
        </Link>
      </div>
    </div>
  )
}
