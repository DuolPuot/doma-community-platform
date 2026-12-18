import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'About Doma',
  description: 'About the Doma Community Platform — purpose, governance and editorial principles.',
}

const purposes = [
  {
    icon: '📚',
    title: 'Preserve our history',
    description: "Keep Doma's history, oral traditions and cultural knowledge in a lasting digital archive.",
    color: 'bg-doma-green-pale text-doma-green',
  },
  {
    icon: '🧭',
    title: 'Document leadership',
    description: 'Record past and present leaders across categories and generations.',
    color: 'bg-doma-sky-pale text-doma-sky',
  },
  {
    icon: '🎶',
    title: 'Celebrate our culture',
    description: 'Share music, videos, photographs and stories from community life.',
    color: 'bg-doma-gold-pale text-doma-gold-dark',
  },
  {
    icon: '🌍',
    title: 'Connect our people',
    description: 'Bring news, announcements and events to the Doma community worldwide.',
    color: 'bg-violet-50 text-violet-700',
  },
]

const principles = [
  {
    number: '01',
    title: 'Verify the record',
    description: 'Historical records are sourced, verified and clearly marked with their verification status.',
    color: 'border-doma-green-light bg-doma-green-pale',
    numberColor: 'text-doma-green',
  },
  {
    number: '02',
    title: 'Be clear about uncertainty',
    description: 'Unverified or disputed content is never presented as established fact.',
    color: 'border-doma-sky-light bg-doma-sky-pale',
    numberColor: 'text-doma-sky',
  },
  {
    number: '03',
    title: 'Respect what is shared',
    description: 'Sensitive cultural, ceremonial and family knowledge is protected and not published without permission.',
    color: 'border-doma-gold-light bg-doma-gold-pale',
    numberColor: 'text-doma-gold-dark',
  },
  {
    number: '04',
    title: 'Make corrections visible',
    description: 'Corrections are recorded and displayed; the community can request changes through the correction process.',
    color: 'border-violet-200 bg-violet-50',
    numberColor: 'text-violet-700',
  },
]

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="mb-8 max-w-2xl">
      <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-doma-green">{eyebrow}</p>
      <h2 className="font-heading text-2xl font-bold tracking-tight text-doma-green-dark sm:text-3xl">{title}</h2>
      <p className="mt-3 leading-relaxed text-slate-600">{description}</p>
    </div>
  )
}

export default function AboutPage() {
  return (
    <div className="overflow-hidden">
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-doma-ink via-doma-green-dark to-doma-sky-dark text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full bg-doma-sky opacity-25 blur-3xl" />
          <div className="absolute -bottom-40 left-1/4 h-96 w-96 rounded-full bg-doma-gold opacity-15 blur-3xl" />
          <div className="absolute inset-0 grid-lines opacity-60" />
        </div>

        <div className="wrap relative grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:py-24">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-doma-gold-light/30 bg-doma-gold-light/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-doma-gold-light">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-doma-gold-light" />
              Our community · Our story
            </p>
            <h1 className="max-w-3xl font-heading text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              A home for the <span className="text-gold-grad">Doma story.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/80">
              An official, community-managed digital archive for the people of Doma, Ulang County, Upper Nile State, Republic of South Sudan.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 text-sm text-white/75">
              <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2">Community-led</span>
              <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2">Rooted in heritage</span>
              <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2">Built for generations</span>
            </div>
          </div>

          <aside className="relative mx-auto w-full max-w-md rounded-3xl border border-white/15 bg-white/[0.08] p-7 shadow-2xl backdrop-blur-md sm:p-9">
            <div aria-hidden="true" className="absolute right-6 top-6 text-4xl opacity-80">✳</div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-doma-gold-light">The heart of our identity</p>
            <h2 className="mt-5 font-heading text-3xl font-bold text-white sm:text-4xl">Chie-Kueth</h2>
            <p className="mt-2 text-lg text-white/75">The family of Kueth</p>
            <div className="my-7 h-px bg-gradient-to-r from-doma-gold-light/70 via-white/20 to-transparent" />
            <p className="leading-relaxed text-white/80">
              Named after our forefather, Chie-Kueth carries a legacy that continues through generations. This platform shares that same spirit: it belongs to the community, is governed by the community, and preserves our history for the future.
            </p>
            <div className="mt-7 flex items-center gap-3">
              <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-doma-gold-light/15 text-xl text-doma-gold-light">✦</span>
              <span className="text-sm font-semibold text-white/90">Our heritage, held in common</span>
            </div>
          </aside>
        </div>
      </section>

      <section className="wrap sec">
        <SectionHeading
          eyebrow="Why we are here"
          title="A living archive, shaped by community"
          description="We bring the stories, knowledge and everyday moments of Doma together in one place—so they can be shared, cared for and carried forward."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {purposes.map((purpose) => (
            <article key={purpose.title} className="card group h-full p-6 hover:border-slate-200">
              <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${purpose.color}`}>
                <span aria-hidden="true">{purpose.icon}</span>
              </div>
              <h3 className="font-heading text-lg font-bold text-slate-900">{purpose.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{purpose.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-white py-16 md:py-20">
        <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div>
            <SectionHeading
              eyebrow="How we are guided"
              title="In community hands"
              description="The platform is managed by a community committee representing the people and institutions that help Doma thrive."
            />
            <p className="max-w-xl leading-relaxed text-slate-600">
              The committee approves editorial policy, access rules, administrator succession and long-term planning—helping keep the platform accountable to the community it serves.
            </p>
          </div>
          <div className="rounded-3xl border border-slate-100 bg-slate-50 p-6 sm:p-8">
            <p className="mb-5 text-sm font-bold uppercase tracking-[0.14em] text-slate-500">A broad community voice</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ['01', 'History'],
                ['02', 'Youth'],
                ['03', 'Women'],
                ['04', 'Traditional leadership'],
                ['05', 'Religious institutions'],
                ['06', 'Technical administration'],
              ].map(([number, group]) => (
                <div key={group} className="flex items-center gap-3 rounded-xl border border-white bg-white p-4 shadow-sm">
                  <span className="font-heading text-xs font-bold text-doma-green">{number}</span>
                  <span className="text-sm font-semibold text-slate-700">{group}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap sec">
        <SectionHeading
          eyebrow="Our commitment"
          title="Careful with every story"
          description="Trust matters. These principles guide how information is gathered, presented and cared for on the platform."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {principles.map((principle) => (
            <article key={principle.number} className={`rounded-2xl border p-6 sm:p-7 ${principle.color}`}>
              <span className={`font-heading text-sm font-black tracking-[0.15em] ${principle.numberColor}`}>{principle.number}</span>
              <h3 className="mt-3 font-heading text-lg font-bold text-slate-900">{principle.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{principle.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap pb-16 md:pb-20">
        <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-doma-green-dark via-doma-green to-doma-sky-dark px-7 py-9 text-white shadow-xl sm:px-10 sm:py-12">
          <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full border-[36px] border-white/5" />
          <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-doma-gold-light">A familiar voice in our community</p>
              <h2 className="mt-3 font-heading text-2xl font-bold sm:text-3xl">Meet Gatwech Kueth</h2>
              <p className="mt-4 leading-relaxed text-white/80">
                Our community bot is named <strong className="text-white">Gatwech Kueth</strong>. <em>Gat</em> means son or child; <em>wech</em> means village or community; <em>Kueth</em> is our forefather. Gatwech Kueth—children of Kueth&apos;s community—speaks in the voice of the Chie-Kueth, welcoming new members and sharing the community&apos;s knowledge daily.
              </p>
            </div>
            <div aria-hidden="true" className="flex h-20 w-20 items-center justify-center rounded-3xl border border-white/15 bg-white/10 text-4xl shadow-lg md:h-24 md:w-24">🤝</div>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="wrap flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-heading text-xl font-bold text-doma-green-dark">Be part of the story.</p>
            <p className="mt-1 text-sm text-slate-600">Help preserve and grow the Doma community archive.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/contribute" className="btn-gold">How to Contribute</Link>
            <Link href="/contact" className="btn-green">Contact Us</Link>
            <Link href="/privacy" className="btn border border-slate-200 bg-white text-slate-700 hover:border-doma-sky hover:text-doma-sky">Privacy Notice</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
