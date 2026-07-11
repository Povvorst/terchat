import React, { useState } from 'react'
import { ChatProvider, useChat } from './context/ChatContext.jsx'
import Onboarding from './components/Onboarding.jsx'
import Sidebar from './components/Sidebar.jsx'
import ChatArea from './components/ChatArea.jsx'
import RightPanel from './components/RightPanel.jsx'

function Shell() {
  const { identity } = useChat()
  const [leftOpen, setLeftOpen] = useState(false)
  const [rightOpen, setRightOpen] = useState(false)

  if (!identity) return <Onboarding />

  return (
    <div className="h-screen w-full flex overflow-hidden">
      <Sidebar mobileOpen={leftOpen} onClose={() => setLeftOpen(false)} />
      <ChatArea onOpenLeft={() => setLeftOpen(true)} onOpenRight={() => setRightOpen(true)} />
      <RightPanel mobileOpen={rightOpen} onClose={() => setRightOpen(false)} />
    </div>
  )
}

export default function App() {
  return (
    <ChatProvider>
      <Shell />
    </ChatProvider>
  )
}
