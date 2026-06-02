<script setup lang="ts">
import { useGameStore } from '~/stores/game'
import type { GameMode, CardTheme, Player } from '~/utils/skyjo/types'
import { getLocalTheme, saveLocalTheme, getAiThemes } from '~/utils/themes'

useHead({ title: 'Solo – Flowjo' })

const router = useRouter()
const gameStore = useGameStore()

// Config de la partie
const playerName = ref(
  typeof localStorage !== 'undefined' ? localStorage.getItem('skyjo_player_name') || '' : '',
)
const aiCount = ref(3)
const aiDifficulty = ref<'easy' | 'medium' | 'hard'>('medium')
const maxScore = ref(100)
const gameMode = ref<GameMode>('classic')
const localId = `local-${crypto.randomUUID()}`
const selectedTheme = ref<CardTheme>(getLocalTheme())

watch(selectedTheme, (t) => saveLocalTheme(t))

const { unlockedThemes, loaded, gamesPlayed, wins, bestScore, guardTheme } = useUnlockedThemes()
guardTheme(selectedTheme)

const difficultyOptions = [
  { value: 'easy', label: 'Facile' },
  { value: 'medium', label: 'Moyen' },
  { value: 'hard', label: 'Difficile' },
]

const errorMsg = ref('')

function startGame() {
  const name = playerName.value.trim()
  if (!name) {
    errorMsg.value = 'Entre ton prénom pour jouer.'
    return
  }
  if (name.length > 20) {
    errorMsg.value = 'Prénom trop long (max 20 caractères).'
    return
  }

  if (typeof localStorage !== 'undefined') localStorage.setItem('skyjo_player_name', name)

  const aiThemes = getAiThemes(selectedTheme.value)

  const players: Pick<Player, 'id' | 'name' | 'isAI' | 'aiDifficulty' | 'cardTheme'>[] = [
    { id: localId, name, isAI: false, aiDifficulty: undefined, cardTheme: selectedTheme.value },
  ]

  for (let i = 0; i < aiCount.value; i++) {
    players.push({
      id: `ai-${i}`,
      name: `IA ${i + 1}`,
      isAI: true,
      aiDifficulty: aiDifficulty.value,
      cardTheme: aiThemes[i],
    })
  }

  gameStore.initGame(players, localId, maxScore.value, gameMode.value)
  router.push('/game/solo')
}
</script>

<template>
  <div class="relative flex flex-col min-h-dvh items-center justify-center px-4 overflow-hidden">
    <!-- Formes décoratives -->
    <div class="absolute inset-0 pointer-events-none overflow-hidden">
      <div class="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-orange-300/20" />
      <div class="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-teal-300/20" />
    </div>

    <div class="relative w-full max-w-sm">
      <!-- Header -->
      <div class="flex items-center gap-3 mb-6">
        <a
          href="/"
          class="flex items-center justify-center w-9 h-9 rounded-xl text-stone-500 hover:text-stone-800 hover:bg-amber-100 transition-colors"
        >
          <svg
            class="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <path d="M19 12H5m0 0l7 7m-7-7l7-7" />
          </svg>
        </a>
        <h2 class="text-2xl font-black text-stone-800">Solo contre l'IA</h2>
      </div>

      <!-- Formulaire -->
      <div class="bg-white border border-amber-200 rounded-2xl p-5 flex flex-col gap-5 shadow-lg">
        <!-- Nom -->
        <div>
          <label class="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-2"
            >Ton prénom</label
          >
          <input
            v-model="playerName"
            type="text"
            placeholder="Ex: Florentin"
            maxlength="20"
            autofocus
            class="w-full px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-stone-800 placeholder-stone-400 text-sm font-semibold focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-300/40 transition-colors"
            @keydown.enter="startGame"
          />
        </div>

        <!-- Nombre d'IA -->
        <div>
          <div class="flex items-center justify-between mb-2">
            <label class="text-xs font-bold text-stone-500 uppercase tracking-wider"
              >Adversaires IA</label
            >
            <span class="text-sm font-black text-orange-500">{{ aiCount }}</span>
          </div>
          <input
            v-model.number="aiCount"
            type="range"
            min="1"
            max="7"
            class="w-full h-1.5 rounded-full appearance-none bg-amber-100 accent-orange-500 cursor-pointer"
          />
          <div class="flex justify-between text-[10px] text-stone-400 font-bold mt-1 px-0.5">
            <span>1</span><span>7</span>
          </div>
        </div>

        <!-- Thème des cartes -->
        <div>
          <label class="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-3"
            >Thème de tes cartes</label
          >
          <ThemePicker v-model="selectedTheme" :unlocked-themes="unlockedThemes" />
          <p
            v-if="loaded && unlockedThemes.length < 5"
            class="text-[10px] text-stone-400 text-center mt-2.5"
          >
            Joue des parties pour débloquer de nouveaux thèmes
          </p>
        </div>

        <!-- Difficulté -->
        <div>
          <label class="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-2"
            >Difficulté de l'IA</label
          >
          <div class="flex gap-2">
            <button
              v-for="opt in difficultyOptions"
              :key="opt.value"
              class="flex-1 py-2 rounded-xl text-sm font-bold transition-all duration-150 border"
              :class="
                aiDifficulty === opt.value
                  ? 'bg-orange-500 border-orange-400/50 text-white shadow-md shadow-orange-300/50'
                  : 'bg-amber-50 border-amber-200 text-stone-500 hover:text-stone-700 hover:bg-amber-100'
              "
              @click="aiDifficulty = opt.value as 'easy' | 'medium' | 'hard'"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>

        <!-- Mode de jeu -->
        <div>
          <label class="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-2"
            >Mode de jeu</label
          >
          <div class="flex gap-2">
            <button
              class="flex-1 py-2 rounded-xl text-sm font-bold transition-all duration-150 border"
              :class="
                gameMode === 'classic'
                  ? 'bg-orange-500 border-orange-400/50 text-white shadow-md shadow-orange-300/50'
                  : 'bg-amber-50 border-amber-200 text-stone-500 hover:text-stone-700 hover:bg-amber-100'
              "
              @click="gameMode = 'classic'"
            >
              Classique
            </button>
            <button
              class="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-bold transition-all duration-150 border"
              :class="
                gameMode === 'joker-maudit'
                  ? 'bg-purple-600 border-purple-500/50 text-white shadow-md shadow-purple-300/50'
                  : 'bg-amber-50 border-amber-200 text-stone-500 hover:text-stone-700 hover:bg-amber-100'
              "
              @click="gameMode = 'joker-maudit'"
            >
              <svg
                class="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" stroke-linecap="round" stroke-width="3" />
              </svg>
              Joker Maudit
            </button>
          </div>
          <p
            v-if="gameMode === 'joker-maudit'"
            class="text-[11px] text-purple-500 font-semibold mt-1.5"
          >
            3 cartes dont la valeur ne se révèle qu'au décompte. Bonne ou mauvaise surprise.
          </p>
        </div>

        <!-- Score max -->
        <div>
          <label class="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-2"
            >Score limite</label
          >
          <div class="flex gap-2">
            <button
              v-for="s in [50, 100, 150]"
              :key="s"
              class="flex-1 py-2 rounded-xl text-sm font-bold transition-all duration-150 border"
              :class="
                maxScore === s
                  ? 'bg-teal-500 border-teal-400/50 text-white shadow-md shadow-teal-300/50'
                  : 'bg-amber-50 border-amber-200 text-stone-500 hover:text-stone-700 hover:bg-amber-100'
              "
              @click="maxScore = s"
            >
              {{ s }} pts
            </button>
          </div>
        </div>

        <!-- Erreur -->
        <p v-if="errorMsg" class="text-xs text-red-400 text-center -mt-1">{{ errorMsg }}</p>

        <!-- Bouton lancer -->
        <button
          class="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-400 hover:to-rose-400 active:scale-[0.97] text-white font-extrabold text-base transition-all duration-150 shadow-lg shadow-orange-300/50"
          @click="startGame"
        >
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
          Commencer la partie
        </button>
      </div>
    </div>
  </div>
</template>
