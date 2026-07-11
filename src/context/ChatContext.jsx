import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { BUS_CHANNEL, NODES, generateId, getLatency, nodeById, simulateIpfsHash } from '../lib/network.js'

const ChatContext = createContext(null)

const MAX_STORED_MESSAGES = 300
const MAX_LOG_ENTRIES = 200
const STALE_PEER_MS = 12000

// ---- small persistence helpers -------------------------------------------

function readSession(key, fallback) {
  try {
    const raw = sessionStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}
function writeSession(key, value) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignore quota errors */
  }
}
function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}
function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignore quota errors */
  }
}

function mergeMessages(existing, incoming) {
  const map = new Map(existing.map((m) => [m.id, m]))
  for (const m of incoming) {
    const prev = map.get(m.id)
    if (!prev || (prev.status !== 'synced' && m.status)) map.set(m.id, { ...prev, ...m })
  }
  return Array.from(map.values())
    .sort((a, b) => a.timestamp - b.timestamp || a.lamport - b.lamport)
    .slice(-MAX_STORED_MESSAGES)
}

function shortId(id) {
  return id ? id.replace(/-/g, '').slice(0, 6) : '------'
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// ---------------------------------------------------------------------------

export function ChatProvider({ children }) {
  const [identity, setIdentity] = useState(() => readSession('terchat:identity', null))
  const [currentChannel, setCurrentChannel] = useState('general')
  const [messages, setMessages] = useState(() => readLocal('terchat:messages', []))
  const [offlineQueue, setOfflineQueue] = useState(() => readSession('terchat:offlineQueue', []))
  const [isOnline, setIsOnline] = useState(() => readSession('terchat:isOnline', true))
  const [reconciling, setReconciling] = useState(false)
  const [lamport, setLamport] = useState(() => readSession('terchat:lamport', 0))
  const [presence, setPresence] = useState({})
  const [replicationLog, setReplicationLog] = useState(() => readSession('terchat:replog', []))

  const channelRef = useRef(null)
  const identityRef = useRef(identity)
  const isOnlineRef = useRef(isOnline)
  const messagesRef = useRef(messages)
  const offlineQueueRef = useRef(offlineQueue)
  const lamportRef = useRef(lamport)

  useEffect(() => { identityRef.current = identity }, [identity])
  useEffect(() => { isOnlineRef.current = isOnline; writeSession('terchat:isOnline', isOnline) }, [isOnline])
  useEffect(() => { messagesRef.current = messages; writeLocal('terchat:messages', messages) }, [messages])
  useEffect(() => { offlineQueueRef.current = offlineQueue; writeSession('terchat:offlineQueue', offlineQueue) }, [offlineQueue])
  useEffect(() => { lamportRef.current = lamport; writeSession('terchat:lamport', lamport) }, [lamport])
  useEffect(() => {
    writeSession('terchat:replog', replicationLog.slice(-MAX_LOG_ENTRIES))
  }, [replicationLog])

  const addLog = useCallback((text, kind = 'info') => {
    setReplicationLog((prev) =>
      [...prev, { id: generateId(), ts: Date.now(), text, kind }].slice(-MAX_LOG_ENTRIES),
    )
  }, [])

  const bumpLamport = useCallback((incoming = 0) => {
    const next = Math.max(lamportRef.current, incoming) + 1
    lamportRef.current = next
    setLamport(next)
    return next
  }, [])

  // ---- login / node switching --------------------------------------------

  const login = useCallback((username, nodeId) => {
    const newIdentity = { clientId: generateId(), username: username.trim().slice(0, 24), node: nodeId }
    writeSession('terchat:identity', newIdentity)
    setIdentity(newIdentity)
  }, [])

  const logout = useCallback(() => {
    try { sessionStorage.clear() } catch { /* ignore */ }
    setIdentity(null)
    setMessages([])
    setOfflineQueue([])
    setReplicationLog([])
    setLamport(0)
  }, [])

  const switchNode = useCallback((nodeId) => {
    setIdentity((prev) => {
      if (!prev) return prev
      const next = { ...prev, node: nodeId }
      writeSession('terchat:identity', next)
      identityRef.current = next
      return next
    })
    addLog(`[Node] Berpindah ke ${nodeById(nodeId).label}`, 'node')
    channelRef.current?.postMessage({
      type: 'presence',
      kind: 'heartbeat',
      clientId: identityRef.current?.clientId,
      username: identityRef.current?.username,
      node: nodeId,
      ts: Date.now(),
    })
  }, [addLog])

  // ---- BroadcastChannel wiring --------------------------------------------

  useEffect(() => {
    if (!identity) return undefined

    const channel = new BroadcastChannel(BUS_CHANNEL)
    channelRef.current = channel

    channel.onmessage = (event) => {
      const data = event.data
      if (!data || typeof data !== 'object') return

      if (data.type === 'chat') {
        const incoming = data.message
        if (!incoming || incoming.clientId === identityRef.current?.clientId) return
        setMessages((prev) => mergeMessages(prev, [incoming]))
        bumpLamport(incoming.lamport)
        addLog(
          `[Replicated] Pesan dari ${incoming.username}@${nodeById(incoming.node).label} disinkronkan ke ${nodeById(identityRef.current.node).label}`,
          'replicate',
        )
      }

      if (data.type === 'presence' && data.clientId !== identityRef.current?.clientId) {
        if (data.kind === 'leave') {
          setPresence((prev) => {
            const next = { ...prev }
            delete next[data.clientId]
            return next
          })
        } else {
          setPresence((prev) => ({
            ...prev,
            [data.clientId]: { username: data.username, node: data.node, lastSeen: Date.now() },
          }))
        }
      }

      if (data.type === 'sync-request' && data.clientId !== identityRef.current?.clientId) {
        channel.postMessage({
          type: 'sync-response',
          to: data.clientId,
          messages: messagesRef.current,
        })
      }

      if (data.type === 'sync-response' && data.to === identityRef.current?.clientId) {
        if (Array.isArray(data.messages) && data.messages.length) {
          setMessages((prev) => mergeMessages(prev, data.messages))
          addLog(`[Sync] Menerima ${data.messages.length} riwayat pesan dari peer aktif`, 'sync')
        }
      }
    }

    channel.postMessage({
      type: 'presence',
      kind: 'join',
      clientId: identity.clientId,
      username: identity.username,
      node: identity.node,
      ts: Date.now(),
    })
    channel.postMessage({ type: 'sync-request', clientId: identity.clientId })
    addLog(`[Node] ${identity.username} bergabung sebagai node ${nodeById(identity.node).label}`, 'node')

    const heartbeatTimer = setInterval(() => {
      channel.postMessage({
        type: 'presence',
        kind: 'heartbeat',
        clientId: identityRef.current.clientId,
        username: identityRef.current.username,
        node: identityRef.current.node,
        ts: Date.now(),
      })
    }, 4000)

    const sweepTimer = setInterval(() => {
      setPresence((prev) => {
        const now = Date.now()
        const next = {}
        for (const [id, p] of Object.entries(prev)) {
          if (now - p.lastSeen <= STALE_PEER_MS) next[id] = p
        }
        return next
      })
    }, 5000)

    const handleUnload = () => {
      try {
        channel.postMessage({ type: 'presence', kind: 'leave', clientId: identityRef.current.clientId })
      } catch { /* ignore */ }
    }
    window.addEventListener('beforeunload', handleUnload)

    return () => {
      clearInterval(heartbeatTimer)
      clearInterval(sweepTimer)
      window.removeEventListener('beforeunload', handleUnload)
      try {
        channel.postMessage({ type: 'presence', kind: 'leave', clientId: identity.clientId })
      } catch { /* ignore */ }
      channel.close()
    }
  }, [identity?.clientId, addLog, bumpLamport])

  // ---- sending ------------------------------------------------------------

  const sendMessage = useCallback(({ content, type = 'text', fileMeta = null }) => {
    if (!identityRef.current) return
    if (!content && !fileMeta) return

    const lamportValue = bumpLamport()
    const msg = {
      id: generateId(),
      type,
      content,
      fileMeta,
      username: identityRef.current.username,
      node: identityRef.current.node,
      clientId: identityRef.current.clientId,
      channel: currentChannel,
      lamport: lamportValue,
      timestamp: Date.now(),
      status: isOnlineRef.current ? 'sent' : 'pending',
    }

    if (!isOnlineRef.current) {
      setOfflineQueue((prev) => [...prev, msg])
      addLog(`[Partition] Pesan ${shortId(msg.id)} dimasukkan ke antrean offline`, 'partition')
      return
    }

    setMessages((prev) => mergeMessages(prev, [msg]))

    const delay = getLatency(identityRef.current.node, identityRef.current.node)
    setTimeout(() => {
      channelRef.current?.postMessage({ type: 'chat', message: msg })
      addLog(`[Replicated] Pesan ${shortId(msg.id)} disebarkan ke jaringan (${delay}ms)`, 'replicate')
    }, delay)
  }, [currentChannel, addLog, bumpLamport])

  const sendFile = useCallback(async (file) => {
    if (!file) return
    const hash = await simulateIpfsHash(file)
    sendMessage({
      type: 'file',
      content: file.name,
      fileMeta: { name: file.name, size: file.size, hash },
    })
  }, [sendMessage])

  // ---- network partition / reconciliation ---------------------------------

  const togglePartition = useCallback(() => {
    if (isOnlineRef.current) {
      setIsOnline(false)
      addLog(`[Partition] ${nodeById(identityRef.current.node).label} terputus dari jaringan — mode offline aktif`, 'partition')
      return
    }

    setIsOnline(true)
    const queue = [...offlineQueueRef.current]
    if (queue.length === 0) {
      addLog(`[Partition] ${nodeById(identityRef.current.node).label} tersambung kembali ke jaringan`, 'partition')
      return
    }

    setReconciling(true)
    addLog(`[Sync] Memulai rekonsiliasi ${queue.length} pesan tertunda...`, 'sync')
    ;(async () => {
      for (const queued of queue) {
        const delay = 250 + getLatency(identityRef.current.node, identityRef.current.node)
        await sleep(delay)
        const synced = { ...queued, status: 'synced' }
        setMessages((prev) => mergeMessages(prev, [synced]))
        setOfflineQueue((prev) => prev.filter((m) => m.id !== queued.id))
        channelRef.current?.postMessage({ type: 'chat', message: synced })
        addLog(`[Sync] Pesan ${shortId(queued.id)} berhasil direkonsiliasi ke jaringan`, 'sync')
      }
      addLog('[Sync] Rekonsiliasi selesai — semua node kini eventually consistent', 'sync')
      setReconciling(false)
    })()
  }, [addLog])

  // ---- derived data ---------------------------------------------------------

  const activeUsers = useMemo(() => {
    const list = Object.entries(presence).map(([clientId, p]) => ({ clientId, ...p }))
    if (identity) {
      list.push({ clientId: identity.clientId, username: identity.username, node: identity.node, lastSeen: Date.now(), self: true })
    }
    return list.sort((a, b) => (a.self ? -1 : b.self ? 1 : a.username.localeCompare(b.username)))
  }, [presence, identity])

  const visibleMessages = useMemo(() => {
    const combined = mergeMessages(messages, offlineQueue)
    return combined.filter((m) => m.channel === currentChannel)
  }, [messages, offlineQueue, currentChannel])

  const value = {
    identity,
    login,
    logout,
    myNode: identity ? nodeById(identity.node) : null,
    nodes: NODES,
    switchNode,
    currentChannel,
    setCurrentChannel,
    messages: visibleMessages,
    sendMessage,
    sendFile,
    isOnline,
    togglePartition,
    reconciling,
    offlineQueueCount: offlineQueue.length,
    activeUsers,
    replicationLog,
    lamport,
  }

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}

export function useChat() {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChat must be used within a ChatProvider')
  return ctx
}
