<script setup lang="ts">
useHead({ title: 'Classements – Flowjo' })

type LeaderboardEntry = {
  rank: number
  id: string
  name: string
  animalTag: string | null
  image: string | null
  gamesPlayed: number
  wins: number
  winRate: number
  avgScore: number
  bestScore: number
  level: number
  levelName: string
  levelIcon: string
  isMe?: boolean
}

const { isAuthenticated, user } = useAuth()
const tab = ref<'global' | 'friends'>('global')

const {
  data: globalData,
  pending: globalPending,
  refresh: refreshGlobal,
} = useFetch<LeaderboardEntry[]>('/api/leaderboard')
const {
  data: friendsData,
  pending: friendsPending,
  refresh: refreshFriends,
} = useFetch<LeaderboardEntry[]>('/api/leaderboard/friends', { immediate: false })

watch(
  [tab, isAuthenticated],
  ([t, auth]) => {
    if (t === 'friends' && auth) refreshFriends()
  },
  { immediate: true },
)

const currentData = computed(() => (tab.value === 'global' ? globalData.value : friendsData.value))
const isPending = computed(() =>
  tab.value === 'global' ? globalPending.value : friendsPending.value,
)

function initials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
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
      <h1 class="text-lg font-black text-stone-800 flex-1 flex items-center gap-2">
        <svg
          class="w-5 h-5 text-amber-500"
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
      </h1>
      <NuxtLink
        v-if="isAuthenticated"
        to="/profile"
        class="flex items-center gap-1.5 text-sm font-semibold text-stone-500 hover:text-stone-800 transition-colors"
      >
        <img
          v-if="user?.image"
          :src="user.image"
          referrerpolicy="no-referrer"
          class="w-7 h-7 rounded-xl object-cover"
        />
        <div
          v-else
          class="w-7 h-7 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600 font-black text-xs"
        >
          {{ (user?.name ?? '?')[0].toUpperCase() }}
        </div>
      </NuxtLink>
    </header>

    <div class="max-w-lg mx-auto px-4 py-6">
      <!-- Tabs -->
      <div class="flex gap-1 p-1 bg-stone-100 rounded-2xl mb-6">
        <button
          class="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-bold transition-all"
          :class="tab === 'global' ? 'bg-white shadow-sm text-stone-800' : 'text-stone-500'"
          @click="tab = 'global'"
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
          Général
        </button>
        <button
          class="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-bold transition-all"
          :class="tab === 'friends' ? 'bg-white shadow-sm text-stone-800' : 'text-stone-500'"
          @click="tab = 'friends'"
        >
          <svg
            class="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 00-3-3.87" />
            <path d="M16 3.13a4 4 0 010 7.75" />
          </svg>
          Amis
        </button>
      </div>

      <!-- Pas connecté pour l'onglet amis -->
      <div v-if="tab === 'friends' && !isAuthenticated" class="text-center py-16">
        <div class="flex items-center justify-center mb-3">
          <svg
            class="w-12 h-12 text-stone-300"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" />
            <path d="M7 11V7a5 5 0 0110 0v4" />
          </svg>
        </div>
        <p class="text-stone-600 font-semibold mb-4">
          Connecte-toi pour voir le classement de tes amis
        </p>
        <NuxtLink
          to="/login"
          class="inline-flex items-center gap-2 px-5 py-2.5 bg-orange-500 text-white rounded-2xl font-bold shadow hover:bg-orange-400 transition-colors"
        >
          Se connecter
        </NuxtLink>
      </div>

      <!-- Loading -->
      <div v-else-if="isPending" class="flex flex-col gap-3">
        <div
          v-for="i in 10"
          :key="i"
          class="h-14 bg-white rounded-2xl animate-pulse border border-stone-100"
        />
      </div>

      <!-- Vide -->
      <div v-else-if="!currentData?.length" class="text-center py-16">
        <div class="flex items-center justify-center mb-3">
          <svg
            class="w-12 h-12 text-stone-300"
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
        <p class="text-stone-500 font-semibold">Aucune partie enregistrée pour l'instant</p>
      </div>

      <!-- Tableau -->
      <div v-else class="flex flex-col gap-2">
        <!-- Podium top 3 -->
        <div
          v-if="tab === 'global' && (currentData?.length ?? 0) >= 3"
          class="flex items-end justify-center gap-3 mb-6"
        >
          <!-- 2e -->
          <div class="flex flex-col items-center gap-1.5 pb-0">
            <div
              class="w-12 h-12 rounded-2xl bg-stone-200 flex items-center justify-center overflow-hidden"
            >
              <img
                v-if="currentData![1].image"
                :src="currentData![1].image"
                referrerpolicy="no-referrer"
                class="w-full h-full object-cover"
              />
              <span v-else class="text-stone-600 font-black text-base">{{
                initials(currentData![1].name)
              }}</span>
            </div>
            <span class="text-xs font-bold text-stone-600 max-w-[56px] truncate text-center">{{
              currentData![1].name.split(' ')[0]
            }}</span>
            <div class="w-16 h-10 bg-stone-200 rounded-t-xl flex items-center justify-center">
              <span class="text-xl font-black text-stone-500">2</span>
            </div>
          </div>
          <!-- 1er -->
          <div class="flex flex-col items-center gap-1.5">
            <svg
              class="w-5 h-5 text-amber-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M2 19l3-9 4 4 3-7 3 7 4-4 3 9H2z" />
            </svg>
            <div
              class="w-14 h-14 rounded-2xl ring-2 ring-amber-400 flex items-center justify-center overflow-hidden"
            >
              <img
                v-if="currentData![0].image"
                :src="currentData![0].image"
                referrerpolicy="no-referrer"
                class="w-full h-full object-cover"
              />
              <span v-else class="text-stone-700 font-black text-lg">{{
                initials(currentData![0].name)
              }}</span>
            </div>
            <span class="text-xs font-bold text-stone-800 max-w-[64px] truncate text-center">{{
              currentData![0].name.split(' ')[0]
            }}</span>
            <div class="w-16 h-14 bg-amber-400 rounded-t-xl flex items-center justify-center">
              <span class="text-2xl font-black text-white">1</span>
            </div>
          </div>
          <!-- 3e -->
          <div class="flex flex-col items-center gap-1.5">
            <div
              class="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center overflow-hidden"
            >
              <img
                v-if="currentData![2].image"
                :src="currentData![2].image"
                referrerpolicy="no-referrer"
                class="w-full h-full object-cover"
              />
              <span v-else class="text-orange-600 font-black text-base">{{
                initials(currentData![2].name)
              }}</span>
            </div>
            <span class="text-xs font-bold text-stone-600 max-w-[56px] truncate text-center">{{
              currentData![2].name.split(' ')[0]
            }}</span>
            <div class="w-16 h-7 bg-orange-200 rounded-t-xl flex items-center justify-center">
              <span class="text-lg font-black text-orange-600">3</span>
            </div>
          </div>
        </div>

        <!-- Lignes -->
        <div
          v-for="entry in currentData"
          :key="entry.id"
          class="flex items-center gap-3 bg-white rounded-2xl px-4 py-3 border transition-all"
          :class="
            entry.id === user?.id || entry.isMe
              ? 'border-orange-300 ring-1 ring-orange-200'
              : 'border-stone-100'
          "
        >
          <!-- Rang -->
          <span
            class="w-6 text-center font-black text-sm"
            :class="entry.rank <= 3 ? 'text-amber-500' : 'text-stone-400'"
          >
            {{ entry.rank }}
          </span>

          <!-- Avatar -->
          <div
            class="w-9 h-9 rounded-xl flex items-center justify-center overflow-hidden shrink-0 bg-stone-100"
          >
            <img
              v-if="entry.image"
              :src="entry.image"
              referrerpolicy="no-referrer"
              class="w-full h-full object-cover"
            />
            <span v-else class="text-stone-600 font-black text-sm">{{ initials(entry.name) }}</span>
          </div>

          <!-- Nom -->
          <NuxtLink v-if="entry.animalTag" :to="`/u/${entry.animalTag}`" class="flex-1 min-w-0">
            <div
              class="font-bold text-stone-800 truncate text-sm hover:text-orange-600 transition-colors"
            >
              {{ entry.name }}
              <span v-if="entry.id === user?.id" class="text-xs text-orange-500 ml-1">(moi)</span>
            </div>
            <div class="flex items-center gap-1 mt-0.5">
              <span class="text-[10px] text-stone-400 font-semibold"
                >Niv.{{ entry.level }} {{ entry.levelName }}</span
              >
            </div>
          </NuxtLink>
          <div v-else class="flex-1 min-w-0">
            <div class="font-bold text-stone-800 truncate text-sm">
              {{ entry.name }}
              <span v-if="entry.id === user?.id" class="text-xs text-orange-500 ml-1">(moi)</span>
            </div>
            <div class="flex items-center gap-1 mt-0.5">
              <span class="text-[10px] text-stone-400 font-semibold"
                >Niv.{{ entry.level }} {{ entry.levelName }}</span
              >
            </div>
          </div>

          <!-- Stats -->
          <div class="flex items-center gap-3 text-xs font-semibold shrink-0">
            <div class="text-center">
              <div class="text-stone-800 font-extrabold">{{ entry.winRate }}%</div>
              <div class="text-stone-400">victoires</div>
            </div>
            <div class="text-center hidden sm:block">
              <div class="text-stone-800 font-extrabold">{{ entry.avgScore }}</div>
              <div class="text-stone-400">moy.</div>
            </div>
            <div class="text-center hidden sm:block">
              <div class="text-teal-600 font-extrabold">{{ entry.bestScore }}</div>
              <div class="text-stone-400">meilleur</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
