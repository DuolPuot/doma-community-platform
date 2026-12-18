import Link from 'next/link'

export default function SignupPage() {
  return (
    <main className="wrap sec min-h-[calc(100vh-3.5rem)]">
      <section className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-7 shadow-card sm:p-10">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-doma-green-dark">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-doma-gold-pale font-heading text-lg font-black">D</span>
          Doma Community
        </Link>
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.16em] text-doma-sky">Community account</p>
        <h1 className="mt-2 font-heading text-3xl font-black text-doma-green-dark">Accounts are invitation-only</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          A Doma Super Admin creates your account, assigns your workspace role, and sends you a password-setup invitation. CMS access is granted separately when your role requires it.
        </p>
        <p className="mt-5 text-sm leading-relaxed text-slate-600">
          To request access, contact your Doma administrator. Already have an invitation? Set your password from the email, then sign in to your workspace.
        </p>
        <Link href="/login" className="btn-gold btn-md mt-7 w-full rounded-xl">
          Go to sign in
        </Link>
        <p className="mt-6 text-center text-sm text-slate-600">
          Need help? <Link href="/contact" className="font-bold text-doma-sky hover:underline">Contact the community team</Link>
        </p>
      </section>
    </main>
  )
}
