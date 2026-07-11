import React from 'react'
import { Hash } from 'lucide-react'
import { CHANNELS } from '../lib/network.js'
import { useChat } from '../context/ChatContext.jsx'

export default function ChannelSwitcher() {
  const { currentChannel, setCurrentChannel } = useChat()

  return (
    <div className="glass-panel p-4 space-y-2">
      <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wide mb-1">Saluran</h3>
      {CHANNELS.map((c) => {
        const active = c.id === currentChannel
        return (
          <button
            key={c.id}
            onClick={() => setCurrentChannel(c.id)}
            className={`w-full flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm transition-all duration-150 ${
              active
                ? 'bg-cyan-400/10 text-cyan-300 border border-cyan-400/30'
                : 'text-slate-400 border border-transparent hover:bg-white/[0.05] hover:text-slate-200'
            }`}
          >
            <Hash size={15} className={active ? 'text-cyan-400' : 'text-slate-600'} />
            {c.label}
          </button>
        )
      })}
    </div>
  )
}
