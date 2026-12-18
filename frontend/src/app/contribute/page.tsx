'use client'

import { FormEvent, useState } from 'react'

const contributionTypes = [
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
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentType: data.get('contentType'),
          title: data.get('title'),
          details: data.get('details'),
          contact: data.get('contact'),
          consent: data.get('consent') === 'on',
          website: data.get('website'),
        }),
      })
      const result = await response.json()
      if (!response.ok) {
        setStatus('error')
        setNotice(result.error || 'Your contribution could not be submitted.')
        return
      }
      form.reset()
      setStatus('sent')
      setNotice('Your contribution has been received and will be reviewed.')
    } catch {
      setStatus('error')
      setNotice('The submission service is unavailable.')
    }
  }

  return (
    <div className="wrap sec mx-auto max-w-4xl">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-doma-green">Community archive</p>
      <h1 className="mt-2 font-heading text-3xl font-bold text-doma-green-dark sm:text-4xl">Contribute to the story</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-slate-600">
        Share accurate, respectful and permission-cleared community knowledge.
      </p>

      <form onSubmit={submit} className="mt-8 space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">
            Contribution type
            <select name="contentType" required className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3">
              <option value="">Choose a type</option>
              {contributionTypes.map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Short title
            <input name="title" required maxLength={160} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" />
          </label>
        </div>
        <label className="block text-sm font-semibold text-slate-700">
          Details and source information
          <textarea name="details" required maxLength={5000} rows={8} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" />
        </label>
        <label className="block text-sm font-semibold text-slate-700">
          Contact (optional)
          <input name="contact" maxLength={255} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" />
        </label>
        <div className="hidden" aria-hidden="true">
          <input name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <label className="flex items-start gap-3 text-sm text-slate-600">
          <input name="consent" type="checkbox" required className="mt-1" />
          I confirm that I have permission to share this material and that I have not included private information without consent.
        </label>
        {notice && (
          <p role="status" className={status === 'sent' ? 'text-sm font-semibold text-green-700' : 'text-sm font-semibold text-red-700'}>
            {notice}
          </p>
        )}
        <button type="submit" className="btn-green" disabled={status === 'sending'}>
          {status === 'sending' ? 'Submitting...' : 'Submit contribution'}
        </button>
      </form>
    </div>
  )
}
