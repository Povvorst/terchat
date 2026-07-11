import React from 'react'
import { Clock, Check, CheckCheck, FileText } from 'lucide-react'
import { useChat } from '../context/ChatContext.jsx'
import { ACCENT_CLASSES, nodeById, formatTime, formatBytes } from '../lib/network.js'

function StatusIcon({ status }) {
  if (status === 'pending') return <Clock size={12} className="text-amber-400" />
  if (status === 'synced') return <CheckCheck size={12} className="text-emerald-400" />
  return <Check size={12} className="text-slate-400" />
}

export default function MessageBubble({ message }) {
  const { identity } = useChat()
  const isOwn = message.clientId === identity.clientId
  const node = nodeById(message.node)
  const accent = ACCENT_CLASSES[node.accent]

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} animate-fade-in-up`}>
      <div className={`max-w-[78%] sm:max-w-[65%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        {!isOwn && (
          <div className="flex items-center gap-1.5 px-1">
            <span className="text-xs font-medium text-slate-300">{message.username}</span>
            <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded-full border ${accent.border} ${accent.text} ${accent.bg}`}>
              {node.label}
            </span>
          </div>
        )}

        {message.type === 'file' ? (
          <div
            className={`glass-panel px-4 py-3 rounded-2xl ${
              isOwn ? 'rounded-tr-sm border-cyan-400/25 bg-cyan-400/[0.06]' : 'rounded-tl-sm'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-violet-400/10 border border-violet-400/30 flex items-center justify-center shrink-0">
                <FileText size={16} className="text-violet-300" />
              </div>
              <div className="min-w-0">
                <p className="text-sm text-slate-100 font-medium truncate">{message.fileMeta?.name}</p>
                <p className="text-[10px] text-slate-500">{formatBytes(message.fileMeta?.size ?? 0)}</p>
              </div>
            </div>
            <div className="mt-2 pt-2 border-t border-white/[0.06]">
              <p className="text-[9px] text-slate-500 uppercase tracking-wide">IPFS Content Hash</p>
              <p className="text-[10px] font-mono text-cyan-300 truncate">{message.fileMeta?.hash}</p>
            </div>
          </div>
        ) : (
          <div
            className={`glass-panel px-4 py-2.5 rounded-2xl text-sm text-slate-100 leading-relaxed break-words ${
              isOwn ? 'rounded-tr-sm border-cyan-400/25 bg-cyan-400/[0.06]' : 'rounded-tl-sm'
            }`}
          >
            {message.content}
          </div>
        )}

        <div className={`flex items-center gap-1.5 px-1 text-[10px] text-slate-500 ${isOwn ? 'flex-row-reverse' : ''}`}>
          <span>{formatTime(message.timestamp)}</span>
          <span className="font-mono opacity-70">L{message.lamport}</span>
          {isOwn && <StatusIcon status={message.status} />}
        </div>
      </div>
    </div>
  )
}
