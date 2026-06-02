// @ts-nocheck
import type { GameState, GameAction, Card, Player, GameMode } from './types'
import { createDeck, shuffle, columnsToRemove, allFaceUp, handScore } from './deck'

// ──────────────────────────────────────────────
//  Initialisation
// ──────────────────────────────────────────────

export function createInitialState(
  gameId: string,
  players: Pick<Player, 'id' | 'name' | 'isAI' | 'aiDifficulty' | 'cardTheme'>[],
  maxScore = 100,
  mode: GameMode = 'classic',
): GameState {
  const deck = shuffle(createDeck(mode))

  // Distribuer 12 cartes à chaque joueur
  const gamePlayers: Player[] = players.map((p) => {
    const hand: Card[] = []
    for (let i = 0; i < 12; i++) {
      hand.push(deck.pop()!)
    }
    return {
      ...p,
      hand,
      roundScore: 0,
      totalScore: 0,
      hasFinishedRound: false,
    }
  })

  // Première carte de la défausse
  const firstDiscard = deck.pop()!
  firstDiscard.faceUp = true

  return {
    gameId,
    phase: 'initial-flip',
    players: gamePlayers,
    deck,
    discardPile: [firstDiscard],
    currentPlayerIndex: 0,
    roundTriggerPlayerId: null,
    lastRoundRemainingPlayerIds: [],
    drawnCard: null,
    drawnFrom: null,
    round: 1,
    maxScore,
    initialFlipsDone: Object.fromEntries(players.map((p) => [p.id, 0])),
    mode,
  }
}

// ──────────────────────────────────────────────
//  Application d'une action
// ──────────────────────────────────────────────

/** Applique une action et retourne le nouvel état (immutable). */
export function applyAction(state: GameState, action: GameAction): GameState {
  // deep clone léger via JSON (suffisant pour cet usage)
  let s: GameState = JSON.parse(JSON.stringify(state))

  switch (action.type) {
    case 'initial-flip':
      s = applyInitialFlip(s, action.playerId, action.cardIndex)
      break
    case 'draw-from-deck':
      s = applyDrawFromDeck(s, action.playerId)
      break
    case 'draw-from-discard':
      s = applyDrawFromDiscard(s, action.playerId)
      break
    case 'swap-card':
      s = applySwapCard(s, action.playerId, action.cardIndex)
      break
    case 'discard-drawn-flip':
      s = applyDiscardAndFlip(s, action.playerId, action.cardIndex)
      break
  }

  return s
}

// ──────────────────────────────────────────────
//  Handlers internes
// ──────────────────────────────────────────────

function applyInitialFlip(s: GameState, playerId: string, cardIndex: number): GameState {
  const player = s.players.find((p) => p.id === playerId)
  if (!player) return s
  if (s.initialFlipsDone[playerId] >= 2) return s

  const card = player.hand[cardIndex]
  if (!card || card.faceUp) return s

  card.faceUp = true
  s.initialFlipsDone[playerId] = (s.initialFlipsDone[playerId] ?? 0) + 1

  // Vérifier si tous les joueurs ont retourné 2 cartes
  const allReady = s.players.every((p) => (s.initialFlipsDone[p.id] ?? 0) >= 2)
  if (allReady) {
    s.phase = 'playing'
    // Le joueur avec la valeur visible la plus haute commence
    s.currentPlayerIndex = playerWithHighestVisible(s.players)
  }

  return s
}

function playerWithHighestVisible(players: Player[]): number {
  let maxScore = -Infinity
  let maxIdx = 0
  players.forEach((p, i) => {
    const score = handScore(p.hand)
    if (score > maxScore) {
      maxScore = score
      maxIdx = i
    }
  })
  return maxIdx
}

function applyDrawFromDeck(s: GameState, playerId: string): GameState {
  if (!isCurrentPlayer(s, playerId)) return s
  if (s.drawnCard) return s // déjà une carte en main

  // Recharger le deck depuis la défausse si vide
  if (s.deck.length === 0) {
    const topDiscard = s.discardPile.pop()!
    s.deck = shuffle(s.discardPile)
    s.deck.forEach((c) => {
      c.faceUp = false
    })
    s.discardPile = [topDiscard]
  }

  const card = s.deck.pop()!
  card.faceUp = true
  s.drawnCard = card
  s.drawnFrom = 'deck'

  return s
}

function applyDrawFromDiscard(s: GameState, playerId: string): GameState {
  if (!isCurrentPlayer(s, playerId)) return s
  if (s.drawnCard) return s
  if (s.discardPile.length === 0) return s

  // Ignorer les éventuels placeholders supprimés en haut de pile (défense contre l'ancien bug)
  while (s.discardPile.length > 0 && (s.discardPile.at(-1) as any)?.removed) {
    s.discardPile.pop()
  }
  if (s.discardPile.length === 0) return s

  const card = s.discardPile.pop()!
  card.faceUp = true
  s.drawnCard = card
  s.drawnFrom = 'discard'

  return s
}

function applySwapCard(s: GameState, playerId: string, cardIndex: number): GameState {
  if (!isCurrentPlayer(s, playerId)) return s
  if (!s.drawnCard) return s

  const player = s.players.find((p) => p.id === playerId)!
  const oldCard = player.hand[cardIndex]
  if (!oldCard) return s

  // Déposer l'ancienne carte sur la défausse
  oldCard.faceUp = true
  s.discardPile.push(oldCard)

  // Placer la nouvelle carte dans la main
  s.drawnCard.faceUp = true
  player.hand[cardIndex] = s.drawnCard
  s.drawnCard = null
  s.drawnFrom = null

  // Supprimer les colonnes complètes
  s = removeCompletedColumns(s, playerId)

  // Vérifier si ce joueur a tout retourné
  s = checkRoundEnd(s, playerId)

  if (s.phase === 'playing' || s.phase === 'last-round') {
    s = advanceTurn(s)
  }

  return s
}

function applyDiscardAndFlip(s: GameState, playerId: string, cardIndex: number): GameState {
  if (!isCurrentPlayer(s, playerId)) return s
  if (!s.drawnCard || s.drawnFrom !== 'deck') return s // seulement depuis le deck

  const player = s.players.find((p) => p.id === playerId)!
  const card = player.hand[cardIndex]
  if (!card || card.faceUp) return s // doit être face cachée

  // Défausser la carte piochée
  s.discardPile.push(s.drawnCard)
  s.drawnCard = null
  s.drawnFrom = null

  // Retourner la carte de la main
  card.faceUp = true

  // Supprimer les colonnes complètes
  s = removeCompletedColumns(s, playerId)

  // Vérifier fin de manche
  s = checkRoundEnd(s, playerId)

  if (s.phase === 'playing' || s.phase === 'last-round') {
    s = advanceTurn(s)
  }

  return s
}

// ──────────────────────────────────────────────
//  Logique fin de tour / manche / partie
// ──────────────────────────────────────────────

function removeCompletedColumns(s: GameState, playerId: string): GameState {
  const player = s.players.find((p) => p.id === playerId)!
  const toRemove = columnsToRemove(player.hand)
  if (toRemove.length > 0) {
    for (const indices of toRemove) {
      for (const idx of indices) {
        const card = player.hand[idx]
        card.faceUp = true
        s.discardPile.push({ ...card })
      }
      // Remplacer par des "slots vides" – on utilise une carte spéciale id=-1
      // En pratique on garde la main à 12 éléments mais on marque supprimées
      for (const idx of indices) {
        player.hand[idx] = { id: -(idx + 1), value: 0, faceUp: true } as Card & { removed: true }
      }
    }
    // Marquer les cartes supprimées différemment
    for (const indices of toRemove) {
      for (const idx of indices) {
        ;(player.hand[idx] as any).removed = true
      }
    }
  }
  return s
}

function checkRoundEnd(s: GameState, playerId: string): GameState {
  const player = s.players.find((p) => p.id === playerId)!

  // Un joueur a fini si toutes ses cartes non-supprimées sont face up
  const nonRemoved = player.hand.filter((c) => !(c as any).removed)
  if (nonRemoved.every((c) => c.faceUp) && !player.hasFinishedRound) {
    player.hasFinishedRound = true

    if (s.phase === 'playing') {
      // Premier joueur à terminer → dernier tour pour les autres
      s.phase = 'last-round'
      s.roundTriggerPlayerId = playerId
      s.lastRoundRemainingPlayerIds = s.players.filter((p) => p.id !== playerId).map((p) => p.id)
    }
  }

  // Si dernier tour ET plus personne n'a à jouer → phase scoring
  if (s.phase === 'last-round' && s.lastRoundRemainingPlayerIds.length === 0) {
    s = finalizeRound(s)
  }

  return s
}

function advanceTurn(s: GameState): GameState {
  if (s.phase === 'last-round') {
    // Retirer le joueur courant de la liste des "joueurs restants"
    s.lastRoundRemainingPlayerIds = s.lastRoundRemainingPlayerIds.filter(
      (id) => id !== s.players[s.currentPlayerIndex].id,
    )
    if (s.lastRoundRemainingPlayerIds.length === 0) {
      s = finalizeRound(s)
      return s
    }
  }

  // Passer au joueur suivant (circulaire)
  let next = (s.currentPlayerIndex + 1) % s.players.length
  // Sauter les joueurs ayant terminé en phase last-round
  if (s.phase === 'last-round') {
    let tries = 0
    while (
      !s.lastRoundRemainingPlayerIds.includes(s.players[next].id) &&
      tries < s.players.length
    ) {
      next = (next + 1) % s.players.length
      tries++
    }
  }
  s.currentPlayerIndex = next

  return s
}

function finalizeRound(s: GameState): GameState {
  // En mode joker-maudit : révéler les valeurs des jokers avant de calculer les scores
  if (s.mode === 'joker-maudit') {
    s.players.forEach((p) => {
      p.hand.forEach((c) => {
        if (c.isJoker && c.jokerFinalValue !== undefined) {
          c.value = c.jokerFinalValue
        }
      })
    })
  }

  // Révéler toutes les cartes
  s.players.forEach((p) =>
    p.hand.forEach((c) => {
      c.faceUp = true
    }),
  )

  // Calculer les scores de la manche
  s.players.forEach((p) => {
    const nonRemoved = p.hand.filter((c) => !(c as any).removed)
    p.roundScore = nonRemoved.reduce((acc, c) => acc + c.value, 0)
  })

  // Doubler le score du déclencheur s'il n'a pas le score le plus bas
  if (s.roundTriggerPlayerId) {
    const trigger = s.players.find((p) => p.id === s.roundTriggerPlayerId)!
    const minScore = Math.min(...s.players.map((p) => p.roundScore))
    if (trigger.roundScore > minScore) {
      trigger.roundScore *= 2
    }
  }

  // Ajouter au score total
  s.players.forEach((p) => {
    p.totalScore += p.roundScore
  })

  s.phase = 'scoring'

  // Vérifier si la partie est terminée
  const gameOver = s.players.some((p) => p.totalScore >= s.maxScore)
  if (gameOver) {
    s.phase = 'ended'
  }

  return s
}

// ──────────────────────────────────────────────
//  Helpers
// ──────────────────────────────────────────────

function isCurrentPlayer(s: GameState, playerId: string): boolean {
  return s.players[s.currentPlayerIndex]?.id === playerId
}

/** Commence une nouvelle manche (réinitialise les mains, garde les scores). */
export function startNewRound(state: GameState): GameState {
  const deck = shuffle(createDeck(state.mode))

  const players: Player[] = state.players.map((p) => {
    const hand: Card[] = []
    for (let i = 0; i < 12; i++) {
      hand.push(deck.pop()!)
    }
    return {
      ...p,
      hand,
      roundScore: 0,
      hasFinishedRound: false,
    }
  })

  const firstDiscard = deck.pop()!
  firstDiscard.faceUp = true

  return {
    ...state,
    phase: 'initial-flip',
    players,
    deck,
    discardPile: [firstDiscard],
    drawnCard: null,
    drawnFrom: null,
    roundTriggerPlayerId: null,
    lastRoundRemainingPlayerIds: [],
    round: state.round + 1,
    initialFlipsDone: Object.fromEntries(state.players.map((p) => [p.id, 0])),
  }
}

/** Retourne le joueur gagnant (score total le plus bas) en fin de partie. */
export function getWinner(state: GameState): Player | null {
  if (state.phase !== 'ended') return null
  return state.players.reduce((best, p) => (p.totalScore < best.totalScore ? p : best))
}
