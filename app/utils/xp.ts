// @ts-nocheck
// ──────────────────────────────────────────────
//  Système XP / Niveaux
// ──────────────────────────────────────────────

export const LEVELS = [
  { level: 1, xpRequired: 0, name: 'Novice', icon: 'leaf' },
  { level: 2, xpRequired: 100, name: 'Apprenti', icon: 'cards' },
  { level: 3, xpRequired: 350, name: 'Joueur', icon: 'bolt' },
  { level: 4, xpRequired: 800, name: 'Compétiteur', icon: 'target' },
  { level: 5, xpRequired: 1800, name: 'Expert', icon: 'flame' },
  { level: 6, xpRequired: 3500, name: 'Maître', icon: 'trophy' },
  { level: 7, xpRequired: 6000, name: 'Grand Maître', icon: 'crown' },
  { level: 8, xpRequired: 9500, name: 'Légende', icon: 'gem' },
  { level: 9, xpRequired: 14000, name: 'Mythique', icon: 'star' },
  { level: 10, xpRequired: 20000, name: 'Dieu des Cartes', icon: 'cards' },
] as const

/** Calcule le total XP à partir de statistiques de jeu */
export function computeXp(gamesPlayed: number, wins: number, bestScore: number | null): number {
  let xp = gamesPlayed * 10 // 10 XP par partie
  xp += wins * 25 // 25 XP par victoire
  if (bestScore !== null) {
    if (bestScore <= 10)
      xp += 50 // Bonus score parfait
    else if (bestScore <= 20) xp += 20 // Bonus bon score
  }
  return xp
}

export type LevelInfo = {
  level: number
  name: string
  icon: string
  xp: number
  xpForNext: number | null // null au niveau max
  progressToNext: number // 0–1
}

/** Retourne les infos de niveau pour un montant d'XP donné */
export function getLevelInfo(xp: number): LevelInfo {
  let currentIdx = 0
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].xpRequired) {
      currentIdx = i
      break
    }
  }

  const current = LEVELS[currentIdx]
  const next = LEVELS[currentIdx + 1] ?? null

  const xpInLevel = xp - current.xpRequired
  const xpNeeded = next ? next.xpRequired - current.xpRequired : 1
  const progressToNext = next ? Math.min(xpInLevel / xpNeeded, 1) : 1

  return {
    level: current.level,
    name: current.name,
    icon: current.icon,
    xp,
    xpForNext: next ? next.xpRequired : null,
    progressToNext,
  }
}
