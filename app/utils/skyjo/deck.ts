// @ts-nocheck
import type { Card, CardValue, GameMode } from './types'

// Distribution des cartes dans un jeu Skyjo (150 cartes)
const DISTRIBUTION: [CardValue, number][] = [
  [-2, 5],
  [-1, 10],
  [0, 15],
  [1, 10],
  [2, 10],
  [3, 10],
  [4, 10],
  [5, 10],
  [6, 10],
  [7, 10],
  [8, 10],
  [9, 10],
  [10, 10],
  [11, 10],
  [12, 10],
]

let _nextId = 1

/** Crée un deck complet non mélangé. En mode joker-maudit, 3 cartes Joker sont ajoutées. */
export function createDeck(mode: GameMode = 'classic'): Card[] {
  const deck: Card[] = []
  for (const [value, count] of DISTRIBUTION) {
    for (let i = 0; i < count; i++) {
      deck.push({ id: _nextId++, value, faceUp: false })
    }
  }
  if (mode === 'joker-maudit') {
    for (let i = 0; i < 3; i++) {
      deck.push({
        id: _nextId++,
        value: 0, // placeholder durant le jeu
        faceUp: false,
        isJoker: true,
        jokerFinalValue: Math.floor(Math.random() * 21) - 5, // -5 à +15
      })
    }
  }
  return deck
}

/** Mélange un tableau en place (Fisher-Yates). */
export function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/** Valeur moyenne théorique d'une carte face cachée selon les cartes restantes. */
export function expectedValue(remainingDeck: Card[]): number {
  if (remainingDeck.length === 0) return 3.5 // moyenne globale du deck
  const sum = remainingDeck.reduce((acc, c) => acc + c.value, 0)
  return sum / remainingDeck.length
}

/** Score d'une main (somme des valeurs des cartes visibles).
 *  Les cartes face cachée sont comptées à leur valeur réelle en fin de manche. */
export function handScore(cards: Card[], revealAll = false): number {
  return cards.reduce((acc, c) => {
    if (c.faceUp || revealAll) return acc + c.value
    return acc
  }, 0)
}

/** Vérifie si une colonne est complète (3 cartes face-up même valeur, ou 3 jokers) et retourne les indices à supprimer. */
export function columnsToRemove(cards: Card[]): number[][] {
  const result: number[][] = []
  for (let col = 0; col < 4; col++) {
    const indices = [col, col + 4, col + 8]
    const column = indices.map((i) => cards[i])
    // Ignorer les colonnes déjà supprimées (prévient de repousser des placeholders dans la défausse)
    if (column.some((c) => (c as any).removed)) continue
    if (!column.every((c) => c.faceUp)) continue
    const allJokers = column.every((c) => c.isJoker)
    const allSameNormal =
      !column.some((c) => c.isJoker) && column.every((c) => c.value === column[0].value)
    if (allJokers || allSameNormal) {
      result.push(indices)
    }
  }
  return result
}

/** Colonne d'un index de carte (0-indexed). */
export function colOfIndex(index: number): number {
  return index % 4
}

/** Retourne true si toutes les cartes de la main sont face up. */
export function allFaceUp(cards: Card[]): boolean {
  return cards.every((c) => c.faceUp)
}
