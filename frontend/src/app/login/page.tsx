'use client'

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import Link from 'next/link'
import { HiEye, HiEyeOff, HiLockClosed, HiLogout, HiShieldCheck } from 'react-icons/hi'

type SessionUser = {
  id: number
  username: string
  email: string
  role: { name?: string; type?: string } | null
}

export default function LoginPage() {
  const [user,              setUser]              = useState<SessionUser | null>(null)
  const [notice,            setNotice]            = useState('')
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [isSubmitting,      setIsSubmitting]      = useState(false)
  const [showPassword,      setShowPassword]      = useState(false)

  useEffect(() => {
    let active = true
    fetch('/api/auth/session')
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json()
          if (active) { setUser(data.user); window.location.assign('/dashboard') }
        } else if (res.status >= 500) {
          if (active) setNotice('The sign-in service is unavailable. Start the CMS and try again.')
        }
      })
      .catch(() => { if (active) setNotice('Could not reach the sign-in service.') })
      .finally(() => { if (active) setIsCheckingSession(false) })
    return () => { active = false }
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice('')
    setIsSubmitting(true)
    const data = new FormData(event.currentTarget)
    try {
      const res    = await fetch('/api/auth/login', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ identifier: data.get('email'), password: data.get('password') }),
      })
      const result = await res.json()
      if (!res.ok) {
        setNotice(res.status === 429
          ? result.error
          : res.status === 401
            ? 'Email or password is incorrect.'
            : result.error || 'Could not sign in. Please try again.')
        return
      }
      setUser(result.user)
      window.location.assign('/dashboard')
    } catch {
      setNotice('Could not reach the sign-in service. Check that the CMS is running.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleLogout() {
    setNotice('')
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' })
      if (!res.ok) { setNotice('Could not sign out. Please try again.'); return }
      setUser(null)
    } catch {
      setNotice('Could not reach the sign-in service.')
    }
  }

  return (
    <div className="wrap sec min-h-[calc(100vh-3.5rem)] flex items-center">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card lg:grid-cols-[0.9fr_1.1fr] animate-fade-in">

        {/* ── Left panel ── */}
        <aside className="relative isolate flex min-h-72 flex-col justify-between overflow-hidden p-8 text-white sm:p-10 lg:p-12"
          style={{ background: 'linear-gradient(155deg, #071f12 0%, #0a3d1e 35%, #15803d 70%, #0369a1 100%)' }}>
          <div aria-hidden className="pointer-events-none absolute inset-0 dots opacity-60" />
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full border-[32px] border-white/5" />

          <div className="relative">
            <Link href="/" className="inline-flex items-center gap-3 rounded-full group focus-visible:outline-white">
              <span className="flex h-11 w-11 items-center justify-center rounded-full font-heading text-lg font-black text-doma-ink shadow-glow transition-transform group-hover:scale-105"
                style={{ background: 'linear-gradient(135deg, #fcd34d, #f59e0b)' }}>D</span>
              <span className="font-heading text-sm font-bold">Doma Community</span>
            </Link>

            <span className="mt-12 inline-flex items-center gap-2 rounded-full border border-doma-gold-light/30 bg-doma-gold-light/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-doma-gold-light">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-doma-gold-light animate-pulse" />
              Member portal
            </span>

            <h1 className="mt-5 max-w-sm font-heading text-3xl font-black leading-tight sm:text-4xl">
              Your Doma community workspace.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70">
              Sign in with your invitation from a Doma Super Admin. Your role controls which tools are available in your workspace.
            </p>
          </div>

          <div className="relative mt-10 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-xl text-doma-gold-light">
              <HiShieldCheck aria-hidden />
            </span>
            <p className="text-xs leading-relaxed text-white/65">
              Sessions use an HttpOnly cookie. Passwords are never stored in browser storage.
            </p>
          </div>
        </aside>

        {/* ── Right panel ── */}
        <section className="p-7 sm:p-10 lg:p-12">
          <div className="mx-auto max-w-md">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-doma-sky">Community &amp; Doma Studio</p>
            <h2 className="mt-2 font-heading text-3xl font-bold text-doma-green-dark">Sign in</h2>

            {isCheckingSession ? (
              <div className="mt-8 space-y-3 animate-fade-in">
                <div className="h-12 rounded-xl skeleton" />
                <div className="h-12 rounded-xl skeleton" />
                <div className="h-11 rounded-xl skeleton" />
              </div>
            ) : user ? (
              <div className="mt-8 rounded-2xl border border-doma-green-light/40 bg-doma-green-pale p-5 animate-fade-in">
                <p className="text-sm font-semibold text-doma-green-dark">Signed in as {user.username}</p>
                <p className="mt-1 text-sm text-slate-600">{user.email}</p>
                <p className="mt-3 inline-flex rounded-full border border-doma-green-light/40 bg-white px-3 py-1 text-xs font-semibold text-doma-green-dark">
                  {user.role?.name || 'Authenticated member'}
                </p>
                <Link href="/dashboard" className="btn-sky btn-md mt-4 w-full rounded-xl block text-center">
                  Go to dashboard →
                </Link>
                <button type="button" onClick={handleLogout}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 transition-all hover:bg-slate-100 hover:text-red-600">
                  <HiLogout aria-hidden className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            ) : (
              <div className="mt-6 animate-fade-in">
                <p className="text-sm leading-relaxed text-slate-500 mb-6">
                  Enter the email and password from your Doma administrator invitation.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div>
                    <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Email address
                    </label>
                    <input id="email" name="email" type="email" autoComplete="username"
                      required placeholder="you@example.com"
                      className="input-field" />
                  </div>

                  <div>
                    <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Password
                    </label>
                    <div className="relative">
                      <input id="password" name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password" required
                        placeholder="Enter your password"
                        className="input-field pr-12" />
                      <button type="button"
                        onClick={() => setShowPassword(v => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-doma-sky">
                        {showPassword
                          ? <HiEyeOff className="h-4.5 w-4.5" aria-hidden />
                          : <HiEye   className="h-4.5 w-4.5" aria-hidden />}
                      </button>
                    </div>
                  </div>

                  <button type="submit" disabled={isSubmitting}
                    className="btn-gold btn-md w-full rounded-xl mt-2">
                    <HiLockClosed aria-hidden className="h-4 w-4" />
                    {isSubmitting ? 'Signing in…' : 'Sign in'}
                  </button>
                </form>

                <Link href="/forgot-password"
                  className="mt-4 block text-center text-sm font-semibold text-doma-sky hover:text-doma-sky-dark transition-colors hover:underline">
                  Forgot your password?
                </Link>
              </div>
            )}

            {notice && (
              <p role="alert" className="mt-5 rounded-xl border border-amber-200/60 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-800 animate-fade-in">
                {notice}
              </p>
            )}

            <p className="mt-7 border-t border-slate-100 pt-5 text-center text-sm text-slate-500">
              Need help?{' '}
              <Link href="/contact" className="font-semibold text-doma-sky hover:underline transition-colors">
                Contact the community team
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
