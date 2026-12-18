'use client'

import { useEffect, useRef, useState } from 'react'
import { HiPlay, HiPause, HiVolumeUp, HiVolumeOff, HiDownload } from 'react-icons/hi'

type Props = {
  src: string
  title: string
  downloadAllowed?: boolean
  downloadUrl?: string
}

export default function MediaPlayer({ src, title, downloadAllowed, downloadUrl }: Props) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isBuffering, setIsBuffering] = useState(false)
  const [playbackError, setPlaybackError] = useState('')

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const syncMetadata = () => {
      const loadedDuration = audio.duration
      setDuration(Number.isFinite(loadedDuration) && loadedDuration > 0 ? loadedDuration : 0)
      setIsLoading(false)
    }

    if (audio.readyState >= 1) syncMetadata()
    audio.addEventListener('loadedmetadata', syncMetadata)
    audio.addEventListener('durationchange', syncMetadata)

    return () => {
      audio.removeEventListener('loadedmetadata', syncMetadata)
      audio.removeEventListener('durationchange', syncMetadata)
    }
  }, [src])

  async function togglePlay() {
    const audio = audioRef.current
    if (!audio) return

    if (!audio.paused) {
      audio.pause()
      return
    }

    try {
      await audio.play()
      setPlaying(true)
      setPlaybackError('')
    } catch (error) {
      setPlaying(false)
      setPlaybackError(
        error instanceof DOMException && error.name === 'NotAllowedError'
          ? 'Your browser blocked playback. Press Play to try again.'
          : 'This audio could not be played. Check your connection and try again.',
      )
    }
  }

  function handleTimeUpdate() {
    const audio = audioRef.current
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return
    setCurrentTime(audio.currentTime)
  }

  function handleSeek(e: React.ChangeEvent<HTMLInputElement>) {
    const audio = audioRef.current
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return
    const time = Number(e.target.value)
    audio.currentTime = time
    setCurrentTime(time)
  }

  async function retryPlayback() {
    const audio = audioRef.current
    if (!audio) return

    setPlaybackError('')
    audio.load()
    try {
      await audio.play()
      setPlaying(true)
    } catch {
      setPlaying(false)
      setPlaybackError('This audio could not be played. Check your connection and try again.')
    }
  }

  function formatTime(secs: number) {
    if (!Number.isFinite(secs) || secs < 0) return '0:00'
    const m = Math.floor(secs / 60)
    const s = Math.floor(secs % 60)
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  return (
    <section
      className="rounded-2xl border border-doma-green/20 bg-gradient-to-br from-white to-doma-green-pale p-5 shadow-sm"
      aria-label={`Audio player for ${title}`}
    >
      <audio
        ref={audioRef}
        src={src}
        onTimeUpdate={handleTimeUpdate}
        onPlay={() => {
          setPlaying(true)
          setPlaybackError('')
        }}
        onPlaying={() => setIsBuffering(false)}
        onWaiting={() => setIsBuffering(true)}
        onCanPlay={() => {
          setIsLoading(false)
          setIsBuffering(false)
        }}
        onEnded={() => {
          setPlaying(false)
          setIsBuffering(false)
        }}
        onPause={() => setPlaying(false)}
        onError={() => {
          setPlaying(false)
          setIsLoading(false)
          setIsBuffering(false)
          setPlaybackError('This audio track could not be loaded. Check your connection and try again.')
        }}
        muted={muted}
        preload="metadata"
        aria-label={`${title} audio`}
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={togglePlay}
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-doma-green px-5 py-3 font-semibold text-white transition-colors hover:bg-doma-green-mid focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-doma-sky-mid/40"
          aria-label={`${playing ? 'Pause' : 'Play'} ${title}`}
          aria-pressed={playing}
        >
          {playing ? <HiPause aria-hidden="true" className="h-5 w-5" /> : <HiPlay aria-hidden="true" className="h-5 w-5" />}
          <span>{playing ? 'Pause' : 'Play'}</span>
        </button>

        <div className="flex min-w-0 flex-1 items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-doma-green-dark">{title}</p>
            <p className="mt-0.5 text-sm text-slate-600" role="status" aria-live="polite" aria-atomic="true">
              {playbackError ? 'Playback unavailable' : isBuffering ? 'Buffering audio…' : isLoading ? 'Loading audio…' : playing ? 'Now playing' : 'Press Play to listen'}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMuted((value) => !value)}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-600 transition-colors hover:bg-doma-green-pale hover:text-doma-green-dark focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-doma-sky-mid/40"
              aria-label={muted ? `Unmute ${title}` : `Mute ${title}`}
              aria-pressed={muted}
            >
              {muted ? <HiVolumeOff aria-hidden="true" className="h-5 w-5" /> : <HiVolumeUp aria-hidden="true" className="h-5 w-5" />}
              <span className="hidden sm:inline">{muted ? 'Unmute' : 'Mute'}</span>
            </button>

            {downloadAllowed && downloadUrl && (
              <a
                href={downloadUrl}
                download
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-600 transition-colors hover:bg-doma-green-pale hover:text-doma-green-dark focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-doma-sky-mid/40"
                aria-label={`Download ${title}`}
              >
                <HiDownload aria-hidden="true" className="h-5 w-5" />
                <span className="hidden sm:inline">Download</span>
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <input
          type="range"
          min={0}
          max={duration}
          step={1}
          value={Math.min(currentTime, duration)}
          onChange={handleSeek}
          disabled={!duration}
          className="h-2 w-full cursor-pointer accent-doma-gold-mid focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-doma-sky-mid/40 disabled:cursor-not-allowed disabled:opacity-50"
          aria-label={`Playback position for ${title}`}
          aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
        />
        <div className="mt-1 flex justify-between text-xs tabular-nums text-gray-600" aria-hidden="true">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {playbackError && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm text-red-800" role="alert">{playbackError}</p>
          <button
            type="button"
            onClick={retryPlayback}
            className="rounded-lg px-3 py-2 text-sm font-semibold text-red-800 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-300"
          >
            Try again
          </button>
        </div>
      )}
    </section>
  )
}
