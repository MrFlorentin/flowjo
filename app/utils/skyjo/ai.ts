// @ts-nocheck
import type { GameState, GameAction, Card } from './types'
import { expectedValue, columnsToRemove, colOfIndex } from './deck'

// ──────────────────────────────────────────────
//  IA Skyjo – niveaux : easy / medium / hard
// ──────────────────────────────────────────────

/**
 * Retourne l'action optimale pour un joueur IA selon sa difficulté.
 * `aiPlayerId` est utilisé pendant initial-flip (tous les joueurs jouent en parallèle).
 */
export function computeAiAction(state: GameState, aiPlayerId?: string): GameAction {
  const player = aiPlayerId
    ? (state.players.find((p) => p.id === aiPlayerId) ?? state.players[state.currentPlayerIndex])
    : state.players[state.currentPlayerIndex]
  const difficulty = player.aiDifficulty ?? 'medium'

  // Phase initiale : retourner 2 cartes
  if (state.phase === 'initial-flip') {
    return initialFlipAction(state, player.id, difficulty)
  }

  // Phase normale : l'IA a peut-être déjà une carte en main
  if (state.drawnCard) {
    return decideAfterDraw(state, player.id, difficulty)
  } else {
    return decideDrawSource(state, player.id, difficulty)
  }
}

// ──────────────────────────────────────────────
//  Retournement initial
// ──────────────────────────────────────────────

function initialFlipAction(state: GameState, playerId: string, _diff: string): GameAction {
  const player = state.players.find((p) => p.id === playerId)!
  const hidden = player.hand.map((c, i) => ({ c, i })).filter(({ c }) => !c.faceUp)
  // Retourner une carte dans une colonne différente si possible
  const flipped = player.hand.map((c, i) => ({ c, i })).filter(({ c }) => c.faceUp)
  const usedCols = new Set(flipped.map(({ i }) => colOfIndex(i)))
  const preferred = hidden.find(({ i }) => !usedCols.has(colOfIndex(i))) ?? hidden[0]
  return { type: 'initial-flip', playerId, cardIndex: preferred.i }
}

// ──────────────────────────────────────────────
//  Décision de source de pioche
// ──────────────────────────────────────────────

function decideDrawSource(state: GameState, playerId: string, difficulty: string): GameAction {
  const topDiscard = state.discardPile.at(-1)
  if (!topDiscard) return { type: 'draw-from-deck', playerId }

  const ev = expectedValue(state.deck)
  const player = state.players.find((p) => p.id === playerId)!

  // Toujours prendre la défausse si sa valeur est très bonne
  if (topDiscard.value <= -1) {
    return { type: 'draw-from-discard', playerId }
  }

  if (difficulty === 'easy') {
    // Décision aléatoire avec légère préférence pour la défausse si avantageuse
    return topDiscard.value < ev - 1
      ? { type: 'draw-from-discard', playerId }
      : { type: 'draw-from-deck', playerId }
  }

  // Medium / Hard : évaluer si la défausse améliore la main
  const bestSwapValue = bestSwapTarget(player.hand, topDiscard.value)

  if (difficulty === 'medium') {
    return bestSwapValue !== null && topDiscard.value < bestSwapValue - 2
      ? { type: 'draw-from-discard', playerId }
      : { type: 'draw-from-deck', playerId }
  }

  // Hard : considérer aussi la possibilité de compléter une colonne
  if (canCompleteColumn(player.hand, topDiscard.value)) {
    return { type: 'draw-from-discard', playerId }
  }
  return bestSwapValue !== null && topDiscard.value < bestSwapValue - 1
    ? { type: 'draw-from-discard', playerId }
    : { type: 'draw-from-deck', playerId }
}

// ──────────────────────────────────────────────
//  Décision après avoir pioché une carte
// ──────────────────────────────────────────────

function decideAfterDraw(state: GameState, playerId: string, difficulty: string): GameAction {
  const player = state.players.find((p) => p.id === playerId)!
  const drawn = state.drawnCard!
  const ev = expectedValue(state.deck)

  // Trouver l'index optimal pour swapper
  const targetIndex = findBestSwapIndex(player.hand, drawn.value, difficulty, state)

  if (targetIndex !== null) {
    return { type: 'swap-card', playerId, cardIndex: targetIndex }
  }

  // Défausser et retourner une carte cachée
  // Choisir la carte cachée la plus susceptible d'être haute
  const hiddenIndex = findBestFlipIndex(player.hand, difficulty, ev)
  if (hiddenIndex !== null) {
    return { type: 'discard-drawn-flip', playerId, cardIndex: hiddenIndex }
  }

  // Fallback : swapper avec la carte face-up la plus haute
  const highest = highestFaceUpIndex(player.hand)
  if (highest !== null && drawn.value < player.hand[highest].value) {
    return { type: 'swap-card', playerId, cardIndex: highest }
  }

  // Dernier recours : défausser et retourner n'importe quelle cachée
  const anyHidden = player.hand.findIndex((c) => !c.faceUp && !(c as any).removed)
  if (anyHidden !== -1) {
    return { type: 'discard-drawn-flip', playerId, cardIndex: anyHidden }
  }

  // Tous visibles : swapper avec le plus haut
  const fallback = highestFaceUpIndex(player.hand) ?? 0
  return { type: 'swap-card', playerId, cardIndex: fallback }
}

// ──────────────────────────────────────────────
//  Helpers IA
// ──────────────────────────────────────────────

/** Retourne l'index le plus intéressant pour swapper `drawnValue` dans la main. */
function findBestSwapIndex(
  hand: Card[],
  drawnValue: number,
  difficulty: string,
  state: GameState,
): number | null {
  let bestIdx: number | null = null
  let bestGain = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 1 : 0

  // Priorité 1 : compléter une colonne
  if (difficulty !== 'easy') {
    const colIdx = columnToCompleteIndex(hand, drawnValue)
    if (colIdx !== null) return colIdx
  }

  // Priorité 2 : remplacer la carte face-up la plus haute
  for (let i = 0; i < hand.length; i++) {
    const card = hand[i]
    if ((card as any).removed) continue
    if (!card.faceUp) continue
    const gain = card.value - drawnValue
    if (gain > bestGain) {
      bestGain = gain
      bestIdx = i
    }
  }

  // Priorité 3 (hard) : remplacer une carte cachée si drawnValue est très bas
  if (difficulty === 'hard' && drawnValue <= 0) {
    const ev = expectedValue(state.deck)
    for (let i = 0; i < hand.length; i++) {
      const card = hand[i]
      if ((card as any).removed || card.faceUp) continue
      const expectedGain = ev - drawnValue
      if (expectedGain > bestGain) {
        bestGain = expectedGain
        bestIdx = i
      }
    }
  }

  return bestIdx
}

/** Retourne l'index de la meilleure carte cachée à révéler après défausse. */
function findBestFlipIndex(hand: Card[], difficulty: string, ev: number): number | null {
  const hidden = hand.map((c, i) => ({ c, i })).filter(({ c }) => !c.faceUp && !(c as any).removed)

  if (hidden.length === 0) return null

  if (difficulty === 'easy') {
    return hidden[Math.floor(Math.random() * hidden.length)].i
  }

  // Medium / Hard : retourner dans une colonne où on a déjà une carte connue haute
  // pour maximiser l'information et éviter les doublons de valeur élevée
  const colScores = new Array(4).fill(0)
  hand.forEach((c, i) => {
    if (c.faceUp && !(c as any).removed) colScores[colOfIndex(i)] += c.value
  })

  // Retourner dans la colonne avec le score connu le plus bas (meilleure espérance)
  hidden.sort((a, b) => colScores[colOfIndex(a.i)] - colScores[colOfIndex(b.i)])
  return hidden[0].i
}

/** Valeur de la meilleure carte face-up à remplacer par `drawnValue`. */
function bestSwapTarget(hand: Card[], drawnValue: number): number | null {
  let best: number | null = null
  for (const card of hand) {
    if (!card.faceUp || (card as any).removed) continue
    if (best === null || card.value > best) best = card.value
  }
  return best
}

/** Index de la carte face-up avec la valeur la plus haute. */
function highestFaceUpIndex(hand: Card[]): number | null {
  let bestIdx: number | null = null
  let bestVal = -Infinity
  hand.forEach((c, i) => {
    if (c.faceUp && !(c as any).removed && c.value > bestVal) {
      bestVal = c.value
      bestIdx = i
    }
  })
  return bestIdx
}

/** Vérifie si `drawnValue` peut compléter une colonne (2 cartes déjà visibles identiques). */
function canCompleteColumn(hand: Card[], drawnValue: number): boolean {
  return columnToCompleteIndex(hand, drawnValue) !== null
}

/** Retourne l'index de la carte cachée à remplacer pour compléter une colonne. */
function columnToCompleteIndex(hand: Card[], drawnValue: number): number | null {
  for (let col = 0; col < 4; col++) {
    const indices = [col, col + 4, col + 8]
    const cards = indices.map((i) => hand[i])
    const faceUp = cards.filter((c) => c.faceUp && !(c as any).removed)
    const hidden = indices.filter((i) => !hand[i].faceUp && !(hand[i] as any).removed)
    if (faceUp.length === 2 && hidden.length === 1 && faceUp.every((c) => c.value === drawnValue)) {
      return hidden[0]
    }
  }
  return null
}
