<script setup lang="ts">
import type { GameState } from '~/utils/skyjo/types'

const props = defineProps<{
  state: GameState
  localPlayerId: string
}>()
</script>

<template>
  <div class="bg-white border border-amber-200 rounded-2xl p-4 w-full max-w-sm shadow-sm">
    <h3 class="text-base font-extrabold text-stone-800 mb-3 text-center">Tableau des scores</h3>
    <table class="w-full text-sm">
      <thead>
        <tr class="text-stone-400 text-xs uppercase border-b border-amber-100">
          <th class="text-left pb-2">Joueur</th>
          <th v-for="r in state.round" :key="r" class="text-center pb-2 w-10">M{{ r }}</th>
          <th class="text-right pb-2">Total</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="player in state.players"
          :key="player.id"
          class="border-b border-amber-50 last:border-0"
        >
          <td
            class="py-1.5 pr-2 font-extrabold"
            :class="player.id === localPlayerId ? 'text-orange-500' : 'text-stone-700'"
          >
            {{ player.name }}
            <svg
              v-if="player.isAI"
              class="inline-block w-3 h-3 text-stone-400 ml-1"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <rect x="4" y="4" width="16" height="16" rx="2" />
              <rect x="9" y="9" width="6" height="6" />
              <line x1="9" y1="2" x2="9" y2="4" />
              <line x1="15" y1="2" x2="15" y2="4" />
              <line x1="9" y1="20" x2="9" y2="22" />
              <line x1="15" y1="20" x2="15" y2="22" />
              <line x1="20" y1="9" x2="22" y2="9" />
              <line x1="20" y1="14" x2="22" y2="14" />
              <line x1="2" y1="9" x2="4" y2="9" />
              <line x1="2" y1="14" x2="4" y2="14" />
            </svg>
          </td>
          <td
            v-for="r in state.round"
            :key="r"
            class="text-center py-1.5 tabular-nums"
            :class="player.roundScore < 0 ? 'text-teal-500' : 'text-stone-600'"
          >
            <span v-if="r === state.round && state.phase === 'scoring'">{{
              player.roundScore
            }}</span>
            <span v-else class="text-stone-300">–</span>
          </td>
          <td
            class="text-right py-1.5 font-extrabold tabular-nums"
            :class="player.totalScore >= state.maxScore ? 'text-red-500' : 'text-stone-800'"
          >
            {{ player.totalScore }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
