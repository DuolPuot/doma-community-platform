'use client'

import { FormEvent, useState } from 'react'
import Link from 'next/link'
import { HiArrowLeft, HiCheckCircle, HiMail } from 'react-icons/hi'

export default function ForgotPasswordPage() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [notice, setNotice] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('sending')
    setNotice('')
    const form = new FormData(event.currentTarget)
    try {
      const res    = await fetch('/api/auth/forgot-password', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.get('email') }),
      })
      const result = await res.json()
      if (!res.ok) { setStatus('error'); setNotice(result.error || 'Reset instructions could not be sent.'); return }
      setStatus('sent')
      setNotice(result.message || 'If that email is registered, reset instructions have been sent.')
    } catch {
      setStatus('error')
      setNotice('The password-reset service is unavailable. Please try again.')
    }
  }

  return (
    <div className="wrap sec min-h-[calc(100vh-3.5rem)] flex items-center">
      <div className="mx-auto w-full max-w-md animate-fade-in">
        <Link href="/login" className="inline-flex items-center gap-1.5 text-sm font-semibold text-doma-sky hover:text-doma-sky-dark transition-colors mb-8">
          <HiArrowLeft aria-hidden className="h-4 w-4" />
          Back to sign in
        </Link>

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl mb-5"
            style={{ background: 'linear-gradient(135deg, #fcd34d, #f59e0b)' }}>
            <HiMail aria-hidden className="h-6 w-6 text-doma-ink" />
          </div>

          <h1 className="font-heading text-2xl font-bold text-doma-green-dark">Reset your password</h1>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed">
            Enter the email address on your Doma account. We will send you a link to set a new password.
          </p>

          {status === 'sent' ? (
            <div className="mt-6 text-center animate-scale-in">
              <HiCheckCircle className="h-10 w-10 text-green-500 mx-auto mb-3" aria-hidden />
              <p className="text-sm font-semibold text-green-800 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                {notice}
              </p>
              <Link href="/login" className="mt-5 btn-gold btn-md w-full block text-center">
                Return to sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="fp-email" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Email address
                </label>
                <input id="fp-email" name="email" type="email" required maxLength={255}
                  autoFocus className="input-field" placeholder="you@example.com" />
              </div>

              {notice && status === 'error' && (
                <p role="alert" className="text-sm font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3 animate-fade-in">
                  {notice}
                </p>
              )}

              <button type="submit" className="btn-gold btn-md w-full" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending…' : 'Send reset instructions'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
