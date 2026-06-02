<script setup lang="ts">
import type { Card } from '~/utils/skyjo/types'
import { THEME_DATA } from '~/utils/themes'

const props = defineProps<{
  card: Card & { removed?: boolean }
  interactive?: boolean
  highlighted?: boolean
  selected?: boolean
  size?: 'xs' | 'sm' | 'md' | 'lg'
  theme?: string
  jokerHidden?: boolean // si true et carte isJoker face-up, afficher ? au lieu de la valeur
}>()

const emit = defineEmits<{ click: [] }>()

function cardColor(value: number): string {
  if (value === -2) return 'bg-violet-600'
  if (value === -1) return 'bg-blue-500'
  if (value === 0) return 'bg-cyan-500'
  if (value <= 2) return 'bg-emerald-500'
  if (value <= 4) return 'bg-green-400 text-gray-900'
  if (value <= 6) return 'bg-yellow-400 text-gray-900'
  if (value <= 8) return 'bg-orange-400 text-gray-900'
  if (value <= 10) return 'bg-red-500'
  return 'bg-rose-700'
}

const sizeW = computed(() =>
  props.size === 'xs'
    ? 'w-8'
    : props.size === 'sm'
      ? 'w-10'
      : props.size === 'lg'
        ? 'w-16'
        : 'w-12',
)
const sizeH = computed(() =>
  props.size === 'xs'
    ? 'h-11'
    : props.size === 'sm'
      ? 'h-14'
      : props.size === 'lg'
        ? 'h-24'
        : 'h-[4.5rem]',
)
const sizeTxt = computed(() =>
  props.size === 'xs' ? 'text-[0.625rem]' : props.size === 'lg' ? 'text-2xl' : 'text-base',
)

const isRemoved = computed(() => !!(props.card as any).removed)

const themeData = computed(() => {
  const key = props.theme as keyof typeof THEME_DATA | undefined
  return key && THEME_DATA[key] ? THEME_DATA[key] : THEME_DATA.flamme
})
</script>

<template>
  <!-- Emplacement vide pour maintenir l'alignement de la grille -->
  <div v-if="isRemoved" class="shrink-0 opacity-0 pointer-events-none" :class="[sizeW, sizeH]" />

  <div
    v-else
    class="relative shrink-0 select-none rounded-2xl overflow-hidden shadow-md"
    :class="[
      sizeW,
      sizeH,
      sizeTxt,
      interactive
        ? 'cursor-pointer hover:scale-105 active:scale-95 transition-transform duration-150'
        : '',
      highlighted ? 'ring-2 ring-orange-400 ring-offset-1 ring-offset-amber-50' : '',
    ]"
    @click="interactive && emit('click')"
  >
    <!-- Dos de carte (face cachée) -->
    <div
      v-if="!card.faceUp"
      class="absolute inset-0 flex items-center justify-center bg-gradient-to-br"
      :class="[
        themeData.gradient,
        interactive ? 'hover:brightness-110 transition-all duration-200' : '',
      ]"
    >
      <!-- Motif pois en fond -->
      <svg
        class="absolute inset-0 w-full h-full opacity-30"
        viewBox="0 0 48 72"
        preserveAspectRatio="xMidYMid slice"
      >
        <circle cx="8" cy="10" r="3.5" fill="white" />
        <circle cx="24" cy="10" r="3.5" fill="white" />
        <circle cx="40" cy="10" r="3.5" fill="white" />
        <circle cx="16" cy="22" r="3.5" fill="white" />
        <circle cx="32" cy="22" r="3.5" fill="white" />
        <circle cx="8" cy="34" r="3.5" fill="white" />
        <circle cx="24" cy="34" r="3.5" fill="white" />
        <circle cx="40" cy="34" r="3.5" fill="white" />
        <circle cx="16" cy="46" r="3.5" fill="white" />
        <circle cx="32" cy="46" r="3.5" fill="white" />
        <circle cx="8" cy="58" r="3.5" fill="white" />
        <circle cx="24" cy="58" r="3.5" fill="white" />
        <circle cx="40" cy="58" r="3.5" fill="white" />
      </svg>
      <!-- Symbole central -->
      <span class="relative text-white/90 font-black text-xl leading-none">{{
        themeData.symbol
      }}</span>
      <!-- Bordure intérieure décorative -->
      <div
        class="absolute inset-[3px] rounded-[10px] border-2 border-white/20 pointer-events-none"
      />
    </div>

    <!-- Face visible (valeur) -->
    <div
      v-else-if="card.isJoker && jokerHidden"
      class="absolute inset-0 flex items-center justify-center font-black text-white bg-gradient-to-br from-purple-500 to-violet-700"
    >
      <span :class="sizeTxt" class="leading-none select-none">?</span>
      <div
        class="absolute inset-[3px] rounded-[10px] border-2 border-white/25 pointer-events-none"
      />
    </div>

    <!-- Face visible joker révélé (scoring) -->
    <div
      v-else
      class="absolute inset-0 flex items-center justify-center font-black text-white"
      :class="
        card.isJoker
          ? 'bg-gradient-to-br from-purple-500 to-violet-700 ring-2 ring-inset ring-yellow-300/60'
          : cardColor(card.value)
      "
    >
      {{ card.value }}
    </div>
  </div>
</template>
