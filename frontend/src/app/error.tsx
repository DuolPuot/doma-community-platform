'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="wrap py-20 text-center" role="alert">
      <p className="text-sm font-bold uppercase tracking-widest text-doma-gold">Something went wrong</p>
      <h1 className="mt-3 font-heading text-3xl font-bold text-doma-green-dark">This page could not be loaded</h1>
      <p className="mx-auto mt-3 max-w-xl text-slate-600">
        Please try again. If the problem continues, return to the homepage and come back later.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn-green">Try again</button>
        <Link href="/" className="btn border border-slate-300 bg-white text-slate-700 hover:bg-slate-50">Go to homepage</Link>
      </div>
    </div>
  )
}
