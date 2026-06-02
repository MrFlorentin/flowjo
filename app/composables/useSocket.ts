import type { WsClientMessage, WsServerMessage } from '~/utils/skyjo/types'
import { useGameStore } from '~/stores/game'
import { useRoomStore } from '~/stores/room'
import { getLocalTheme, saveLocalTheme } from '~/utils/themes'
import type { CardTheme } from '~/utils/skyjo/types'

/**
 * Composable WebSocket pour le multijoueur réseau.
 * Utilise les routes Nitro WebSocket côté serveur.
 */
export function useSocket() {
  const gameStore = useGameStore()
  const roomStore = useRoomStore()
  const config = useRuntimeConfig()

  let ws: WebSocket | null = null
  let pingInterval: ReturnType<typeof setInterval> | null = null
  let reconnectTimeout: ReturnType<typeof setTimeout> | null = null
  let reconnectAttempts = 0
  const MAX_RECONNECT = 5

  const isConnected = ref(false)
  const isReconnecting = ref(false)

  const chatMessages = ref<
    Array<{ id: number; playerId: string; playerName: string; message: string }>
  >([])
  let chatMsgId = 0

  function getWsUrl(roomCode: string): string {
    if (config.public.wsUrl) return `${config.public.wsUrl}/${roomCode}`
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    return `${proto}//${window.location.host}/ws/${roomCode}`
  }

  function connect(roomCode: string) {
    if (ws?.readyState === WebSocket.OPEN) return

    roomStore.isConnecting = true
    roomStore.connectionError = null

    ws = new WebSocket(getWsUrl(roomCode))

    ws.onopen = () => {
      isConnected.value = true
      isReconnecting.value = false
      reconnectAttempts = 0
      roomStore.isConnecting = false

      // Envoyer le join immédiatement
      send({
        type: 'join',
        roomCode,
        playerName: roomStore.localPlayerName,
        playerId: roomStore.localPlayerId,
        cardTheme: getLocalTheme(),
      })

      // Ping keepalive toutes les 25s
      pingInterval = setInterval(() => send({ type: 'ping' }), 25_000)
    }

    ws.onmessage = (event: MessageEvent) => {
      try {
        const msg: WsServerMessage = JSON.parse(event.data as string)
        handleMessage(msg)
      } catch {
        console.error('[WS] message invalide', event.data)
      }
    }

    ws.onerror = () => {
      roomStore.connectionError = 'Erreur de connexion au serveur.'
    }

    ws.onclose = () => {
      isConnected.value = false
      roomStore.isConnecting = false
      if (pingInterval) clearInterval(pingInterval)
      attemptReconnect(roomCode)
    }
  }

  function attemptReconnect(roomCode: string) {
    if (reconnectAttempts >= MAX_RECONNECT) {
      roomStore.connectionError = 'Impossible de se reconnecter au serveur.'
      return
    }
    isReconnecting.value = true
    reconnectAttempts++
    const delay = Math.min(1000 * 2 ** reconnectAttempts, 30_000)
    reconnectTimeout = setTimeout(() => connect(roomCode), delay)
  }

  function disconnect() {
    if (reconnectTimeout) clearTimeout(reconnectTimeout)
    if (pingInterval) clearInterval(pingInterval)
    reconnectAttempts = MAX_RECONNECT // Stop reconnect
    ws?.close()
    ws = null
    isConnected.value = false
    isReconnecting.value = false
  }

  function send(msg: WsClientMessage) {
    if (ws?.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg))
    }
  }

  function handleMessage(msg: WsServerMessage) {
    switch (msg.type) {
      case 'room-update':
        roomStore.setRoom(msg.room)
        break
      case 'game-state':
        gameStore.setRemoteState(msg.state)
        if (!gameStore.localPlayerId) {
          gameStore.localPlayerId = roomStore.localPlayerId
        }
        break
      case 'game-action-ack':
        gameStore.setRemoteState(msg.state)
        break
      case 'chat-message':
        chatMessages.value = [
          ...chatMessages.value.slice(-49),
          {
            id: chatMsgId++,
            playerId: msg.playerId,
            playerName: msg.playerName,
            message: msg.message,
          },
        ]
        break
      case 'error':
        roomStore.connectionError = msg.message
        break
      case 'pong':
        break
    }
  }

  function updateTheme(roomCode: string, theme: CardTheme) {
    saveLocalTheme(theme)
    send({ type: 'set-theme', roomCode, playerId: roomStore.localPlayerId, cardTheme: theme })
  }

  function sendChat(roomCode: string, message: string) {
    send({ type: 'chat', roomCode, playerId: roomStore.localPlayerId, message })
  }

  // Nettoyage auto à la destruction du composant
  onUnmounted(() => disconnect())

  return {
    isConnected,
    isReconnecting,
    chatMessages,
    connect,
    disconnect,
    send,
    updateTheme,
    sendChat,
  }
}
