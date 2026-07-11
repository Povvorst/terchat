import React from 'react'
import { Users } from 'lucide-react'
import { useChat } from '../context/ChatContext.jsx'
import { ACCENT_CLASSES, nodeById } from '../lib/network.js'

export default function ActiveUsers() {
  const { activeUsers, myNode } = useChat()
  const usersHere = activeUsers.filter((u) => u.node === myNode.id)
  const usersElsewhere = activeUsers.filter((u) => u.node !== myNode.id)

  return (
    <div className="glass-panel p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Users size={15} className="text-cyan-400" />
        <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wide">
          Pengguna aktif · {myNode.label}
        </h3>
      </div>

      <ul className="space-y-1.5 max-h-40 overflow-y-auto scrollbar-thin pr-1">
        {usersHere.map((u) => (
          <UserRow key={u.clientId} user={u} />
        ))}
        {usersHere.length === 0 && (
          <p className="text-xs text-slate-500 italic py-1">Belum ada pengguna lain di node ini.</p>
        )}
      </ul>

      {usersElsewhere.length > 0 && (
        <>
          <div className="h-px bg-white/[0.06]" />
          <p className="text-[10px] text-slate-500 uppercase tracking-wide">Di node lain</p>
          <ul className="space-y-1.5 max-h-28 overflow-y-auto scrollbar-thin pr-1">
            {usersElsewhere.map((u) => (
              <UserRow key={u.clientId} user={u} dim />
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

function UserRow({ user, dim }) {
  const node = nodeById(user.node)
  const accent = ACCENT_CLASSES[node.accent]
  return (
    <li className={`flex items-center gap-2 text-sm ${dim ? 'opacity-60' : ''}`}>
      <span className="relative flex h-2 w-2 shrink-0">
        <span className={`animate-ping-slow absolute inline-flex h-full w-full rounded-full ${accent.dot} opacity-60`} />
        <span className={`relative inline-flex rounded-full h-2 w-2 ${accent.dot}`} />
      </span>
      <span className="text-slate-200 truncate">{user.username}</span>
      {user.self && <span className="text-[10px] text-slate-500">(Anda)</span>}
      <span className={`ml-auto text-[10px] font-mono ${accent.text}`}>{node.label.replace('Node-', '')}</span>
    </li>
  )
}
