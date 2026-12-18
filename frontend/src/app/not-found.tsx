import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Page Not Found' }

export default function NotFound() {
  return (
    <div className="wrap sec min-h-[60vh] flex flex-col items-center justify-center text-center animate-fade-in">
      <div className="mb-6 text-7xl font-heading font-black text-doma-green-dark opacity-10 select-none">404</div>
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-doma-sky-light/40 bg-doma-sky-pale text-3xl mx-auto">
        🗺️
      </div>
      <p className="text-xs font-bold uppercase tracking-widest text-doma-sky mb-3">Page not found</p>
      <h1 className="font-heading text-3xl font-bold text-doma-green-dark mb-3">
        This page doesn&apos;t exist
      </h1>
      <p className="max-w-md text-slate-500 leading-relaxed mb-8">
        The page you are looking for may have been moved, renamed, or removed from the archive.
      </p>
      <div className="flex flex-wrap gap-3 justify-center">
        <Link href="/"       className="btn-gold btn-md">Go to homepage</Link>
        <Link href="/search" className="btn-sky  btn-md">Search the archive</Link>
      </div>
    </div>
  )
}
