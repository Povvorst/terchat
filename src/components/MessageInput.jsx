import React, { useRef, useState } from 'react'
import { Send, Smile, Paperclip, Loader2 } from 'lucide-react'
import { useChat } from '../context/ChatContext.jsx'
import EmojiPicker from './EmojiPicker.jsx'

export default function MessageInput() {
  const { sendMessage, sendFile, isOnline } = useChat()
  const [text, setText] = useState('')
  const [showEmoji, setShowEmoji] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return
    sendMessage({ content: trimmed, type: 'text' })
    setText('')
  }

  async function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      await sendFile(file)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  return (
    <form onSubmit={handleSubmit} className="relative flex items-center gap-2 px-4 py-3 glass-panel rounded-2xl">
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleFileChange}
      />

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={uploading}
        className="icon-btn w-9 h-9 shrink-0"
        title="Bagikan file (simulasi IPFS)"
      >
        {uploading ? <Loader2 size={17} className="animate-spin-slow" /> : <Paperclip size={17} />}
      </button>

      <div className="relative">
        <button
          type="button"
          onClick={() => setShowEmoji((v) => !v)}
          className="icon-btn w-9 h-9 shrink-0"
          title="Emoji"
        >
          <Smile size={17} />
        </button>
        {showEmoji && (
          <EmojiPicker onSelect={(e) => setText((t) => t + e)} onClose={() => setShowEmoji(false)} />
        )}
      </div>

      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={isOnline ? 'Tulis pesan…' : 'Offline — pesan akan diantrekan…'}
        className="flex-1 bg-transparent outline-none text-sm text-white placeholder:text-slate-500 min-w-0"
      />

      <button
        type="submit"
        disabled={!text.trim()}
        className="btn-primary w-9 h-9 rounded-xl flex items-center justify-center shrink-0 disabled:opacity-30 disabled:hover:shadow-none"
      >
        <Send size={15} />
      </button>
    </form>
  )
}
