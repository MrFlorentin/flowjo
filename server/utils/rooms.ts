import type {
  Room,
  RoomPlayer,
  RoomSettings,
  GameState,
  CardTheme,
} from '../../app/utils/skyjo/types'

const ALL_THEME_VALUES: CardTheme[] = ['flamme', 'ocean', 'foret', 'cosmos', 'soleil']

// ──────────────────────────────────────────────
//  Stockage en mémoire (remplacer par Redis/DB en production)
// ──────────────────────────────────────────────

export interface ServerRoom {
  room: Room
  gameState: GameState | null
  /** Map playerId → Set<Peer> */
  connections: Map<string, Set<any>>
}

const rooms = new Map<string, ServerRoom>()

// ──────────────────────────────────────────────
//  Gestion des salles
// ──────────────────────────────────────────────

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  let code: string
  do {
    code = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  } while (rooms.has(code))
  return code
}

export function createRoom(
  code: string,
  hostId: string,
  hostName: string,
  settings: RoomSettings,
): ServerRoom {
  const host: RoomPlayer = {
    id: hostId,
    name: sanitizeName(hostName),
    isHost: true,
    isReady: true,
    isAI: false,
    cardTheme: 'flamme',
  }
  const room: Room = {
    code,
    hostId,
    players: [host],
    status: 'waiting',
    settings,
  }
  const serverRoom: ServerRoom = {
    room,
    gameState: null,
    connections: new Map(),
  }
  rooms.set(code, serverRoom)
  return serverRoom
}

export function getRoom(code: string): ServerRoom | undefined {
  return rooms.get(code)
}

export function deleteRoom(code: string) {
  rooms.delete(code)
}

export function addPlayerToRoom(
  serverRoom: ServerRoom,
  playerId: string,
  playerName: string,
  cardTheme?: string,
): RoomPlayer | null {
  const { room } = serverRoom
  if (room.status !== 'waiting') return null
  if (room.players.length >= room.settings.maxPlayers) return null
  if (room.players.find((p) => p.id === playerId)) return null // déjà présent

  const validTheme =
    cardTheme && (ALL_THEME_VALUES as string[]).includes(cardTheme)
      ? (cardTheme as CardTheme)
      : 'flamme'

  const player: RoomPlayer = {
    id: playerId,
    name: sanitizeName(playerName),
    isHost: false,
    isReady: false,
    isAI: false,
    cardTheme: validTheme,
  }
  room.players.push(player)
  return player
}

export function addAiToRoom(
  serverRoom: ServerRoom,
  difficulty: 'easy' | 'medium' | 'hard',
): RoomPlayer | null {
  const { room } = serverRoom
  if (room.players.length >= room.settings.maxPlayers) return null
  const aiIndex = room.players.filter((p) => p.isAI).length + 1
  // Auto-assign AI theme: cycle through themes avoiding any already used by humans
  const usedThemes = new Set(room.players.filter((p) => !p.isAI).map((p) => p.cardTheme))
  const aiThemePool = [...ALL_THEME_VALUES.filter((t) => !usedThemes.has(t)), ...ALL_THEME_VALUES]
  const aiTheme = aiThemePool[(aiIndex - 1) % aiThemePool.length]
  const ai: RoomPlayer = {
    id: `ai-${Date.now()}-${aiIndex}`,
    name: `IA ${aiIndex}`,
    isHost: false,
    isReady: true,
    isAI: true,
    aiDifficulty: difficulty,
    cardTheme: aiTheme,
  }
  room.players.push(ai)
  return ai
}

export function updatePlayerTheme(serverRoom: ServerRoom, playerId: string, cardTheme: string) {
  const player = serverRoom.room.players.find((p) => p.id === playerId)
  if (player && (ALL_THEME_VALUES as string[]).includes(cardTheme)) {
    player.cardTheme = cardTheme as CardTheme
  }
}

export function removePlayer(serverRoom: ServerRoom, playerId: string) {
  serverRoom.room.players = serverRoom.room.players.filter((p) => p.id !== playerId)
  serverRoom.connections.delete(playerId)

  // Supprimer la salle si vide
  if (serverRoom.room.players.filter((p) => !p.isAI).length === 0) {
    deleteRoom(serverRoom.room.code)
    return
  }

  // Transférer le rôle d'hôte si nécessaire
  if (!serverRoom.room.players.find((p) => p.id === serverRoom.room.hostId)) {
    const newHost = serverRoom.room.players.find((p) => !p.isAI)
    if (newHost) {
      newHost.isHost = true
      serverRoom.room.hostId = newHost.id
    }
  }
}

export function setPlayerReady(serverRoom: ServerRoom, playerId: string) {
  const player = serverRoom.room.players.find((p) => p.id === playerId)
  if (player) player.isReady = true
}

// ──────────────────────────────────────────────
//  Broadcast
// ──────────────────────────────────────────────

export function broadcastToRoom(serverRoom: ServerRoom, msg: unknown) {
  const raw = JSON.stringify(msg)
  serverRoom.connections.forEach((peers) => {
    peers.forEach((peer) => {
      try {
        peer.send(raw)
      } catch {
        /* connexion morte */
      }
    })
  })
}

export function sendToPlayer(serverRoom: ServerRoom, playerId: string, msg: unknown) {
  const peers = serverRoom.connections.get(playerId)
  if (!peers) return
  const raw = JSON.stringify(msg)
  peers.forEach((peer) => {
    try {
      peer.send(raw)
    } catch {
      /* mort */
    }
  })
}

// ──────────────────────────────────────────────
//  Helpers
// ──────────────────────────────────────────────

function sanitizeName(name: string): string {
  return (
    name
      .replace(/[<>&"']/g, '')
      .trim()
      .slice(0, 20) || 'Joueur'
  )
}
