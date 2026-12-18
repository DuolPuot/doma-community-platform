'use client'

import { FormEvent, useState } from 'react'
import { HiCheckCircle, HiUpload } from 'react-icons/hi'

const TYPES = [
  'History or oral tradition',
  'Leadership record',
  'Photo or gallery',
  'Music or audio',
  'Video',
  'News',
  'Event',
  'Correction',
]

export default function ContributePage() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [notice, setNotice] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('sending')
    setNotice('')
    const form = event.currentTarget
    const data = new FormData(form)
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentType: data.get('contentType'),
          title:       data.get('title'),
          details:     data.get('details'),
          contact:     data.get('contact'),
          consent:     data.get('consent') === 'on',
          website:     data.get('website'),
        }),
      })
      const result = await res.json()
      if (!res.ok) { setStatus('error'); setNotice(result.error || 'Your contribution could not be submitted.'); return }
      form.reset()
      setStatus('sent')
      setNotice('Your contribution has been received and will be reviewed by the community team.')
    } catch {
      setStatus('error')
      setNotice('The submission service is unavailable. Please try again.')
    }
  }

  return (
    <div className="wrap sec mx-auto max-w-4xl">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-doma-green mb-2">Community archive</p>
      <h1 className="font-heading text-3xl font-bold text-doma-green-dark sm:text-4xl">Contribute to the story</h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-slate-500">
        Share accurate, respectful and permission-cleared community knowledge with the archive.
        Every submission is reviewed before it is published.
      </p>

      {status === 'sent' ? (
        <div className="mt-10 rounded-2xl border border-green-200 bg-green-50 p-10 text-center animate-scale-in">
          <HiCheckCircle className="h-14 w-14 text-green-500 mx-auto mb-4" aria-hidden />
          <h2 className="font-heading text-2xl font-bold text-green-900">Submission received!</h2>
          <p className="mt-2 text-green-700 max-w-md mx-auto">{notice}</p>
          <button onClick={() => setStatus('idle')} className="mt-6 btn-green btn-md">
            Submit another contribution
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-8 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-card animate-fade-up">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contrib-type" className="mb-1.5 block text-sm font-semibold text-slate-700">
                Contribution type <span className="text-red-500">*</span>
              </label>
              <select id="contrib-type" name="contentType" required
                className="input-field">
                <option value="">Choose a type…</option>
                {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="contrib-title" className="mb-1.5 block text-sm font-semibold text-slate-700">
                Short title <span className="text-red-500">*</span>
              </label>
              <input id="contrib-title" name="title" required maxLength={160}
                className="input-field" placeholder="A brief title for your contribution" />
            </div>
          </div>

          <div>
            <label htmlFor="contrib-details" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Details and source information <span className="text-red-500">*</span>
            </label>
            <textarea id="contrib-details" name="details" required maxLength={5000} rows={8}
              className="input-field resize-none"
              placeholder="Describe the content in full. Include sources, dates, names and any relevant context…" />
            <p className="mt-1 text-xs text-slate-400">Maximum 5,000 characters.</p>
          </div>

          <div>
            <label htmlFor="contrib-contact" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Your contact (optional)
            </label>
            <input id="contrib-contact" name="contact" maxLength={255}
              className="input-field" placeholder="Email or phone — so we can follow up if needed" />
          </div>

          {/* Honeypot */}
          <div className="hidden" aria-hidden="true">
            <input name="website" tabIndex={-1} autoComplete="off" />
          </div>

          <label className="flex items-start gap-3 cursor-pointer group">
            <input name="consent" type="checkbox" required
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-doma-green focus:ring-doma-green transition-colors" />
            <span className="text-sm text-slate-600 group-hover:text-slate-800 transition-colors">
              I confirm that I have permission to share this material and that I have not included private
              information without consent.
            </span>
          </label>

          {notice && status === 'error' && (
            <p role="alert" className="text-sm font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3 animate-fade-in">
              {notice}
            </p>
          )}

          <div className="flex items-center justify-between pt-1 border-t border-slate-100">
            <p className="text-xs text-slate-400">All submissions are reviewed before publication.</p>
            <button type="submit" className="btn-green btn-md" disabled={status === 'sending'}>
              <HiUpload aria-hidden className="h-4 w-4" />
              {status === 'sending' ? 'Submitting…' : 'Submit contribution'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
