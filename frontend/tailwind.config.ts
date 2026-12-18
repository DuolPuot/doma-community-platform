import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Three-colour palette: Forest Green · Sky Blue · Amber Gold
        doma: {
          // Green
          'green-dark':  '#0a3d1e',
          'green':       '#15803d',
          'green-mid':   '#16a34a',
          'green-light': '#4ade80',
          'green-pale':  '#f0fdf4',
          // Sky
          'sky-dark':    '#0c4a6e',
          'sky':         '#0369a1',
          'sky-mid':     '#0ea5e9',
          'sky-light':   '#7dd3fc',
          'sky-pale':    '#f0f9ff',
          // Gold
          'gold-dark':   '#92400e',
          'gold':        '#d97706',
          'gold-mid':    '#f59e0b',
          'gold-light':  '#fcd34d',
          'gold-pale':   '#fffbeb',
          // Neutrals
          'ink':         '#0a1a0d',
          'surface':     '#f8fafc',
        },
      },
      fontFamily: {
        sans:    ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Merriweather', 'Georgia', 'serif'],
      },
      boxShadow: {
        'card':     '0 1px 4px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.06)',
        'card-hover':'0 4px 12px rgba(0,0,0,0.10), 0 12px 32px rgba(0,0,0,0.08)',
        'nav':      '0 1px 0 rgba(255,255,255,0.06), 0 4px 24px rgba(0,0,0,0.3)',
        'glow':     '0 0 24px rgba(245,158,11,0.35)',
      },
      animation: {
        'float':     'float 6s ease-in-out infinite',
        'pulse-dot': 'pulseDot 2s ease-in-out infinite',
        'fade-up':   'fadeUp 0.5s ease-out both',
        'slide-dn':  'slideDn 0.25s ease-out both',
        'chat-open': 'chatOpen 0.32s cubic-bezier(0.16, 1, 0.3, 1) both',
      },
      keyframes: {
        float:    { '0%,100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-8px)' } },
        pulseDot: { '0%,100%': { opacity: '1', transform: 'scale(1)' }, '50%': { opacity: '0.5', transform: 'scale(1.3)' } },
        fadeUp:   { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideDn:  { from: { opacity: '0', transform: 'translateY(-8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        chatOpen: { from: { opacity: '0', transform: 'translateY(18px) scale(0.96)' }, to: { opacity: '1', transform: 'translateY(0) scale(1)' } },
      },
    },
  },
  plugins: [],
}

export default config
