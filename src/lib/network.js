// ---------------------------------------------------------------------------
// Terchat — simulated distributed-network primitives
// ---------------------------------------------------------------------------

export const BUS_CHANNEL = 'terchat-bus'

export const NODES = [
  { id: 'jakarta', label: 'Node-Jakarta', accent: 'cyan' },
  { id: 'singapore', label: 'Node-Singapore', accent: 'emerald' },
  { id: 'tokyo', label: 'Node-Tokyo', accent: 'violet' },
]

export const CHANNELS = [
  { id: 'general', label: '#general' },
  { id: 'tech-talk', label: '#tech-talk' },
]

export const ACCENT_CLASSES = {
  cyan: {
    dot: 'bg-cyan-400',
    text: 'text-cyan-400',
    border: 'border-cyan-400/40',
    bg: 'bg-cyan-400/10',
    glow: 'shadow-glow-cyan',
    ring: 'ring-cyan-400/40',
  },
  emerald: {
    dot: 'bg-emerald-400',
    text: 'text-emerald-400',
    border: 'border-emerald-400/40',
    bg: 'bg-emerald-400/10',
    glow: 'shadow-glow-emerald',
    ring: 'ring-emerald-400/40',
  },
  violet: {
    dot: 'bg-violet-400',
    text: 'text-violet-400',
    border: 'border-violet-400/40',
    bg: 'bg-violet-400/10',
    glow: 'shadow-glow-violet',
    ring: 'ring-violet-400/40',
  },
}

export function nodeById(id) {
  return NODES.find((n) => n.id === id) ?? NODES[0]
}

// Base one-way latency (ms) between node pairs — a rough, illustrative
// approximation of real inter-city network RTT, halved for a "hop" feel.
const BASE_LATENCY = {
  'jakarta:jakarta': [2, 6],
  'singapore:singapore': [2, 6],
  'tokyo:tokyo': [2, 6],
  'jakarta:singapore': [18, 34],
  'jakarta:tokyo': [85, 130],
  'singapore:tokyo': [60, 95],
}

export function getLatency(nodeA, nodeB) {
  const key = [nodeA, nodeB].sort().join(':')
  const [min, max] = BASE_LATENCY[key] ?? [40, 80]
  return Math.round(min + Math.random() * (max - min))
}

export function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export function formatTime(ts) {
  const d = new Date(ts)
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

// Produces an IPFS-style content identifier from the actual file bytes so
// the same file always yields the same simulated hash.
export async function simulateIpfsHash(file) {
  try {
    const buf = await file.arrayBuffer()
    const digest = await crypto.subtle.digest('SHA-256', buf)
    const hex = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
    return 'Qm' + hex.slice(0, 44)
  } catch {
    return 'Qm' + generateId().replace(/-/g, '').slice(0, 44)
  }
}

export function formatBytes(bytes) {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`
}

export const EMOJIS = [
  '😀', '😂', '😍', '🤔', '😎', '😢', '😡', '👍', '👎', '🙏',
  '🔥', '🎉', '✅', '❌', '⚡', '💡', '🚀', '🐛', '📦', '🔒',
  '🌐', '🛰️', '💾', '🔁', '👀', '🙌', '😴', '🤝', '📡', '⏳',
]
