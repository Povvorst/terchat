import React, { useEffect, useRef } from 'react'
import { ScrollText } from 'lucide-react'
import { useChat } from '../context/ChatContext.jsx'
import { formatTime } from '../lib/network.js'

const KIND_COLOR = {
  replicate: 'text-cyan-400',
  sync: 'text-emerald-400',
  partition: 'text-rose-400',
  node: 'text-violet-400',
  info: 'text-slate-400',
}

export default function ReplicationLog() {
  const { replicationLog } = useChat()
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [replicationLog.length])

  return (
    <div className="glass-panel p-4 flex flex-col min-h-0 flex-1">
      <div className="flex items-center gap-2 mb-3 shrink-0">
        <ScrollText size={15} className="text-cyan-400" />
        <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wide">Log Replikasi</h3>
      </div>
      <div className="flex-1 overflow-y-auto scrollbar-thin space-y-1.5 pr-1 font-mono text-[11px] leading-relaxed">
        {replicationLog.map((entry) => (
          <p key={entry.id} className="text-slate-400">
            <span className="text-slate-600">{formatTime(entry.ts)}</span>{' '}
            <span className={KIND_COLOR[entry.kind] ?? 'text-slate-400'}>{entry.text}</span>
          </p>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
