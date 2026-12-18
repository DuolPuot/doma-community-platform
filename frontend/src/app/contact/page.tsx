'use client'

import { FormEvent, useState } from 'react'

export default function ContactPage() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [notice, setNotice] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('sending')
    setNotice('')

    const form = event.currentTarget
    const data = new FormData(form)
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name'),
          email: data.get('email'),
          message: data.get('message'),
          website: data.get('website'),
        }),
      })
      const result = await response.json()
      if (!response.ok) {
        setStatus('error')
        setNotice(result.error || 'Your message could not be sent.')
        return
      }
      form.reset()
      setStatus('sent')
      setNotice('Your message has been received.')
    } catch {
      setStatus('error')
      setNotice('The contact service is unavailable.')
    }
  }

  return (
    <div className="wrap sec mx-auto max-w-3xl">
      <h1 className="section-title">Contact Us</h1>
      <p className="mt-4 text-slate-600">
        Use this form for archive corrections, partnership enquiries and general questions.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">
            Name
            <input name="name" required maxLength={100} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" />
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Email
            <input name="email" type="email" required maxLength={255} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" />
          </label>
        </div>
        <label className="block text-sm font-semibold text-slate-700">
          Message
          <textarea name="message" required maxLength={5000} rows={7} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" />
        </label>
        <div className="hidden" aria-hidden="true">
          <label>
            Website
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        {notice && (
          <p role="status" className={status === 'sent' ? 'text-sm font-semibold text-green-700' : 'text-sm font-semibold text-red-700'}>
            {notice}
          </p>
        )}
        <button type="submit" className="btn-green" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending...' : 'Send message'}
        </button>
      </form>
    </div>
  )
}
