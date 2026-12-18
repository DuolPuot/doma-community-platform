'use client'

import { FormEvent, Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

function ResetPasswordContent() {
  const searchParams = useSearchParams()
  const code = searchParams.get('code') || ''
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [notice, setNotice] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('sending')
    setNotice('')
    const form = new FormData(event.currentTarget)
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          password: form.get('password'),
          passwordConfirmation: form.get('passwordConfirmation'),
        }),
      })
      const result = await response.json()
      if (!response.ok) {
        setStatus('error')
        setNotice(result.error || 'Password could not be reset.')
        return
      }
      setStatus('sent')
      setNotice('Password updated. You can now sign in.')
    } catch {
      setStatus('error')
      setNotice('The password-reset service is unavailable.')
    }
  }

  return (
    <div className="wrap sec mx-auto max-w-md">
      <h1 className="section-title">Reset password</h1>
      {!code ? (
        <p className="mt-5 text-sm text-red-700">This reset link is missing its reset code.</p>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <label className="block text-sm font-semibold text-slate-700">
            New password
            <input name="password" type="password" minLength={12} required className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Confirm password
            <input name="passwordConfirmation" type="password" minLength={12} required className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" />
          </label>
          {notice && <p className={status === 'sent' ? 'text-sm text-green-700' : 'text-sm text-red-700'}>{notice}</p>}
          <button type="submit" className="btn-gold w-full" disabled={status === 'sending'}>
            {status === 'sending' ? 'Resetting...' : 'Reset password'}
          </button>
        </form>
      )}
      <Link href="/login" className="mt-5 inline-block text-sm font-bold text-doma-sky">Back to sign in</Link>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="wrap sec text-sm text-slate-600">Loading password reset…</div>}>
      <ResetPasswordContent />
    </Suspense>
  )
}
