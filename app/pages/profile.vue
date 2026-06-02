<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
useHead({ title: 'Mon profil – Flowjo' })

import { getLocalTheme, saveLocalTheme, ALL_THEMES, THEME_DATA } from '~/utils/themes'
import { computeXp, getLevelInfo } from '~/utils/xp'
import type { CardTheme } from '~/utils/skyjo/types'

// ——— Thème ---
const selectedTheme = ref<CardTheme>(getLocalTheme())
const {
  unlockedThemes,
  loaded: themesLoaded,
  gamesPlayed,
  wins,
  bestScore,
  guardTheme,
} = useUnlockedThemes()
guardTheme(selectedTheme)
watch(selectedTheme, (t) => saveLocalTheme(t))

const levelInfo = computed(() =>
  getLevelInfo(computeXp(gamesPlayed.value, wins.value, bestScore.value)),
)

const lockedProgress = computed(() =>
  ALL_THEMES.filter((t) => !unlockedThemes.value.includes(t)).map((theme) => {
    if (theme === 'ocean')
      return {
        theme,
        condition: `${Math.min(gamesPlayed.value, 5)}/5 parties jouées`,
        progress: Math.min(gamesPlayed.value / 5, 1),
      }
    if (theme === 'foret')
      return {
        theme,
        condition: `${Math.min(wins.value, 3)}/3 victoires`,
        progress: Math.min(wins.value / 3, 1),
      }
    if (theme === 'cosmos')
      return {
        theme,
        condition: `${Math.min(gamesPlayed.value, 20)}/20 parties jouées`,
        progress: Math.min(gamesPlayed.value / 20, 1),
      }
    if (theme === 'soleil')
      return {
        theme,
        condition:
          bestScore.value !== null
            ? `Meilleur score : ${bestScore.value} pts (objectif : ≤10)`
            : 'Objectif : finir avec ≤10 pts',
        progress:
          bestScore.value !== null ? Math.max(0, Math.min(1, (50 - bestScore.value) / 40)) : 0,
      }
    return { theme, condition: '', progress: 0 }
  }),
)

type StatsBlock = {
  gamesPlayed: number
  wins: number
  winRate: number
  avgScore: number
  bestScore: number | null
}

type ProfileData = {
  user: {
    id: string
    name: string
    image: string | null
    username: string | null
    animalTag: string | null
  }
  stats: {
    all: StatsBlock
    solo: StatsBlock
    online: StatsBlock
  }
  recentGames: {
    id: string
    totalScore: number
    isWinner: boolean
    rounds: number
    gameMode: string
    playedAt: string
  }[]
}

const { data: profile, pending, refresh } = useFetch<ProfileData>('/api/profile', { server: false })

// --- Pseudo edit ---
const editing = ref(false)
const pseudoInput = ref('')
const saveError = ref('')
const saving = ref(false)

function startEdit() {
  pseudoInput.value = profile.value?.user.username ?? ''
  saveError.value = ''
  editing.value = true
}

async function savePseudo() {
  if (saving.value) return
  saving.value = true
  saveError.value = ''
  try {
    await $fetch('/api/profile', {
      method: 'PUT',
      body: { pseudo: pseudoInput.value },
    })
    await refresh()
    editing.value = false
  } catch (e: any) {
    saveError.value = e?.data?.message ?? 'Erreur lors de la sauvegarde'
  } finally {
    saving.value = false
  }
}

// --- Helpers ---
function formatDate(dateStr: string) {
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short' }).format(
    new Date(dateStr),
  )
}

function initials(name: string) {
  return name
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

const displayName = computed(
  () => profile.value?.user.username || profile.value?.user.animalTag || '',
)

const publicProfileUrl = computed(() =>
  profile.value?.user.animalTag ? `/u/${profile.value.user.animalTag}` : null,
)

const copyTagDone = ref(false)
async function copyTag() {
  if (!profile.value?.user.animalTag) return
  await navigator.clipboard.writeText(profile.value.user.animalTag)
  copyTagDone.value = true
  setTimeout(() => {
    copyTagDone.value = false
  }, 1500)
}
</script>

<template>
  <div class="min-h-dvh bg-amber-50 safe-top safe-bottom">
    <!-- Header -->
    <header
      class="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-stone-100 px-4 py-3 flex items-center gap-3"
    >
      <NuxtLink to="/" class="p-1.5 rounded-xl hover:bg-stone-100 transition-colors text-stone-500">
        <svg
          class="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
        >
          <path d="M19 12H5M12 5l-7 7 7 7" />
        </svg>
      </NuxtLink>
      <h1 class="text-lg font-black text-stone-800 flex-1">Mon profil</h1>
      <NuxtLink
        to="/leaderboard"
        class="text-sm font-bold text-stone-500 hover:text-stone-800 transition-colors px-1 flex items-center gap-1.5"
      >
        <svg
          class="w-4 h-4 text-amber-500"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path
            d="M6 9H4a2 2 0 01-2-2V5h4m14 4h2a2 2 0 002-2V5h-4m-14 4a6 6 0 0012 0M12 15v4m-4 2h8"
          />
        </svg>
        Classements
      </NuxtLink>
    </header>

    <!-- Loading -->
    <div v-if="pending" class="flex flex-col gap-4 max-w-lg mx-auto px-4 py-6">
      <div class="h-32 bg-white rounded-3xl animate-pulse border border-stone-100" />
      <div class="h-24 bg-white rounded-2xl animate-pulse border border-stone-100" />
      <div class="grid grid-cols-3 gap-3">
        <div
          v-for="i in 3"
          :key="i"
          class="h-20 bg-white rounded-2xl animate-pulse border border-stone-100"
        />
      </div>
      <div class="h-64 bg-white rounded-2xl animate-pulse border border-stone-100" />
    </div>

    <div v-else-if="profile" class="max-w-lg mx-auto px-4 py-6 flex flex-col gap-5">
      <!-- Carte identité -->
      <div class="bg-white rounded-3xl border border-stone-100 p-5">
        <div class="flex items-center gap-4">
          <div
            class="w-16 h-16 rounded-2xl overflow-hidden bg-orange-100 shrink-0 flex items-center justify-center"
          >
            <img
              v-if="profile.user.image"
              :src="profile.user.image"
              referrerpolicy="no-referrer"
              class="w-full h-full object-cover"
            />
            <span v-else class="text-orange-600 font-black text-xl">{{
              initials(profile.user.name)
            }}</span>
          </div>
          <div class="flex-1 min-w-0">
            <h2 class="text-xl font-black text-stone-800 truncate">{{ displayName }}</h2>
            <div v-if="profile.user.animalTag" class="flex items-center gap-1.5 mt-0.5">
              <span class="text-stone-400 text-xs font-mono font-semibold">{{
                profile.user.animalTag
              }}</span>
              <button
                class="p-0.5 rounded text-stone-300 hover:text-stone-500 transition-colors"
                :title="copyTagDone ? 'Copié !' : 'Copier'"
                @click="copyTag"
              >
                <svg
                  v-if="!copyTagDone"
                  class="w-3 h-3"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <rect x="9" y="9" width="13" height="13" rx="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <svg
                  v-else
                  class="w-3 h-3 text-green-500"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                >
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </button>
            </div>
            <p class="text-stone-400 text-xs font-semibold mt-0.5">
              {{ profile.stats.all.gamesPlayed }} partie{{
                profile.stats.all.gamesPlayed > 1 ? 's' : ''
              }}
              jouée{{ profile.stats.all.gamesPlayed > 1 ? 's' : '' }}
            </p>
          </div>
          <div v-if="!editing" class="shrink-0 flex flex-col gap-1.5">
            <button
              class="flex items-center px-3 py-1.5 text-xs font-bold rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-600 transition-colors"
              @click="startEdit"
            >
              <svg
                class="w-3.5 h-3.5 mr-1"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              Pseudo
            </button>
            <NuxtLink
              v-if="publicProfileUrl"
              :to="publicProfileUrl"
              class="flex items-center px-3 py-1.5 text-xs font-bold rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-600 transition-colors text-center"
            >
              <svg
                class="w-3.5 h-3.5 mr-1"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              Profil public
            </NuxtLink>
          </div>
        </div>

        <!-- Formulaire edit pseudo -->
        <transition
          enter-active-class="transition-all duration-200 ease-out"
          enter-from-class="opacity-0 -translate-y-1"
          enter-to-class="opacity-100 translate-y-0"
        >
          <div v-if="editing" class="mt-4 pt-4 border-t border-stone-100">
            <label class="block text-xs font-bold text-stone-500 mb-1.5"
              >Pseudo (2–20 caractères)</label
            >
            <div class="flex gap-2">
              <input
                v-model="pseudoInput"
                type="text"
                maxlength="20"
                placeholder="Ton pseudo…"
                class="flex-1 px-3 py-2 rounded-xl border border-stone-200 text-sm font-semibold text-stone-800 placeholder-stone-300 focus:outline-none focus:ring-2 focus:ring-orange-300"
                @keydown.enter="savePseudo"
                @keydown.esc="editing = false"
              />
              <button
                :disabled="saving"
                class="px-4 py-2 rounded-xl bg-orange-500 text-white text-sm font-bold disabled:opacity-50 hover:bg-orange-600 transition-colors"
                @click="savePseudo"
              >
                {{ saving ? '…' : 'OK' }}
              </button>
              <button
                class="px-3 py-2 rounded-xl bg-stone-100 text-stone-500 text-sm font-bold hover:bg-stone-200 transition-colors"
                @click="editing = false"
              >
                <svg
                  class="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <p v-if="saveError" class="mt-1.5 text-xs text-red-500 font-semibold">
              {{ saveError }}
            </p>
          </div>
        </transition>
      </div>

      <!-- Niveau / XP -->
      <div v-if="themesLoaded" class="bg-white rounded-2xl border border-stone-100 p-4">
        <div class="flex items-center justify-between mb-3">
          <h3
            class="text-sm font-extrabold text-stone-500 uppercase tracking-wide flex items-center gap-1.5"
          >
            <svg
              class="w-4 h-4 text-orange-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
            Niveau
          </h3>
          <span class="text-xs font-bold text-stone-400">{{ levelInfo.xp }} XP</span>
        </div>
        <div class="flex items-center gap-3">
          <div
            class="flex-none w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-rose-500 flex flex-col items-center justify-center shadow-sm gap-0.5"
          >
            <svg
              class="w-5 h-5 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <polygon
                points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
              />
            </svg>
            <span class="text-[10px] font-black text-white/90 leading-none"
              >Niv.{{ levelInfo.level }}</span
            >
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-baseline justify-between mb-1.5">
              <span class="font-extrabold text-stone-800 text-sm">{{ levelInfo.name }}</span>
              <span v-if="levelInfo.xpForNext" class="text-xs text-stone-400"
                >{{ levelInfo.xpForNext - levelInfo.xp }} XP manquant</span
              >
              <span v-else class="text-xs text-amber-500 font-bold">Maximum !</span>
            </div>
            <div class="h-2 bg-stone-100 rounded-full overflow-hidden">
              <div
                class="h-full bg-gradient-to-r from-orange-400 to-rose-500 rounded-full transition-all duration-700"
                :style="{ width: `${levelInfo.progressToNext * 100}%` }"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Thème de cartes -->
      <div class="bg-white rounded-2xl border border-stone-100 p-4">
        <h3
          class="text-sm font-extrabold text-stone-500 uppercase tracking-wide mb-4 flex items-center gap-1.5"
        >
          <svg
            class="w-4 h-4 text-stone-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4l3 3" />
          </svg>
          Thème de cartes
        </h3>
        <ThemePicker v-model="selectedTheme" :unlocked-themes="unlockedThemes" />

        <!-- Progression vers les thèmes verrouillés -->
        <div v-if="themesLoaded && lockedProgress.length > 0" class="mt-4 flex flex-col gap-2">
          <div v-for="item in lockedProgress" :key="item.theme" class="flex items-center gap-3">
            <!-- Mini carte -->
            <div
              class="w-7 h-9 rounded-lg bg-gradient-to-br shrink-0 flex items-center justify-center opacity-40 grayscale"
              :class="THEME_DATA[item.theme as CardTheme].gradient"
            >
              <span class="text-white font-black text-[10px]">{{
                THEME_DATA[item.theme as CardTheme].symbol
              }}</span>
            </div>
            <!-- Barre de progression -->
            <div class="flex-1 min-w-0">
              <div class="flex justify-between items-baseline mb-1">
                <span class="text-[10px] font-bold text-stone-500">{{
                  THEME_DATA[item.theme as CardTheme].label
                }}</span>
                <span class="text-[10px] text-stone-400"
                  >{{ Math.round(item.progress * 100) }}%</span
                >
              </div>
              <div class="h-1.5 bg-stone-100 rounded-full overflow-hidden">
                <div
                  class="h-full bg-gradient-to-r from-orange-400 to-rose-400 rounded-full transition-all duration-500"
                  :style="{ width: `${item.progress * 100}%` }"
                />
              </div>
              <p class="text-[9px] text-stone-400 mt-0.5">{{ item.condition }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Stats Solo / IA -->
      <div
        v-if="profile.stats.solo.gamesPlayed > 0"
        class="bg-white rounded-2xl border border-stone-100 p-4"
      >
        <h3
          class="text-sm font-extrabold text-stone-500 uppercase tracking-wide mb-3 flex items-center gap-1.5"
        >
          <svg
            class="w-4 h-4"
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
          Solo / IA
        </h3>
        <div class="grid grid-cols-3 gap-2">
          <div class="text-center">
            <div class="text-xl font-black text-orange-500">{{ profile.stats.solo.winRate }}%</div>
            <div class="text-xs font-bold text-stone-400">Victoires</div>
          </div>
          <div class="text-center">
            <div class="text-xl font-black text-stone-800">{{ profile.stats.solo.wins }}</div>
            <div class="text-xs font-bold text-stone-400">Gagnées</div>
          </div>
          <div class="text-center">
            <div class="text-xl font-black text-stone-800">
              {{ profile.stats.solo.gamesPlayed }}
            </div>
            <div class="text-xs font-bold text-stone-400">Parties</div>
          </div>
          <div class="text-center">
            <div class="text-xl font-black text-teal-500">
              {{ profile.stats.solo.bestScore ?? '–' }}
            </div>
            <div class="text-xs font-bold text-stone-400">Meilleur</div>
          </div>
          <div class="text-center">
            <div class="text-xl font-black text-stone-800">{{ profile.stats.solo.avgScore }}</div>
            <div class="text-xs font-bold text-stone-400">Moyenne</div>
          </div>
        </div>
      </div>

      <!-- Stats Multijoueur -->
      <div
        v-if="profile.stats.online.gamesPlayed > 0"
        class="bg-white rounded-2xl border border-stone-100 p-4"
      >
        <h3
          class="text-sm font-extrabold text-stone-500 uppercase tracking-wide mb-3 flex items-center gap-1.5"
        >
          <svg
            class="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path
              d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"
            />
          </svg>
          Multijoueur
        </h3>
        <div class="grid grid-cols-3 gap-2">
          <div class="text-center">
            <div class="text-xl font-black text-orange-500">
              {{ profile.stats.online.winRate }}%
            </div>
            <div class="text-xs font-bold text-stone-400">Victoires</div>
          </div>
          <div class="text-center">
            <div class="text-xl font-black text-stone-800">{{ profile.stats.online.wins }}</div>
            <div class="text-xs font-bold text-stone-400">Gagnées</div>
          </div>
          <div class="text-center">
            <div class="text-xl font-black text-stone-800">
              {{ profile.stats.online.gamesPlayed }}
            </div>
            <div class="text-xs font-bold text-stone-400">Parties</div>
          </div>
          <div class="text-center">
            <div class="text-xl font-black text-teal-500">
              {{ profile.stats.online.bestScore ?? '–' }}
            </div>
            <div class="text-xs font-bold text-stone-400">Meilleur</div>
          </div>
          <div class="text-center">
            <div class="text-xl font-black text-stone-800">{{ profile.stats.online.avgScore }}</div>
            <div class="text-xs font-bold text-stone-400">Moyenne</div>
          </div>
        </div>
      </div>

      <!-- Aucune partie encore -->
      <div
        v-if="profile.stats.all.gamesPlayed === 0"
        class="bg-white rounded-2xl border border-stone-100 p-8 text-center text-stone-400"
      >
        <div class="flex items-center justify-center mb-2">
          <svg
            class="w-10 h-10 text-stone-300"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
          >
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <path d="M3 9h18" />
            <path d="M9 21V9" />
          </svg>
        </div>
        <p class="font-bold">Aucune partie enregistrée</p>
        <p class="text-sm mt-1">Joue ta première partie pour voir tes stats !</p>
      </div>

      <!-- ─── Amis ─── -->
      <FriendsPanel />

      <!-- Lien classement -->
      <NuxtLink
        v-if="profile.stats.online.gamesPlayed > 0"
        to="/leaderboard"
        class="bg-orange-50 border border-orange-200 rounded-2xl p-4 flex items-center gap-3 hover:bg-orange-100 transition-colors"
      >
        <span class="text-2xl flex items-center justify-center">
          <svg
            class="w-7 h-7 text-amber-500"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path
              d="M6 9H4a2 2 0 01-2-2V5h4m14 4h2a2 2 0 002-2V5h-4m-14 4a6 6 0 0012 0M12 15v4m-4 2h8"
            />
          </svg>
        </span>
        <div>
          <div class="font-extrabold text-orange-600 text-sm">Voir le classement</div>
          <div class="text-xs text-orange-400">Multijoueur uniquement</div>
        </div>
        <svg
          class="w-4 h-4 text-orange-400 ml-auto"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
        >
          <path d="M9 18l6-6-6-6" />
        </svg>
      </NuxtLink>

      <!-- Historique -->
      <div class="bg-white rounded-2xl border border-stone-100 overflow-hidden">
        <div class="px-4 py-3 border-b border-stone-100">
          <h3 class="font-extrabold text-stone-800">Parties récentes</h3>
        </div>
        <div
          v-if="!profile.recentGames.length"
          class="py-10 text-center text-stone-400 text-sm font-semibold"
        >
          Aucune partie enregistrée
        </div>
        <div v-else>
          <div
            v-for="game in profile.recentGames"
            :key="game.id"
            class="flex items-center gap-3 px-4 py-3 border-b border-stone-50 last:border-0"
          >
            <span class="text-lg flex items-center">
              <svg
                v-if="game.isWinner"
                class="w-5 h-5 text-amber-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <polygon
                  points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
                />
              </svg>
              <svg
                v-else
                class="w-5 h-5 text-stone-300"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <path d="M3 9h18" />
                <path d="M9 21V9" />
              </svg>
            </span>
            <div class="flex-1">
              <div class="text-sm font-bold text-stone-700">
                {{ game.isWinner ? 'Victoire' : 'Défaite' }}
                <span class="text-xs text-stone-400 ml-1 flex items-center gap-1">
                  &middot;
                  <svg
                    v-if="game.gameMode === 'solo'"
                    class="w-3 h-3"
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
                  <svg
                    v-else
                    class="w-3 h-3"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="2" y1="12" x2="22" y2="12" />
                    <path
                      d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"
                    />
                  </svg>
                  {{ game.gameMode === 'solo' ? 'Solo' : 'Multi' }}
                </span>
              </div>
              <div class="text-xs text-stone-400">
                {{ game.rounds }} manche{{ game.rounds > 1 ? 's' : '' }} ·
                {{ formatDate(game.playedAt) }}
              </div>
            </div>
            <span
              class="font-extrabold tabular-nums text-sm"
              :class="game.isWinner ? 'text-teal-600' : 'text-stone-600'"
            >
              {{ game.totalScore }} pts
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
