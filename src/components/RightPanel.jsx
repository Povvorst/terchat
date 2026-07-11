import React from 'react'
import { X } from 'lucide-react'
import ActiveUsers from './ActiveUsers.jsx'
import ReplicationLog from './ReplicationLog.jsx'

export default function RightPanel({ mobileOpen, onClose }) {
  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/60 z-30 xl:hidden" onClick={onClose} />
      )}
      <aside
        className={`fixed inset-y-0 right-0 z-40 w-[320px] transform transition-transform duration-300 ease-out
        bg-base-950 xl:bg-transparent xl:static xl:z-auto xl:translate-x-0
        flex flex-col shrink-0 h-full p-4 gap-4
        ${mobileOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex items-center justify-between xl:hidden">
          <span className="text-sm font-semibold text-white">Detail Jaringan</span>
          <button onClick={onClose} className="icon-btn w-8 h-8">
            <X size={15} />
          </button>
        </div>
        <ActiveUsers />
        <ReplicationLog />
      </aside>
    </>
  )
}
