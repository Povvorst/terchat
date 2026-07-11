import React, { useEffect, useMemo, useState } from 'react'
import { Activity, GitBranch } from 'lucide-react'
import { useChat } from '../context/ChatContext.jsx'
import { ACCENT_CLASSES, getLatency } from '../lib/network.js'

const RADIUS = 58
const CENTER = { x: 100, y: 78 }

function nodePosition(index, total) {
  const angle = (index / total) * Math.PI * 2 - Math.PI / 2
  return {
    x: CENTER.x + RADIUS * Math.cos(angle),
    y: CENTER.y + RADIUS * Math.sin(angle),
  }
}

export default function NetworkTopology() {
  const { nodes, myNode, activeUsers, isOnline, offlineQueueCount, lamport } = useChat()
  const [pings, setPings] = useState({})

  const liveNodeIds = useMemo(() => new Set(activeUsers.map((u) => u.node)), [activeUsers])

  useEffect(() => {
    const tick = () => {
      const next = {}
      for (const n of nodes) {
        if (n.id === myNode.id) continue
        if (liveNodeIds.has(n.id)) next[n.id] = getLatency(myNode.id, n.id)
      }
      setPings(next)
    }
    tick()
    const t = setInterval(tick, 3000)
    return () => clearInterval(t)
  }, [nodes, myNode.id, liveNodeIds])

  const positions = nodes.map((_, i) => nodePosition(i, nodes.length))

  return (
    <div className="glass-panel p-4 space-y-4">
      <div className="flex items-center gap-2">
        <Activity size={15} className="text-cyan-400" />
        <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wide">Topologi Jaringan</h3>
      </div>

      <svg viewBox="0 0 200 150" className="w-full h-36">
        {nodes.map((a, i) =>
          nodes.map((b, j) => {
            if (j <= i) return null
            const p1 = positions[i]
            const p2 = positions[j]
            const active = liveNodeIds.has(a.id) && liveNodeIds.has(b.id)
            return (
              <line
                key={`${a.id}-${b.id}`}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={active ? '#22D3EE' : '#334155'}
                strokeWidth={active ? 1.4 : 1}
                strokeDasharray={active ? '4 3' : '2 4'}
                className={active ? 'animate-flow-right' : ''}
                opacity={active ? 0.6 : 0.35}
              />
            )
          }),
        )}

        {nodes.map((n, i) => {
          const pos = positions[i]
          const accent = ACCENT_CLASSES[n.accent]
          const isMe = n.id === myNode.id
          const isLive = liveNodeIds.has(n.id)
          const colorHex = { cyan: '#22D3EE', emerald: '#34D399', violet: '#A78BFA' }[n.accent]
          return (
            <g key={n.id}>
              {isMe && (
                <circle cx={pos.x} cy={pos.y} r={13} fill="none" stroke={colorHex} strokeWidth={1} opacity={0.5}>
                  <animate attributeName="r" values="10;16;10" dur="2.4s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.5;0;0.5" dur="2.4s" repeatCount="indefinite" />
                </circle>
              )}
              <circle
                cx={pos.x}
                cy={pos.y}
                r={8}
                fill={isLive || isMe ? colorHex : '#1E293B'}
                stroke={isLive || isMe ? colorHex : '#475569'}
                strokeWidth={1.5}
                opacity={isLive || isMe ? 1 : 0.5}
              />
              <text
                x={pos.x}
                y={pos.y + 20}
                textAnchor="middle"
                fontSize="7"
                className="font-mono"
                fill={isMe ? '#E2E8F0' : '#64748B'}
              >
                {n.label.replace('Node-', '')}
              </text>
              {pings[n.id] && (
                <text x={pos.x} y={pos.y - 13} textAnchor="middle" fontSize="6.5" fill={colorHex} className="font-mono">
                  {pings[n.id]}ms
                </text>
              )}
            </g>
          )
        })}
      </svg>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg bg-white/[0.03] border border-white/[0.06] px-3 py-2">
          <p className="text-slate-500 text-[10px] uppercase tracking-wide">Replikasi</p>
          <p className={`font-medium mt-0.5 flex items-center gap-1 ${isOnline && offlineQueueCount === 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
            <GitBranch size={12} />
            {isOnline && offlineQueueCount === 0 ? 'Synced' : `Diverged (${offlineQueueCount})`}
          </p>
        </div>
        <div className="rounded-lg bg-white/[0.03] border border-white/[0.06] px-3 py-2">
          <p className="text-slate-500 text-[10px] uppercase tracking-wide">Lamport Clock</p>
          <p className="font-mono font-medium mt-0.5 text-cyan-300">{lamport.toString().padStart(4, '0')}</p>
        </div>
      </div>
    </div>
  )
}
