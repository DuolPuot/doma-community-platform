'use client'

import { useRef, useState } from 'react'
import { HiDownload } from 'react-icons/hi'

type Quality = { label: string; url: string }

type Props = {
  qualities: Quality[]
  embedUrl?: string
  poster?: string
  title: string
  downloadAllowed?: boolean
}

export default function VideoPlayer({ qualities, embedUrl, poster, title, downloadAllowed }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [selectedQuality, setSelectedQuality] = useState(0)

  function changeQuality(index: number) {
    const video = videoRef.current
    if (!video) return
    const currentTime = video.currentTime
    const wasPlaying = !video.paused
    setSelectedQuality(index)
    // Allow React to re-render with new src, then restore position
    setTimeout(() => {
      if (video) {
        video.currentTime = currentTime
        if (wasPlaying) video.play()
      }
    }, 100)
  }

  const currentSource = qualities[selectedQuality]?.url

  return (
    <div className="rounded-xl overflow-hidden bg-black shadow-lg">
      {embedUrl ? (
        <iframe
          src={embedUrl}
          title={`Video: ${title}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
          className="w-full aspect-video"
        />
      ) : (
        <>
          <video
            ref={videoRef}
            src={currentSource}
            poster={poster}
            controls
            playsInline
            className="w-full aspect-video"
            aria-label={`Video: ${title}`}
          />

          <div className="bg-gray-900 px-4 py-2 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">Quality:</span>
              {qualities.map((q, i) => (
                <button
                  key={q.label}
                  onClick={() => changeQuality(i)}
                  className={`text-xs px-2 py-0.5 rounded transition-colors ${
                    i === selectedQuality
                      ? 'bg-accent text-primary-dark font-semibold'
                      : 'text-gray-300 hover:text-white'
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>

            {downloadAllowed && currentSource && (
              <a
                href={currentSource}
                download
                className="text-gray-400 hover:text-accent transition-colors flex items-center gap-1 text-xs"
                aria-label="Download video"
              >
                <HiDownload className="h-4 w-4" />
                Download
              </a>
            )}
          </div>
        </>
      )}
    </div>
  )
}
