'use client'

import { FormEvent, useState } from 'react'
import { HiMail, HiCheckCircle } from 'react-icons/hi'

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
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name'), email: data.get('email'),
          message: data.get('message'), website: data.get('website'),
        }),
      })
      const result = await res.json()
      if (!res.ok) { setStatus('error'); setNotice(result.error || 'Your message could not be sent.'); return }
      form.reset()
      setStatus('sent')
      setNotice('Your message has been received. We will be in touch.')
    } catch {
      setStatus('error')
      setNotice('The contact service is unavailable. Please try again later.')
    }
  }

  return (
    <div className="wrap sec mx-auto max-w-3xl">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-doma-green mb-2">Get in touch</p>
      <h1 className="font-heading text-3xl font-bold text-doma-green-dark sm:text-4xl">Contact Us</h1>
      <p className="mt-3 text-slate-500 leading-relaxed max-w-xl">
        Use this form for archive corrections, partnership enquiries and general questions about the platform.
      </p>

      {status === 'sent' ? (
        <div className="mt-8 rounded-2xl border border-green-200 bg-green-50 p-8 text-center animate-scale-in">
          <HiCheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" aria-hidden />
          <h2 className="font-heading text-xl font-bold text-green-900">Message sent!</h2>
          <p className="mt-2 text-sm text-green-700">{notice}</p>
          <button onClick={() => setStatus('idle')}
            className="mt-5 btn-green btn-md">
            Send another message
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-8 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-card animate-fade-up">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="mb-1.5 block text-sm font-semibold text-slate-700">Your name</label>
              <input id="contact-name" name="name" required maxLength={100}
                className="input-field" placeholder="Duwol Ford" />
            </div>
            <div>
              <label htmlFor="contact-email" className="mb-1.5 block text-sm font-semibold text-slate-700">Email address</label>
              <input id="contact-email" name="email" type="email" required maxLength={255}
                className="input-field" placeholder="you@example.com" />
            </div>
          </div>

          <div>
            <label htmlFor="contact-message" className="mb-1.5 block text-sm font-semibold text-slate-700">Message</label>
            <textarea id="contact-message" name="message" required maxLength={5000} rows={7}
              className="input-field resize-none" placeholder="Your message here…" />
          </div>

          {/* Honeypot */}
          <div className="hidden" aria-hidden="true">
            <input name="website" tabIndex={-1} autoComplete="off" />
          </div>

          {notice && status === 'error' && (
            <p role="alert" className="text-sm font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3 animate-fade-in">
              {notice}
            </p>
          )}

          <div className="flex items-center justify-between pt-1">
            <p className="text-xs text-slate-400">We usually respond within 2 business days.</p>
            <button type="submit" className="btn-green btn-md" disabled={status === 'sending'}>
              <HiMail aria-hidden className="h-4 w-4" />
              {status === 'sending' ? 'Sending…' : 'Send message'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
