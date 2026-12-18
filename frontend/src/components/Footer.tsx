import Link from 'next/link'
import { FaFacebook, FaTelegram, FaEnvelope } from 'react-icons/fa'

const EXPLORE = [
  { href: '/history',  label: 'Our History'   },
  { href: '/music',    label: 'Music & Audio' },
  { href: '/videos',   label: 'Videos'        },
  { href: '/gallery',  label: 'Photo Gallery' },
  { href: '/leaders',  label: 'Leadership'    },
  { href: '/news',     label: 'News & Events' },
]

const PLATFORM = [
  { href: '/about',    label: 'About Doma'    },
  { href: '/contribute', label: 'Contribute'  },
  { href: '/events',   label: 'Events'        },
  { href: '/search',   label: 'Search'        },
  { href: '/privacy',  label: 'Privacy'       },
  { href: '/login',    label: 'Sign In' },
  { href: '/contact',  label: 'Contact Us'    },
]

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer>
      {/* Tri-colour top strip */}
      <div className="h-[3px]" style={{ background: 'linear-gradient(90deg, #15803d 0%, #fcd34d 35%, #0ea5e9 68%, #15803d 100%)' }} />

      <div style={{ background: 'linear-gradient(160deg, #061910 0%, #0a3d1e 50%, #0c4a6e 100%)' }}>
        <div className="wrap-lg py-14 md:py-16">

          {/* Four-column grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

            {/* Brand */}
            <div>
              <Link href="/" className="inline-flex items-center gap-3 mb-5 group">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-heading font-black text-doma-ink text-lg flex-shrink-0 transition-transform duration-200 group-hover:scale-105"
                  style={{ background: 'linear-gradient(135deg, #fcd34d, #f59e0b)', boxShadow: '0 0 14px rgba(245,158,11,0.35)' }}
                >D</div>
                <div>
                  <p className="font-heading font-bold text-white text-sm leading-tight">Doma Community</p>
                  <p className="text-[9px] tracking-widest uppercase mt-0.5" style={{ color: 'rgba(255,255,255,0.3)' }}>Platform</p>
                </div>
              </Link>

              <p className="text-sm leading-relaxed mb-5" style={{ color: 'rgba(255,255,255,0.5)' }}>
                The digital home of the Chie-Kueth — family of Kueth — people of Doma,
                Ulang County, Upper Nile State, South Sudan.
              </p>

              <div className="flex gap-2.5">
                {[
                  { Icon: FaFacebook, label: 'Facebook', href: process.env.NEXT_PUBLIC_FACEBOOK_URL },
                  { Icon: FaTelegram, label: 'Telegram', href: process.env.NEXT_PUBLIC_TELEGRAM_URL },
                  { Icon: FaEnvelope, label: 'Email',    href: '/contact' },
                ].filter((item): item is typeof item & { href: string } => Boolean(item.href)).map(({ Icon, label, href }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    aria-label={label}
                    className="w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/15"
                    style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.55)' }}
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>

            {/* Explore links */}
            <div>
              <h4 className="text-[10px] font-black tracking-[0.25em] uppercase mb-4" style={{ color: '#fcd34d' }}>Explore</h4>
              <ul className="space-y-2.5">
                {EXPLORE.map(l => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm transition-all duration-150 hover:translate-x-1 hover:text-white inline-block"
                      style={{ color: 'rgba(255,255,255,0.5)' }}
                    >{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Platform links */}
            <div>
              <h4 className="text-[10px] font-black tracking-[0.25em] uppercase mb-4" style={{ color: '#fcd34d' }}>Platform</h4>
              <ul className="space-y-2.5">
                {PLATFORM.map(l => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-sm transition-all duration-150 hover:translate-x-1 hover:text-white inline-block"
                      style={{ color: 'rgba(255,255,255,0.5)' }}
                    >{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Bot card */}
            <div>
              <h4 className="text-[10px] font-black tracking-[0.25em] uppercase mb-4" style={{ color: '#fcd34d' }}>Community Bot</h4>
              <div className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)' }}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center font-heading font-black text-sm text-doma-ink flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #fcd34d, #f59e0b)' }}>GK</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white leading-none">Gatwech Kueth</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse-dot" />
                      <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.4)' }}>Always online</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs leading-relaxed mb-3" style={{ color: 'rgba(255,255,255,0.45)' }}>
                  Your 24/7 community guide. Ask anything about Doma&apos;s history, leaders, music or culture.
                </p>
                <Link
                  href="/about"
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all hover:opacity-90"
                  style={{ background: 'linear-gradient(135deg, #fcd34d, #f59e0b)', color: '#0a1a0d' }}
                >About Gatwech Kueth</Link>
                {process.env.NEXT_PUBLIC_TELEGRAM_URL && (
                  <a
                    href={process.env.NEXT_PUBLIC_TELEGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold text-white transition-all hover:bg-white/10"
                    style={{ border: '1px solid rgba(255,255,255,0.16)' }}
                  >
                    <FaTelegram aria-hidden="true" className="h-4 w-4" />
                    Join Telegram group
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3"
            style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
            <p className="text-xs" style={{ color: 'rgba(255,255,255,0.28)' }}>
              © {year} Doma Community Platform. All rights reserved.
            </p>
            <div className="flex items-center gap-2">
              {['#15803d', '#fcd34d', '#0ea5e9'].map((c, i) => (
                <span key={c} className="w-1.5 h-1.5 rounded-full inline-block animate-pulse-dot"
                  style={{ background: c, animationDelay: `${i * 0.3}s` }} />
              ))}
              <span className="text-xs ml-1" style={{ color: 'rgba(255,255,255,0.28)' }}>
                Ulang County · Republic of South Sudan
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
