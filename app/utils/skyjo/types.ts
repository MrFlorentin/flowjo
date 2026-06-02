// ──────────────────────────────────────────────
//  Types du jeu Skyjo
// ──────────────────────────────────────────────

export const CARD_THEMES = ['flamme', 'ocean', 'foret', 'cosmos', 'soleil'] as const
export type CardTheme = (typeof CARD_THEMES)[number]

export type CardValue = -2 | -1 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12

export type GameMode = 'classic' | 'joker-maudit'

export interface Card {
  id: number
  value: number // CardValue pour les cartes normales ; valeur finale pour les jokers après révélation
  faceUp: boolean
  isJoker?: true // Carte Joker Maudit
  jokerFinalValue?: number // Valeur pré-seedée -5..+15, copiée dans value au scoring
}

/** 12 cartes par joueur, indexées 0–11 :
 *  col: 0 1 2 3
 *  row0: 0 1 2 3
 *  row1: 4 5 6 7
 *  row2: 8 9 10 11
 */
export type Hand = Card[]

export type PlayerStatus = 'waiting' | 'ready' | 'playing' | 'finished'

export interface Player {
  id: string
  name: string
  hand: Hand
  isAI: boolean
  aiDifficulty?: 'easy' | 'medium' | 'hard'
  cardTheme?: CardTheme
  roundScore: number
  totalScore: number
  hasFinishedRound: boolean // a retourné sa dernière carte
}

export type GamePhase =
  | 'waiting' // salle d'attente
  | 'initial-flip' // chacun retourne 2 cartes
  | 'playing' // tours normaux
  | 'last-round' // un joueur a tout retourné, dernier tour des autres
  | 'scoring' // affichage des scores
  | 'ended' // partie terminée

export interface GameState {
  gameId: string
  phase: GamePhase
  players: Player[]
  deck: Card[]
  discardPile: Card[] // dernier élément = carte visible du dessus
  currentPlayerIndex: number
  roundTriggerPlayerId: string | null // joueur qui a déclenché le dernier tour
  lastRoundRemainingPlayerIds: string[] // joueurs qui n'ont pas encore joué le dernier tour
  drawnCard: Card | null // carte piochée en main, en attente d'action
  drawnFrom: 'deck' | 'discard' | null
  round: number
  maxScore: number // score à partir duquel la partie se termine (défaut 100)
  initialFlipsDone: Record<string, number> // playerId → nb de cartes retournées au début
  mode: GameMode // mode de jeu
}

// ──────────────────────────────────────────────
//  Actions de jeu
// ──────────────────────────────────────────────

export type GameAction =
  | { type: 'initial-flip'; playerId: string; cardIndex: number }
  | { type: 'draw-from-deck'; playerId: string }
  | { type: 'draw-from-discard'; playerId: string }
  | { type: 'swap-card'; playerId: string; cardIndex: number }
  | { type: 'discard-drawn-flip'; playerId: string; cardIndex: number }

// ──────────────────────────────────────────────
//  Réseau / Salon
// ──────────────────────────────────────────────

export type RoomStatus = 'waiting' | 'in-game' | 'ended'

export interface Room {
  code: string // ex: "ABCD"
  hostId: string
  players: RoomPlayer[]
  status: RoomStatus
  settings: RoomSettings
}

export interface RoomPlayer {
  id: string
  name: string
  isHost: boolean
  isReady: boolean
  isAI: boolean
  aiDifficulty?: 'easy' | 'medium' | 'hard'
  cardTheme?: CardTheme
}

export interface RoomSettings {
  maxPlayers: number // 2–8
  maxScore: number // défaut 100
  aiCount: number // 0–7
  mode: GameMode // mode de jeu (classic | joker-maudit)
}

// ──────────────────────────────────────────────
//  Messages WebSocket
// ──────────────────────────────────────────────

export type WsClientMessage =
  | { type: 'join'; roomCode: string; playerName: string; playerId: string; cardTheme?: string }
  | { type: 'leave'; roomCode: string; playerId: string }
  | { type: 'ready'; roomCode: string; playerId: string }
  | { type: 'start-game'; roomCode: string; playerId: string }
  | { type: 'game-action'; roomCode: string; action: GameAction }
  | { type: 'add-ai'; roomCode: string; hostId: string; difficulty: 'easy' | 'medium' | 'hard' }
  | { type: 'set-theme'; roomCode: string; playerId: string; cardTheme: string }
  | { type: 'chat'; roomCode: string; playerId: string; message: string }
  | { type: 'ping' }

export type WsServerMessage =
  | { type: 'room-update'; room: Room }
  | { type: 'game-state'; state: GameState }
  | { type: 'game-action-ack'; action: GameAction; state: GameState }
  | { type: 'chat-message'; playerId: string; playerName: string; message: string }
  | { type: 'error'; message: string }
  | { type: 'pong' }
