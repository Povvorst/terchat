import React from 'react'
import { EMOJIS } from '../lib/network.js'

export default function EmojiPicker({ onSelect, onClose }) {
  return (
    <div className="absolute bottom-full mb-2 left-0 glass-panel p-3 w-64 z-20 animate-fade-in-up">
      <div className="grid grid-cols-6 gap-1">
        {EMOJIS.map((emoji) => (
          <button
            key={emoji}
            onClick={() => {
              onSelect(emoji)
              onClose()
            }}
            className="text-lg rounded-lg hover:bg-white/[0.08] transition-colors duration-100 aspect-square flex items-center justify-center"
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  )
}
