import React from 'react'
import { Network, LogOut, X } from 'lucide-react'
import NodeControlPanel from './NodeControlPanel.jsx'
import NetworkTopology from './NetworkTopology.jsx'
import ChannelSwitcher from './ChannelSwitcher.jsx'
import { useChat } from '../context/ChatContext.jsx'

export default function Sidebar({ mobileOpen, onClose }) {
  const { logout } = useChat()

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[300px] transform transition-transform duration-300 ease-out
        bg-base-950 lg:bg-transparent lg:static lg:z-auto lg:translate-x-0
        flex flex-col shrink-0 h-full p-4 gap-4 overflow-y-auto scrollbar-thin
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center">
              <Network size={16} className="text-base-950" strokeWidth={2.5} />
            </div>
            <span className="font-extrabold text-white tracking-tight">Terchat</span>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={logout} className="icon-btn w-8 h-8" title="Keluar dari node">
              <LogOut size={15} />
            </button>
            <button onClick={onClose} className="icon-btn w-8 h-8 lg:hidden" title="Tutup">
              <X size={15} />
            </button>
          </div>
        </div>

        <NodeControlPanel />
        <NetworkTopology />
        <ChannelSwitcher />
      </aside>
    </>
  )
}
