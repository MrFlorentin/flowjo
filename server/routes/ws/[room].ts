import {
  getRoom,
  createRoom,
  addPlayerToRoom,
  addAiToRoom,
  removePlayer,
  setPlayerReady,
  broadcastToRoom,
  sendToPlayer,
  updatePlayerTheme,
} from '../../utils/rooms'
import { createInitialState, applyAction } from '../../../app/utils/skyjo/engine'
import { computeAiAction } from '../../../app/utils/skyjo/ai'
import type { WsClientMessage, WsServerMessage, Player, GameAction } from '../../../app/utils/skyjo/types'

export default defineWebSocketHandler({
  // Connexion WebSocket établie
  open(peer) {
    // Le peer sera associé à un joueur lors du message 'join'
    ;(peer as any)._roomCode = null
    ;(peer as any)._playerId = null
  },

  // Message reçu
  message(peer, rawMsg) {
    let msg: WsClientMessage
    try {
      msg = JSON.parse(rawMsg.text()) as WsClientMessage
    } catch {
      peer.send(
        JSON.stringify({ type: 'error', message: 'Message invalide.' } satisfies WsServerMessage),
      )
      return
    }

    if (msg.type === 'ping') {
      peer.send(JSON.stringify({ type: 'pong' } satisfies WsServerMessage))
      return
    }

    handleMessage(peer, msg)
  },

  // Fermeture
  close(peer) {
    const roomCode = (peer as any)._roomCode as string | null
    const playerId = (peer as any)._playerId as string | null
    if (!roomCode || !playerId) return

    const serverRoom = getRoom(roomCode)
    if (!serverRoom) return

    // Retirer la connexion
    const peers = serverRoom.connections.get(playerId)
    if (peers) {
      peers.delete(peer)
      if (peers.size === 0 && serverRoom.room.status === 'waiting') {
        removePlayer(serverRoom, playerId)
        broadcastToRoom(serverRoom, {
          type: 'room-update',
          room: serverRoom.room,
        } satisfies WsServerMessage)
      }
    }
  },
})

// ──────────────────────────────────────────────
//  Dispatcher
// ──────────────────────────────────────────────

function handleMessage(peer: any, msg: WsClientMessage) {
  switch (msg.type) {
    case 'join':
      handleJoin(peer, msg.roomCode, msg.playerId, msg.playerName, msg.cardTheme)
      break
    case 'leave':
      handleLeave(peer, msg.roomCode, msg.playerId)
      break
    case 'ready':
      handleReady(msg.roomCode, msg.playerId)
      break
    case 'start-game':
      handleStartGame(peer, msg.roomCode, msg.playerId)
      break
    case 'game-action':
      handleGameAction(msg.roomCode, msg.action)
      break
    case 'add-ai':
      handleAddAi(msg.roomCode, msg.hostId, msg.difficulty)
      break
    case 'set-theme':
      handleSetTheme(msg.roomCode, msg.playerId, msg.cardTheme)
      break
    case 'chat':
      handleChat(msg.roomCode, msg.playerId, msg.message)
      break
  }
}

// ──────────────────────────────────────────────
//  Handlers
// ──────────────────────────────────────────────

function handleJoin(
  peer: any,
  roomCode: string,
  playerId: string,
  playerName: string,
  cardTheme?: string,
) {
  const serverRoom = getRoom(roomCode)
  if (!serverRoom) {
    peer.send(
      JSON.stringify({ type: 'error', message: 'Salle introuvable.' } satisfies WsServerMessage),
    )
    return
  }

  // Enregistrer la connexion
  ;(peer as any)._roomCode = roomCode
  ;(peer as any)._playerId = playerId

  if (!serverRoom.connections.has(playerId)) {
    serverRoom.connections.set(playerId, new Set())
  }
  serverRoom.connections.get(playerId)!.add(peer)

  // Ajouter le joueur si nouveau
  const existing = serverRoom.room.players.find((p: any) => p.id === playerId)
  if (!existing) {
    const added = addPlayerToRoom(serverRoom, playerId, playerName, cardTheme)
    if (!added) {
      peer.send(
        JSON.stringify({
          type: 'error',
          message: 'Salle pleine ou partie en cours.',
        } satisfies WsServerMessage),
      )
      return
    }
  } else if (cardTheme) {
    // Mettre à jour le thème si le joueur rejoint une salle où il était déjà
    updatePlayerTheme(serverRoom, playerId, cardTheme)
  }

  // Envoyer l'état actuel au nouveau joueur
  peer.send(
    JSON.stringify({ type: 'room-update', room: serverRoom.room } satisfies WsServerMessage),
  )
  if (serverRoom.gameState) {
    peer.send(
      JSON.stringify({ type: 'game-state', state: serverRoom.gameState } satisfies WsServerMessage),
    )
  }

  // Broadcaster la mise à jour aux autres
  broadcastToRoom(serverRoom, {
    type: 'room-update',
    room: serverRoom.room,
  } satisfies WsServerMessage)
}

function handleLeave(peer: any, roomCode: string, playerId: string) {
  const serverRoom = getRoom(roomCode)
  if (!serverRoom) return
  removePlayer(serverRoom, playerId)
  broadcastToRoom(serverRoom, {
    type: 'room-update',
    room: serverRoom.room,
  } satisfies WsServerMessage)
}

function handleReady(roomCode: string, playerId: string) {
  const serverRoom = getRoom(roomCode)
  if (!serverRoom) return
  setPlayerReady(serverRoom, playerId)
  broadcastToRoom(serverRoom, {
    type: 'room-update',
    room: serverRoom.room,
  } satisfies WsServerMessage)
}

function handleStartGame(peer: any, roomCode: string, hostId: string) {
  const serverRoom = getRoom(roomCode)
  if (!serverRoom) {
    peer.send(
      JSON.stringify({ type: 'error', message: 'Salle introuvable.' } satisfies WsServerMessage),
    )
    return
  }
  if (serverRoom.room.hostId !== hostId) {
    peer.send(
      JSON.stringify({
        type: 'error',
        message: "Seul l'hôte peut lancer la partie.",
      } satisfies WsServerMessage),
    )
    return
  }
  if (serverRoom.room.players.length < 2) {
    peer.send(
      JSON.stringify({
        type: 'error',
        message: 'Il faut au moins 2 joueurs.',
      } satisfies WsServerMessage),
    )
    return
  }

  const players: Pick<Player, 'id' | 'name' | 'isAI' | 'aiDifficulty' | 'cardTheme'>[] =
    serverRoom.room.players.map((p: any) => ({
      id: p.id,
      name: p.name,
      isAI: p.isAI,
      aiDifficulty: p.aiDifficulty,
      cardTheme: p.cardTheme,
    }))

  serverRoom.gameState = createInitialState(
    roomCode,
    players,
    serverRoom.room.settings.maxScore,
    serverRoom.room.settings.mode,
  )
  serverRoom.room.status = 'in-game'

  broadcastToRoom(serverRoom, {
    type: 'game-state',
    state: serverRoom.gameState,
  } satisfies WsServerMessage)

  // Si le premier joueur est une IA, lancer la boucle IA
  scheduleAiIfNeeded(serverRoom)
}

function handleGameAction(
  roomCode: string,
  action: GameAction,
) {
  const serverRoom = getRoom(roomCode)
  if (!serverRoom?.gameState) return

  serverRoom.gameState = applyAction(serverRoom.gameState, action)
  broadcastToRoom(serverRoom, {
    type: 'game-action-ack',
    action,
    state: serverRoom.gameState,
  } satisfies WsServerMessage)

  scheduleAiIfNeeded(serverRoom)
}

function handleAddAi(roomCode: string, hostId: string, difficulty: 'easy' | 'medium' | 'hard') {
  const serverRoom = getRoom(roomCode)
  if (!serverRoom) return
  if (serverRoom.room.hostId !== hostId) return
  addAiToRoom(serverRoom, difficulty)
  broadcastToRoom(serverRoom, {
    type: 'room-update',
    room: serverRoom.room,
  } satisfies WsServerMessage)
}

function handleSetTheme(roomCode: string, playerId: string, cardTheme: string) {
  const serverRoom = getRoom(roomCode)
  if (!serverRoom) return
  updatePlayerTheme(serverRoom, playerId, cardTheme)
  broadcastToRoom(serverRoom, {
    type: 'room-update',
    room: serverRoom.room,
  } satisfies WsServerMessage)
}

function handleChat(roomCode: string, playerId: string, message: string) {
  const serverRoom = getRoom(roomCode)
  if (!serverRoom) return
  const player = serverRoom.room.players.find((p: any) => p.id === playerId)
  if (!player) return
  // Limite longueur et filtre les blancs
  const trimmed = String(message).trim().slice(0, 120)
  if (!trimmed) return
  broadcastToRoom(serverRoom, {
    type: 'chat-message',
    playerId,
    playerName: player.name,
    message: trimmed,
  } satisfies WsServerMessage)
}

// ──────────────────────────────────────────────
//  IA serveur
// ──────────────────────────────────────────────

function scheduleAiIfNeeded(serverRoom: { room: any; gameState: any; connections: any }) {
  const state = serverRoom.gameState
  if (!state) return
  if (state.phase !== 'playing' && state.phase !== 'last-round' && state.phase !== 'initial-flip')
    return

  const cp = state.players[state.currentPlayerIndex]
  if (!cp?.isAI) return

  const delay = cp.aiDifficulty === 'easy' ? 700 : cp.aiDifficulty === 'hard' ? 1800 : 1200
  setTimeout(() => {
    if (!serverRoom.gameState) return
    const action = computeAiAction(serverRoom.gameState)
    serverRoom.gameState = applyAction(serverRoom.gameState, action)
    broadcastToRoom(serverRoom, {
      type: 'game-action-ack',
      action,
      state: serverRoom.gameState,
    } satisfies WsServerMessage)
    scheduleAiIfNeeded(serverRoom)
  }, delay)
}
