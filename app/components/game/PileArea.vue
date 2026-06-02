<script setup lang="ts">
import type { Card } from '~/utils/skyjo/types'

const props = defineProps<{
  topCard: Card | null
  deckSize: number
  canDraw: boolean
  canTakeDiscard: boolean
}>()

const emit = defineEmits<{
  drawFromDeck: []
  drawFromDiscard: []
}>()
</script>

<template>
  <div class="flex items-end gap-8 justify-center">
    <!-- Pioche -->
    <div class="flex flex-col items-center gap-2">
      <!-- Effet d'empilement -->
      <div class="relative">
        <div class="absolute top-1 left-1 w-12 h-[4.5rem] rounded-2xl bg-stone-200/80" />
        <div class="absolute top-0.5 left-0.5 w-12 h-[4.5rem] rounded-2xl bg-amber-100" />
        <button
          class="relative w-12 h-[4.5rem] rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all duration-150 font-bold shadow-md"
          :class="
            canDraw
              ? 'bg-white border-2 border-orange-400 cursor-pointer hover:border-orange-500 hover:shadow-orange-200/60 hover:scale-105 active:scale-95 shadow-orange-100'
              : 'bg-stone-100 border border-stone-200 opacity-50 cursor-not-allowed'
          "
          :disabled="!canDraw"
          @click="canDraw && emit('drawFromDeck')"
        >
          <svg
            class="w-5 h-5"
            :class="canDraw ? 'text-orange-500' : 'text-stone-300'"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M4 6h16v2H4zm2 5h12v2H6zm3 5h6v2H9z" />
          </svg>
          <span
            class="text-[10px] font-extrabold tabular-nums"
            :class="canDraw ? 'text-orange-500' : 'text-stone-300'"
            >{{ deckSize }}</span
          >
        </button>
      </div>
      <span class="text-[10px] font-bold text-stone-400 tracking-wide uppercase">Pioche</span>
    </div>

    <!-- Défausse -->
    <div class="flex flex-col items-center gap-2">
      <div
        class="transition-all duration-150"
        :class="canTakeDiscard ? 'cursor-pointer' : ''"
        @click="canTakeDiscard && emit('drawFromDiscard')"
      >
        <GameCard
          v-if="topCard"
          :card="topCard"
          :interactive="canTakeDiscard"
          :highlighted="canTakeDiscard"
          size="md"
        />
        <div
          v-else
          class="w-12 h-[4.5rem] rounded-2xl border-2 border-dashed border-stone-300 opacity-50"
        />
      </div>
      <span class="text-[10px] font-bold text-stone-400 tracking-wide uppercase">Défausse</span>
    </div>
  </div>
</template>
