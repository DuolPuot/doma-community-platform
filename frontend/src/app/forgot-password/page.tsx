'use client'

import { FormEvent, useState } from 'react'
import Link from 'next/link'

export default function ForgotPasswordPage() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [notice, setNotice] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('sending')
    setNotice('')
    const form = new FormData(event.currentTarget)
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.get('email') }),
      })
      const result = await response.json()
      if (!response.ok) {
        setStatus('error')
        setNotice(result.error || 'Reset instructions could not be requested.')
        return
      }
      setStatus('sent')
      setNotice(result.message)
    } catch {
      setStatus('error')
      setNotice('The password-reset service is unavailable.')
    }
  }

  return (
    <div className="wrap sec mx-auto max-w-md">
      <h1 className="section-title">Forgot password</h1>
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <label className="block text-sm font-semibold text-slate-700">
          Email address
          <input name="email" type="email" required maxLength={255} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" />
        </label>
        {notice && <p className={status === 'sent' ? 'text-sm text-green-700' : 'text-sm text-red-700'}>{notice}</p>}
        <button type="submit" className="btn-gold w-full" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending...' : 'Send reset instructions'}
        </button>
      </form>
      <Link href="/login" className="mt-5 inline-block text-sm font-bold text-doma-sky">Back to sign in</Link>
    </div>
  )
}
