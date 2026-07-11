import React from 'react'
import { Wifi, WifiOff, ChevronDown } from 'lucide-react'
import { useChat } from '../context/ChatContext.jsx'
import { ACCENT_CLASSES } from '../lib/network.js'

export default function NodeControlPanel() {
  const { identity, nodes, myNode, switchNode, isOnline, togglePartition, offlineQueueCount, reconciling } = useChat()
  const accent = ACCENT_CLASSES[myNode.accent]

  return (
    <div className="glass-panel p-4 space-y-4">
      <div className="flex items-center gap-3">
        <div
          className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-base-950 bg-gradient-to-br from-cyan-300 to-violet-400`}
        >
          {identity.username.slice(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white truncate">{identity.username}</p>
          <p className="text-xs text-slate-400 truncate">Client · {identity.clientId.slice(0, 8)}</p>
        </div>
      </div>

      <div>
        <label className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">Node aktif</label>
        <div className="relative mt-1.5">
          <select
            value={identity.node}
            onChange={(e) => switchNode(e.target.value)}
            className={`appearance-none w-full glass-input rounded-xl pl-3 pr-9 py-2.5 text-sm font-medium text-white cursor-pointer ${accent.border}`}
          >
            {nodes.map((n) => (
              <option key={n.id} value={n.id} className="bg-base-900 text-white">
                {n.label}
              </option>
            ))}
          </select>
          <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
        </div>
      </div>

      <button
        onClick={togglePartition}
        disabled={reconciling}
        className={`w-full flex items-center justify-between rounded-xl px-4 py-3 border transition-all duration-200 disabled:opacity-60 ${
          isOnline
            ? 'border-emerald-400/30 bg-emerald-400/[0.07] hover:bg-emerald-400/[0.12]'
            : 'border-rose-400/30 bg-rose-400/[0.08] hover:bg-rose-400/[0.14]'
        }`}
      >
        <span className="flex items-center gap-2">
          {isOnline ? (
            <Wifi size={16} className="text-emerald-400" />
          ) : (
            <WifiOff size={16} className="text-rose-400 animate-pulse-soft" />
          )}
          <span className={`text-sm font-medium ${isOnline ? 'text-emerald-300' : 'text-rose-300'}`}>
            {isOnline ? 'Terhubung ke jaringan' : 'Network Partition aktif'}
          </span>
        </span>
        {offlineQueueCount > 0 && (
          <span className="text-[11px] font-mono bg-rose-400/20 text-rose-300 px-1.5 py-0.5 rounded-md">
            {offlineQueueCount} antre
          </span>
        )}
      </button>
      <p className="text-[11px] text-slate-500 leading-relaxed -mt-2">
        {isOnline
          ? 'Klik untuk mensimulasikan node ini terputus dari jaringan.'
          : 'Pesan akan disimpan di antrean lokal hingga tersambung kembali.'}
      </p>
    </div>
  )
}
