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
  const [user, setUser] = useState<SessionUser | null>(null)
  const [notice, setNotice] = useState('')
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDemoSubmitting, setIsDemoSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    let active = true

    fetch('/api/auth/session')
      .then(async (response) => {
        if (response.ok) {
          const result = await response.json()
          if (active) {
            setUser(result.user)
            window.location.assign('/dashboard')
          }
        } else if (response.status >= 500) {
          if (active) setNotice('The sign-in service is unavailable. Start Strapi and try again.')
        }
      })
      .catch(() => {
        if (active) setNotice('Could not reach the sign-in service. Check that the frontend is running.')
      })
      .finally(() => {
        if (active) setIsCheckingSession(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice('')
    setIsSubmitting(true)

    const form = event.currentTarget
    const formData = new FormData(form)
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: formData.get('email'),
          password: formData.get('password'),
        }),
      })
      const result = await response.json()

      if (!response.ok) {
        setNotice(response.status === 401
          ? 'Email or password is incorrect. Use your Doma website password; your separate Strapi Admin password will not work here.'
          : result.error || 'Could not sign in. Please try again.')
        return
      }

      setUser(result.user)
      form.reset()

      window.location.assign('/dashboard')
    } catch {
      setNotice('Could not reach the sign-in service. Check that Strapi is running and try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleLogout() {
    setNotice('')
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' })
      if (!response.ok) {
        setNotice('Could not sign out. Please try again.')
        return
      }
      setUser(null)
    } catch {
      setNotice('Could not reach the sign-in service. Please try again.')
    }
  }

  async function handleDemoSignIn() {
    setNotice('')
    setIsDemoSubmitting(true)
    try {
      const response = await fetch('/api/auth/demo-login', { method: 'POST' })
      const result = await response.json()
      if (!response.ok) {
        setNotice(result.error || 'The demo Super Admin could not sign in.')
        return
      }

      window.location.assign('/dashboard')
    } catch {
      setNotice('Could not reach the sign-in service. Check that Strapi is running and try again.')
    } finally {
      setIsDemoSubmitting(false)
    }
  }

  return (
    <div className="wrap sec min-h-[calc(100vh-3.5rem)] flex items-center">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative isolate flex min-h-72 flex-col justify-between overflow-hidden bg-gradient-to-br from-doma-green-dark via-doma-green to-doma-sky-dark p-8 text-white sm:p-10 lg:p-12">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 dots opacity-60" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full border-[32px] border-white/5" />

          <div className="relative">
            <Link href="/" className="inline-flex items-center gap-3 rounded-full focus-visible:outline-white">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-doma-gold-light to-doma-gold-mid font-heading text-lg font-black text-doma-ink shadow-glow">
                D
              </span>
              <span className="font-heading text-sm font-bold">Doma Community</span>
            </Link>

            <p className="mt-12 inline-flex items-center gap-2 rounded-full border border-doma-gold-light/30 bg-doma-gold-light/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-doma-gold-light">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-doma-gold-light" />
              Access portal
            </p>
            <h1 className="mt-5 max-w-sm font-heading text-3xl font-black leading-tight sm:text-4xl">
              One sign-in for your Doma workspace.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75">
              Your assigned role controls the tools available in your workspace. CMS access appears there only when a Doma Super Admin grants it.
            </p>
          </div>

          <div className="relative mt-10 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.08] p-4 backdrop-blur">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-xl text-doma-gold-light">
              <HiShieldCheck aria-hidden="true" />
            </span>
            <p className="text-xs leading-relaxed text-white/75">
              Your session uses an HttpOnly cookie. Passwords are never stored in browser storage.
            </p>
          </div>
        </aside>

        <section className="p-7 sm:p-10 lg:p-12">
          <div className="mx-auto max-w-md">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-doma-sky">Community &amp; Doma Studio</p>
            <h2 className="mt-2 font-heading text-3xl font-bold text-doma-green-dark">Sign in with your Doma account</h2>
            {isCheckingSession ? (
              <p className="mt-8 rounded-xl bg-slate-50 px-4 py-5 text-sm text-slate-600">Checking your session…</p>
            ) : user ? (
              <div className="mt-8 rounded-2xl border border-doma-green-light/40 bg-doma-green-pale p-5">
                <p className="text-sm font-semibold text-doma-green-dark">Signed in as {user.username}</p>
                <p className="mt-1 text-sm text-slate-600">{user.email}</p>
                <p className="mt-3 inline-flex rounded-full border border-doma-green-light/40 bg-white px-3 py-1 text-xs font-semibold text-doma-green-dark">
                  {user.role?.name || 'Authenticated member'}
                </p>
                <button type="button" onClick={handleLogout} className="btn-sky btn-md mt-5 w-full rounded-xl">
                  <HiLogout aria-hidden="true" className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            ) : (
              <>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Sign in with the account invitation from your Doma administrator. Your Doma website password is separate from your Strapi Admin password.
                </p>

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                  <div>
                    <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">
                      Email address
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="username"
                      required
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-doma-sky-mid focus:bg-white focus:ring-4 focus:ring-doma-sky-mid/10"
                    />
                  </div>

                  <div>
                    <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-700">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        placeholder="Enter your password"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-doma-sky-mid focus:bg-white focus:ring-4 focus:ring-doma-sky-mid/10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((visible) => !visible)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showPassword}
                        className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-doma-sky"
                      >
                        {showPassword
                          ? <HiEyeOff className="h-5 w-5" aria-hidden="true" />
                          : <HiEye className="h-5 w-5" aria-hidden="true" />}
                      </button>
                    </div>
                  </div>

                  <button type="submit" disabled={isSubmitting} className="btn-gold btn-md w-full rounded-xl">
                    <HiLockClosed aria-hidden="true" className="h-4 w-4" />
                    {isSubmitting ? 'Signing in…' : 'Sign in'}
                  </button>
                </form>
                <Link href="/forgot-password" className="mt-4 block text-center text-sm font-bold text-doma-sky hover:underline">
                  Forgot password?
                </Link>
                {process.env.NODE_ENV === 'development' && (
                  <button
                    type="button"
                    onClick={handleDemoSignIn}
                    disabled={isDemoSubmitting || isSubmitting}
                    className="mt-5 w-full rounded-xl border border-doma-green-light/50 bg-doma-green-pale px-4 py-3 text-sm font-bold text-doma-green-dark transition hover:bg-doma-green-light/30 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isDemoSubmitting ? 'Signing in as demo Super Admin…' : 'Sign in as demo Super Admin'}
                  </button>
                )}
                <p className="mt-5 text-center text-sm text-slate-600">
                  Need a Doma account? Ask a Doma Super Admin to create one and send you an invitation.
                </p>
              </>
            )}

            {notice && (
              <p role="status" className="mt-5 rounded-xl border border-doma-sky-light/40 bg-doma-sky-pale px-4 py-3 text-sm leading-relaxed text-doma-sky-dark">
                {notice}
              </p>
            )}

            <p className="mt-7 border-t border-slate-100 pt-6 text-center text-sm text-slate-600">
              Need help?{' '}
              <Link href="/contact" className="font-semibold text-doma-sky hover:text-doma-green-dark">
                Contact the community team
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
