'use client'

import { FaFacebook, FaWhatsapp, FaTelegram, FaTwitter } from 'react-icons/fa'

type Props = {
  url: string
  title: string
}

export default function ShareButtons({ url, title }: Props) {
  const encoded = encodeURIComponent(url)
  const encodedTitle = encodeURIComponent(title)

  const links = [
    {
      label: 'Share on Facebook',
      icon: <FaFacebook className="h-5 w-5" />,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encoded}`,
      color: 'hover:text-blue-600',
    },
    {
      label: 'Share on WhatsApp',
      icon: <FaWhatsapp className="h-5 w-5" />,
      href: `https://wa.me/?text=${encodedTitle}%20${encoded}`,
      color: 'hover:text-green-500',
    },
    {
      label: 'Share on Telegram',
      icon: <FaTelegram className="h-5 w-5" />,
      href: `https://t.me/share/url?url=${encoded}&text=${encodedTitle}`,
      color: 'hover:text-sky-500',
    },
    {
      label: 'Share on X',
      icon: <FaTwitter className="h-5 w-5" />,
      href: `https://twitter.com/intent/tweet?url=${encoded}&text=${encodedTitle}`,
      color: 'hover:text-black',
    },
  ]

  return (
    <div className="flex items-center gap-3" aria-label="Share this page">
      <span className="text-sm text-gray-500 font-medium">Share:</span>
      {links.map((l) => (
        <a
          key={l.label}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={l.label}
          className={`text-gray-400 transition-colors ${l.color}`}
        >
          {l.icon}
        </a>
      ))}
    </div>
  )
}
