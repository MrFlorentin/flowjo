import type { CardTheme } from './skyjo/types'

export const THEME_DATA: Record<CardTheme, { label: string; gradient: string; symbol: string }> = {
  flamme: { label: 'Flamme', gradient: 'from-rose-400 via-pink-400 to-orange-400', symbol: '★' },
  ocean: { label: 'Océan', gradient: 'from-blue-500 via-cyan-400 to-teal-400', symbol: '◆' },
  foret: { label: 'Forêt', gradient: 'from-emerald-600 via-green-500 to-lime-400', symbol: '✦' },
  cosmos: {
    label: 'Cosmos',
    gradient: 'from-indigo-600 via-purple-600 to-violet-500',
    symbol: '✦',
  },
  soleil: { label: 'Soleil', gradient: 'from-yellow-400 via-amber-400 to-orange-300', symbol: '✸' },
}

export const THEME_UNLOCKS: Record<CardTheme, { description: string }> = {
  flamme: { description: 'Disponible par défaut' },
  ocean: { description: 'Jouer 5 parties' },
  foret: { description: 'Remporter 3 victoires' },
  cosmos: { description: 'Jouer 20 parties' },
  soleil: { description: 'Terminer une partie avec ≤ 10 pts' },
}

export const ALL_THEMES: CardTheme[] = ['flamme', 'ocean', 'foret', 'cosmos', 'soleil']

/** Retourne un pool de thèmes pour les IA, en évitant le thème du joueur en premier. */
export function getAiThemes(playerTheme: CardTheme): CardTheme[] {
  const others = ALL_THEMES.filter((t) => t !== playerTheme)
  return [...others, ...ALL_THEMES, ...ALL_THEMES].slice(0, 7)
}

export function getLocalTheme(): CardTheme {
  if (typeof localStorage === 'undefined') return 'flamme'
  const saved = localStorage.getItem('skyjo_card_theme') as CardTheme | null
  return saved && ALL_THEMES.includes(saved) ? saved : 'flamme'
}

export function saveLocalTheme(theme: CardTheme): void {
  if (typeof localStorage !== 'undefined') localStorage.setItem('skyjo_card_theme', theme)
}
