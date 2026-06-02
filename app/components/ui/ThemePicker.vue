<script setup lang="ts">
import type { CardTheme } from '~/utils/skyjo/types'
import { THEME_DATA, THEME_UNLOCKS, ALL_THEMES } from '~/utils/themes'

const props = defineProps<{
  modelValue: CardTheme
  unlockedThemes?: CardTheme[]
}>()
const emit = defineEmits<{ 'update:modelValue': [CardTheme] }>()

function isUnlocked(theme: CardTheme) {
  if (!props.unlockedThemes) return true
  return props.unlockedThemes.includes(theme)
}

function handleClick(theme: CardTheme) {
  if (isUnlocked(theme)) emit('update:modelValue', theme)
}
</script>

<template>
  <div class="flex gap-2.5 justify-center flex-wrap">
    <button
      v-for="theme in ALL_THEMES"
      :key="theme"
      type="button"
      class="group relative flex flex-col items-center gap-1 transition-all duration-150"
      :class="isUnlocked(theme) ? 'cursor-pointer' : 'cursor-default'"
      @click="handleClick(theme)"
    >
      <!-- Mini carte -->
      <div
        class="w-10 h-14 rounded-xl bg-gradient-to-br flex items-center justify-center shadow-sm transition-all duration-150 relative overflow-hidden"
        :class="[
          THEME_DATA[theme].gradient,
          !isUnlocked(theme)
            ? 'opacity-25 grayscale'
            : modelValue === theme
              ? 'ring-2 ring-offset-2 ring-stone-700 scale-110 shadow-md'
              : 'opacity-60 hover:opacity-90 hover:scale-105',
        ]"
      >
        <span class="relative z-10 text-white/90 font-black text-base leading-none select-none">
          {{ THEME_DATA[theme].symbol }}
        </span>
      </div>

      <!-- Icône cadenas -->
      <div
        v-if="!isUnlocked(theme)"
        class="absolute top-0.5 right-0 w-4 h-4 bg-stone-600 rounded-full flex items-center justify-center shadow"
      >
        <svg class="w-2.5 h-2.5 text-white" viewBox="0 0 24 24" fill="currentColor">
          <path
            d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"
          />
        </svg>
      </div>

      <!-- Label -->
      <span
        class="text-[10px] font-bold transition-colors"
        :class="
          !isUnlocked(theme)
            ? 'text-stone-300'
            : modelValue === theme
              ? 'text-stone-800'
              : 'text-stone-400'
        "
      >
        {{ THEME_DATA[theme].label }}
      </span>

      <!-- Tooltip de déverrouillage -->
      <div
        v-if="!isUnlocked(theme)"
        class="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-stone-800 text-white text-[9px] font-semibold px-2 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-lg"
      >
        {{ THEME_UNLOCKS[theme].description }}
        <!-- Flèche -->
        <div
          class="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-stone-800"
        />
      </div>
    </button>
  </div>
</template>
