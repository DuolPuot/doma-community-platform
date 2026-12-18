import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Privacy Notice',
  description: 'Privacy Notice for the Doma Community Platform — how we collect, use and protect your information.',
}

const LAST_UPDATED = 'December 2026'

export default function PrivacyPage() {
  return (
    <div className="wrap sec mx-auto max-w-3xl">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-doma-green">Legal</p>
      <h1 className="mt-2 font-heading text-3xl font-bold text-doma-green-dark sm:text-4xl">Privacy Notice</h1>
      <p className="mt-3 text-sm text-slate-500">Last updated: {LAST_UPDATED}</p>

      <div className="mt-8 space-y-8 text-slate-700">

        <section>
          <h2 className="font-heading text-xl font-bold text-slate-900">1. Who we are</h2>
          <p className="mt-3 leading-relaxed">
            The Doma Community Platform is operated by the Doma community — the Chie-Kueth, the people of Doma,
            Ulang County, Upper Nile State, Republic of South Sudan. The platform preserves and shares the
            community's history, culture, leadership, music, news and events.
          </p>
          <p className="mt-3 leading-relaxed">
            For questions about this notice, contact us via the{' '}
            <Link href="/contact" className="font-semibold text-doma-sky hover:underline">contact page</Link>.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-slate-900">2. Information we collect</h2>
          <div className="mt-3 space-y-3 leading-relaxed">
            <p><strong>Public visitors:</strong> We do not require you to provide personal information to browse the platform. Standard server logs may record your IP address, browser type, and pages visited for security and performance monitoring.</p>
            <p><strong>Community members (signed-in users):</strong> When a Super Admin creates your account, we store your name, email address, job title, username, and role. Your session is managed through a secure HttpOnly cookie.</p>
            <p><strong>Contribution submissions:</strong> If you submit content through the Contribute page, we collect your submission text, content type, and optionally your contact details. This information is stored in our CMS for review by community editors.</p>
            <p><strong>Contact form:</strong> Messages sent through the Contact page are stored in the CMS and may be forwarded by email to the community team.</p>
          </div>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-slate-900">3. How we use your information</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
            <li>To authenticate your account and maintain your session</li>
            <li>To allow you to access your workspace and dashboard</li>
            <li>To review and publish community-contributed content</li>
            <li>To respond to contact messages</li>
            <li>To maintain audit logs of administrative actions</li>
            <li>To send password-reset emails when requested</li>
          </ul>
          <p className="mt-3 leading-relaxed">We do not sell, rent or share your personal information with third parties for marketing purposes.</p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-slate-900">4. Session and security</h2>
          <p className="mt-3 leading-relaxed">
            Your sign-in session is stored as an HttpOnly, SameSite=Lax cookie. It is not accessible to JavaScript
            and expires after 15 minutes of inactivity. Passwords are hashed and are never stored in plain text
            or in browser storage.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-slate-900">5. Third-party services</h2>
          <div className="mt-3 space-y-2 leading-relaxed">
            <p><strong>Cloudinary:</strong> Media files (images, audio) uploaded to the platform are stored with Cloudinary. Their privacy policy applies to those files.</p>
            <p><strong>Brevo (Sendinblue):</strong> Password-reset and invitation emails are delivered via Brevo. Email addresses used in these flows are processed by Brevo.</p>
            <p><strong>Telegram / WhatsApp:</strong> The community bot operates on these platforms. Messages sent to the bot are processed according to Telegram's and WhatsApp's respective privacy policies.</p>
            <p><strong>AI providers (Gemini, Groq, OpenRouter):</strong> Messages sent to the community chat bot may be processed by third-party AI providers. Do not share sensitive personal information through the bot.</p>
          </div>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-slate-900">6. Your rights</h2>
          <p className="mt-3 leading-relaxed">
            You may request access to, correction of, or deletion of personal information we hold about you.
            Contact us through the{' '}
            <Link href="/contact" className="font-semibold text-doma-sky hover:underline">contact page</Link>{' '}
            to make a request. We will respond within a reasonable time.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-slate-900">7. Data retention</h2>
          <p className="mt-3 leading-relaxed">
            Account information is retained as long as your account is active. Submission and contact records
            are retained for community archive purposes. Audit logs are retained for 12 months. You may
            request deletion at any time.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-bold text-slate-900">8. Changes to this notice</h2>
          <p className="mt-3 leading-relaxed">
            We may update this notice from time to time. The date at the top of this page shows when it was
            last revised. Continued use of the platform after changes constitutes acceptance of the revised notice.
          </p>
        </section>

      </div>
    </div>
  )
}
