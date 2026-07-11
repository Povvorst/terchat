import React, { useEffect, useRef } from 'react'
import { Menu, Users2, Hash, RefreshCw, WifiOff } from 'lucide-react'
import { useChat } from '../context/ChatContext.jsx'
import MessageBubble from './MessageBubble.jsx'
import MessageInput from './MessageInput.jsx'
import { ACCENT_CLASSES } from '../lib/network.js'

export default function ChatArea({ onOpenLeft, onOpenRight }) {
  const { currentChannel, messages, myNode, isOnline, reconciling, offlineQueueCount } = useChat()
  const scrollRef = useRef(null)
  const accent = ACCENT_CLASSES[myNode.accent]

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages.length])

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full p-4 gap-3">
      <header className="glass-panel flex items-center justify-between px-4 py-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button onClick={onOpenLeft} className="icon-btn w-8 h-8 lg:hidden shrink-0">
            <Menu size={16} />
          </button>
          <Hash size={16} className="text-cyan-400 shrink-0" />
          <span className="font-semibold text-white truncate">{currentChannel}</span>
          <span className={`hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono px-2 py-0.5 rounded-full border ${accent.border} ${accent.text} ${accent.bg}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
            {myNode.label}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {!isOnline && (
            <span className="hidden sm:flex items-center gap-1 text-[11px] text-rose-400 font-medium">
              <WifiOff size={12} /> Offline
            </span>
          )}
          <button onClick={onOpenRight} className="icon-btn w-8 h-8 xl:hidden">
            <Users2 size={16} />
          </button>
        </div>
      </header>

      {reconciling && (
        <div className="glass-panel px-4 py-2.5 flex items-center gap-2.5 border-emerald-400/30 bg-emerald-400/[0.06] shrink-0 animate-fade-in-up">
          <RefreshCw size={15} className="text-emerald-400 animate-spin-slow" />
          <p className="text-xs text-emerald-300 font-medium">
            Menyinkronkan {offlineQueueCount} pesan tertunda ke jaringan… (reconciliation)
          </p>
        </div>
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin space-y-3 px-1 py-2">
        {messages.length === 0 && (
          <div className="h-full flex items-center justify-center text-center px-6">
            <p className="text-sm text-slate-500">
              Belum ada pesan di <span className="text-slate-400 font-medium">{currentChannel}</span>.
              <br />
              Kirim pesan pertama untuk memulai replikasi antar node.
            </p>
          </div>
        )}
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
      </div>

      <div className="shrink-0">
        <MessageInput />
      </div>
    </div>
  )
}
