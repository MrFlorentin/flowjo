import type { CardTheme } from '~/utils/skyjo/types'
import { saveLocalTheme } from '~/utils/themes'

export function useUnlockedThemes() {
  const { data, status } = useFetch('/api/themes/unlocked', {
    default: () => ({
      unlocked: ['flamme'] as string[],
      gamesPlayed: 0,
      wins: 0,
      bestScore: null as number | null,
    }),
  })

  const loaded = computed(() => status.value === 'success')
  const unlockedThemes = computed<CardTheme[]>(
    () => (data.value?.unlocked ?? ['flamme']) as CardTheme[],
  )

  /** Corrige le thème sélectionné si la progression a changé (verrouillé). */
  function guardTheme(selected: Ref<CardTheme>) {
    watch([unlockedThemes, loaded], ([themes, isLoaded]) => {
      if (isLoaded && !themes.includes(selected.value)) {
        selected.value = 'flamme'
        saveLocalTheme('flamme')
      }
    })
  }

  return {
    unlockedThemes,
    loaded,
    gamesPlayed: computed(() => Number(data.value?.gamesPlayed ?? 0)),
    wins: computed(() => Number(data.value?.wins ?? 0)),
    bestScore: computed(() => data.value?.bestScore ?? null),
    guardTheme,
  }
}
