'use client'

import { useState, useRef, useEffect } from 'react'
import { HiArrowLeft, HiChat, HiPaperAirplane } from 'react-icons/hi'

type Message = { from: 'user' | 'bot'; text: string }

const WELCOME: Message = {
  from: 'bot',
  text: "Maal! I am Gatwech Kueth — the voice of the Doma community. Ask me anything about our history, leaders, music or culture.",
}

const QUICK_QUESTIONS = [
  'Tell me about Doma',
  'What is this platform?',
  'Doma history',
]

export default function BotChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([WELCOME])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (!open) return
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [open])

  async function sendText(text: string) {
    const cleanText = text.trim()
    if (!cleanText || loading) return

    const userMsg: Message = { from: 'user', text: cleanText }
    setMessages((prev) => [...prev, userMsg, { from: 'bot', text: '' }])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/bot/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg.text }),
      })
      if (!res.ok) throw new Error(`Chat request failed: ${res.status}`)
      const data = await res.json()
      updateLastReply(data.reply || 'I am sorry, I could not find an answer. Please use the contact form.')
    } catch {
      updateLastReply('I could not reach my knowledge base right now. Please try again shortly.')
    } finally {
      setLoading(false)
    }
  }

  function updateLastReply(text: string) {
    setMessages((prev) => prev.map((message, messageIndex) =>
      messageIndex === prev.length - 1 ? { ...message, text } : message,
    ))
  }

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault()
    await sendText(input)
  }

  return (
    <>
      {/* Floating button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full shadow-lg
                     bg-gradient-to-br from-green-600 to-sky-600
                     flex items-center justify-center text-white
                     hover:-translate-y-1 hover:scale-105 active:translate-y-0 active:scale-95
                     transition-all duration-300 ease-out
                     ring-4 ring-white/20 hover:ring-sky-200/70 hover:shadow-[0_16px_36px_rgba(14,165,233,0.28)]"
          aria-label="Open Gatwech Kueth chat"
        >
          <HiChat className="h-7 w-7" />
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-80 sm:w-96 h-[500px]
                        bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden
                        border border-slate-200/80 origin-bottom-right animate-chat-open">

          {/* Header */}
          <div className="gradient-hero px-4 py-3 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Back"
                title="Back"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-green-100 transition-all duration-200 hover:-translate-x-0.5 hover:bg-white/10 hover:text-white active:scale-95"
              >
                <HiArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="w-9 h-9 rounded-full bg-yellow-400 flex items-center justify-center
                              font-heading font-black text-green-900 text-sm">
                GK
              </div>
              <div>
                <p className="font-semibold text-sm text-white">Gatwech Kueth</p>
                <p className="text-xs text-green-200">Doma Community Guide</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Toggle chat"
              aria-expanded="true"
              title="Close chat"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-green-100 transition-all duration-200 hover:rotate-6 hover:bg-white/10 hover:text-white active:scale-95"
            >
              <HiChat className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Color strip */}
          <div className="h-0.5 bg-gradient-to-r from-yellow-400 via-sky-400 to-green-500 shrink-0" />

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50" role="log" aria-live="polite" aria-busy={loading}>
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed transition-all duration-300 ${
                  msg.from === 'user'
                    ? 'bg-green-600 text-white rounded-br-sm'
                    : `animate-fade-up bg-white text-slate-800 border rounded-bl-sm shadow-[0_8px_24px_rgba(14,165,233,0.12)] ${msg.text ? 'border-sky-100 ring-1 ring-sky-100/60' : 'border-sky-200 ring-2 ring-sky-200/40'}`
                }`}>
                  {msg.from === 'bot' && !msg.text ? (
                    <span className="flex items-center gap-1.5" aria-label="Gatwech is responding">
                      {[0, 1, 2].map((dot) => (
                        <span
                          key={dot}
                          className="h-2 w-2 rounded-full bg-gradient-to-r from-sky-400 to-green-500 shadow-[0_0_10px_rgba(14,165,233,0.75)] animate-pulse"
                          style={{ animationDelay: `${dot * 180}ms` }}
                        />
                      ))}
                    </span>
                  ) : msg.text}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="flex gap-2 overflow-x-auto border-t border-slate-100 bg-white px-3 pt-3">
            {QUICK_QUESTIONS.map((question) => (
              <button
                key={question}
                type="button"
                disabled={loading}
                onClick={() => sendText(question)}
                className="shrink-0 rounded-full border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:bg-sky-100 hover:shadow-sm active:translate-y-0 active:scale-[0.97] disabled:opacity-50"
              >
                {question}
              </button>
            ))}
          </div>
          <form onSubmit={sendMessage}
                className="p-3 border-t border-slate-100 flex gap-2 bg-white shrink-0">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about Doma…"
              aria-label="Chat message"
              disabled={loading}
              className="flex-1 text-sm border border-slate-200 rounded-xl px-3 py-2
                         focus:outline-none focus:ring-2 focus:ring-sky-400/40 focus:border-sky-400
                         disabled:opacity-50 transition-all"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send"
              className="w-9 h-9 rounded-xl bg-green-600 text-white flex items-center justify-center
                         hover:-translate-y-0.5 hover:bg-green-700 hover:shadow-md
                         active:translate-y-0 active:scale-95 disabled:opacity-40
                         transition-all duration-200"
            >
              <HiPaperAirplane className="h-4 w-4 rotate-90" />
            </button>
          </form>
        </div>
      )}
    </>
  )
}
