import React, { useState } from 'react'
import { Radio, ArrowRight, Network } from 'lucide-react'
import { NODES, ACCENT_CLASSES } from '../lib/network.js'
import { useChat } from '../context/ChatContext.jsx'

export default function Onboarding() {
  const { login } = useChat()
  const [username, setUsername] = useState('')
  const [nodeId, setNodeId] = useState(NODES[0].id)

  function handleSubmit(e) {
    e.preventDefault()
    if (!username.trim()) return
    login(username, nodeId)
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4">
      <div className="w-full max-w-md animate-fade-in-up">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center shadow-glow-cyan">
            <Network size={20} className="text-base-950" strokeWidth={2.5} />
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-white">Terchat</span>
        </div>

        <form onSubmit={handleSubmit} className="glass-panel p-6 space-y-6">
          <div>
            <h1 className="text-lg font-semibold text-white">Masuk ke jaringan</h1>
            <p className="text-sm text-slate-400 mt-1">
              Simulasi distributed chat — pilih nama dan node awal Anda.
            </p>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wide">Username</label>
            <input
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              maxLength={24}
              placeholder="mis. budi_dev"
              className="glass-input w-full mt-2 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wide">Node awal</label>
            <div className="grid grid-cols-1 gap-2 mt-2">
              {NODES.map((node) => {
                const accent = ACCENT_CLASSES[node.accent]
                const active = nodeId === node.id
                return (
                  <button
                    type="button"
                    key={node.id}
                    onClick={() => setNodeId(node.id)}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 transition-all duration-150 ${
                      active
                        ? `${accent.border} ${accent.bg}`
                        : 'border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.05]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className={`w-2 h-2 rounded-full ${accent.dot} ${active ? 'animate-pulse-soft' : 'opacity-40'}`} />
                      <span className={`text-sm font-medium ${active ? 'text-white' : 'text-slate-300'}`}>{node.label}</span>
                    </span>
                    <Radio size={16} className={active ? accent.text : 'text-slate-600'} />
                  </button>
                )
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={!username.trim()}
            className="btn-primary w-full rounded-xl py-3 flex items-center justify-center gap-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none"
          >
            Masuk ke jaringan <ArrowRight size={16} />
          </button>

          <p className="text-[11px] text-slate-500 text-center leading-relaxed">
            Buka tab browser lain dan pilih node berbeda untuk melihat simulasi
            replikasi pesan antar node secara langsung.
          </p>
        </form>
      </div>
    </div>
  )
}
