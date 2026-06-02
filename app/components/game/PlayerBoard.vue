<script setup lang="ts">
import type { Player } from '~/utils/skyjo/types'
import { useGameStore } from '~/stores/game'

const props = defineProps<{
  player: Player
  isCurrentTurn: boolean
  isLocal: boolean
  showActions?: boolean
}>()

const emit = defineEmits<{ cardClick: [index: number] }>()

const gameStore = useGameStore()
const state = computed(() => gameStore.state)

const actionableIndices = computed((): Set<number> => {
  if (!props.isLocal || !state.value) return new Set()
  const s = state.value
  if (s.phase === 'initial-flip') {
    // Pendant initial-flip tout le monde joue en parallèle — pas de notion de tour
    const flipped = s.initialFlipsDone[props.player.id] ?? 0
    if (flipped >= 2) return new Set()
    return new Set(
      props.player.hand
        .map((c, i) => ({ c, i }))
        .filter(({ c }) => !c.faceUp && !(c as any).removed)
        .map(({ i }) => i),
    )
  }
  if (!props.isCurrentTurn) return new Set()
  if ((s.phase === 'playing' || s.phase === 'last-round') && s.drawnCard) {
    return new Set(
      props.player.hand
        .map((c, i) => ({ c, i }))
        .filter(({ c }) => !(c as any).removed)
        .map(({ i }) => i),
    )
  }
  return new Set()
})

const rows = [
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [8, 9, 10, 11],
]
// Les jokers ne révèlent leur valeur qu'au scoring/ended
const jokerHidden = computed(() => {
  const phase = state.value?.phase
  return phase !== 'scoring' && phase !== 'ended'
})
const visibleScore = computed(() =>
  props.player.hand.reduce((acc, c) => {
    if (c.faceUp && !(c as any).removed) return acc + c.value
    return acc
  }, 0),
)
</script>

<template>
  <div class="relative">
    <div
      class="flex flex-col items-center gap-1.5 rounded-2xl transition-all duration-300"
      :class="[
        isLocal ? 'px-3 py-2.5 gap-2' : 'px-2 py-2',
        isCurrentTurn
          ? 'bg-white ring-2 ring-orange-400 shadow-md shadow-orange-200/60'
          : isLocal
            ? 'bg-white ring-1 ring-teal-300 shadow-sm'
            : 'bg-white/70 ring-1 ring-stone-200',
      ]"
    >
      <!-- Bulle réaction IA (centrée sur le board, jamais clippée) -->
      <Transition name="pop-emoji">
        <div
          v-if="player.isAI && gameStore.aiReactions[player.id]"
          class="absolute inset-0 z-20 flex items-center justify-center pointer-events-none select-none rounded-2xl"
        >
          <span
            class="text-[11px] font-black leading-none px-2 py-1 rounded-lg shadow-sm"
            :class="{
              'bg-emerald-500 text-white': ['combo', 'nice', 'done'].includes(
                gameStore.aiReactions[player.id],
              ),
              'bg-red-500 text-white': gameStore.aiReactions[player.id] === 'bad',
              'bg-stone-400 text-white': ['ok', 'meh'].includes(gameStore.aiReactions[player.id]),
            }"
            >{{
              gameStore.aiReactions[player.id] === 'combo'
                ? 'Combo !'
                : gameStore.aiReactions[player.id] === 'done'
                  ? 'Done !'
                  : gameStore.aiReactions[player.id] === 'nice'
                    ? 'Nice !'
                    : gameStore.aiReactions[player.id] === 'bad'
                      ? 'Aïe !'
                      : gameStore.aiReactions[player.id] === 'meh'
                        ? 'Meh'
                        : 'Ok'
            }}</span
          >
        </div>
      </Transition>
      <!-- Nom + score -->
      <div class="flex items-center gap-1.5 w-full">
        <!-- Indicateur de tour -->
        <span
          class="size-2 rounded-full shrink-0 transition-all duration-300"
          :class="
            isCurrentTurn
              ? 'bg-orange-400 shadow-sm shadow-orange-300/80'
              : isLocal
                ? 'bg-teal-400'
                : 'bg-stone-200'
          "
        />
        <div class="flex-1 min-w-0">
          <span
            class="text-[11px] font-extrabold truncate block leading-tight"
            :class="isLocal ? 'text-teal-600' : isCurrentTurn ? 'text-stone-800' : 'text-stone-400'"
          >
            {{ player.name }}
          </span>
          <span v-if="player.isAI" class="text-[9px] text-stone-400 leading-none">IA</span>
        </div>
        <span
          class="text-[10px] font-extrabold tabular-nums shrink-0 px-1.5 py-0.5 rounded-md"
          :class="isCurrentTurn ? 'bg-orange-100 text-orange-500' : 'text-stone-400'"
        >
          {{ player.totalScore }}
        </span>
      </div>

      <!-- Grille 4×3 -->
      <div :class="isLocal ? 'flex flex-col gap-1.5' : 'flex flex-col gap-1'">
        <div v-for="(row, ri) in rows" :key="ri" :class="isLocal ? 'flex gap-1.5' : 'flex gap-1'">
          <GameCard
            v-for="colIdx in row"
            :key="colIdx"
            :card="player.hand[colIdx]"
            :interactive="actionableIndices.has(colIdx)"
            :highlighted="actionableIndices.has(colIdx)"
            :size="isLocal ? 'md' : 'sm'"
            :theme="player.cardTheme ?? 'flamme'"
            :joker-hidden="jokerHidden"
            @click="actionableIndices.has(colIdx) && emit('cardClick', colIdx)"
          />
        </div>
      </div>

      <!-- Score visible (joueur local uniquement) -->
      <div v-if="isLocal" class="text-[10px] font-bold flex items-center gap-1">
        <span class="text-stone-400">Visible</span>
        <span
          class="font-extrabold tabular-nums"
          :class="
            visibleScore < 0
              ? 'text-teal-500'
              : visibleScore === 0
                ? 'text-stone-400'
                : 'text-stone-700'
          "
          >{{ visibleScore > 0 ? '+' : '' }}{{ visibleScore }}</span
        >
      </div>
    </div>
  </div>
</template>

<style scoped>
.pop-emoji-enter-active {
  animation: emoji-bounce 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.pop-emoji-leave-active {
  animation: emoji-bounce 0.2s ease reverse;
}
@keyframes emoji-bounce {
  from {
    transform: scale(0.2);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
