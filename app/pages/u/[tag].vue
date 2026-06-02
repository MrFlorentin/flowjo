<script setup lang="ts">
const route = useRoute()
const tag = route.params.tag as string

useHead({ title: `${tag} – Profil Flowjo` })

type PublicProfile = {
  user: { animalTag: string | null; username: string | null }
  stats: {
    all: {
      gamesPlayed: number
      wins: number
      winRate: number
      avgScore: number
      bestScore: number | null
    }
    solo: {
      gamesPlayed: number
      wins: number
      winRate: number
      avgScore: number
      bestScore: number | null
    }
    online: {
      gamesPlayed: number
      wins: number
      winRate: number
      avgScore: number
      bestScore: number | null
    }
  }
}

const { data: profile, pending, error } = useFetch<PublicProfile>(`/api/users/${tag}`)

const displayName = computed(
  () => profile.value?.user.username || profile.value?.user.animalTag || tag,
)

function initials(name: string) {
  return name.replace(/\d+$/, '').slice(0, 2).toUpperCase()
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
      <h1 class="text-lg font-black text-stone-800 flex-1 truncate">{{ displayName }}</h1>
    </header>

    <!-- Loading -->
    <div v-if="pending" class="flex flex-col gap-4 max-w-lg mx-auto px-4 py-6">
      <div class="h-28 bg-white rounded-3xl animate-pulse border border-stone-100" />
      <div class="grid grid-cols-3 gap-3">
        <div
          v-for="i in 6"
          :key="i"
          class="h-20 bg-white rounded-2xl animate-pulse border border-stone-100"
        />
      </div>
    </div>

    <!-- Not found -->
    <div v-else-if="error" class="max-w-lg mx-auto px-4 py-16 text-center">
      <div class="flex items-center justify-center mb-4">
        <svg
          class="w-16 h-16 text-stone-300"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
        >
          <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
          <circle cx="12" cy="7" r="4" />
          <line x1="12" y1="7" x2="12" y2="7.01" />
        </svg>
      </div>
      <p class="font-black text-stone-700 text-xl">Joueur introuvable</p>
      <p class="text-stone-400 text-sm mt-2">Ce tag n'existe pas ou n'est plus actif.</p>
      <NuxtLink
        to="/"
        class="mt-6 inline-block px-5 py-2.5 rounded-2xl bg-orange-500 text-white font-bold text-sm hover:bg-orange-600 transition-colors"
      >
        Accueil
      </NuxtLink>
    </div>

    <div v-else-if="profile" class="max-w-lg mx-auto px-4 py-6 flex flex-col gap-5">
      <!-- Identité -->
      <div class="bg-white rounded-3xl border border-stone-100 p-5 flex items-center gap-4">
        <div class="w-16 h-16 rounded-2xl bg-orange-100 shrink-0 flex items-center justify-center">
          <span class="text-orange-600 font-black text-xl">{{
            initials(profile.user.animalTag ?? tag)
          }}</span>
        </div>
        <div class="flex-1 min-w-0">
          <h2 class="text-xl font-black text-stone-800 truncate">{{ displayName }}</h2>
          <p class="text-stone-400 text-xs font-mono mt-0.5">{{ profile.user.animalTag }}</p>
          <p class="text-stone-400 text-sm font-semibold mt-1">
            {{ profile.stats.all.gamesPlayed }} partie{{
              profile.stats.all.gamesPlayed > 1 ? 's' : ''
            }}
            jouée{{ profile.stats.all.gamesPlayed > 1 ? 's' : '' }}
          </p>
        </div>
      </div>

      <!-- Stats globales -->
      <div
        v-if="profile.stats.all.gamesPlayed > 0"
        class="bg-white rounded-2xl border border-stone-100 p-4"
      >
        <h3
          class="text-sm font-extrabold text-stone-500 uppercase tracking-wide mb-3 flex items-center gap-2"
        >
          <svg
            class="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <line x1="18" y1="20" x2="18" y2="10" />
            <line x1="12" y1="20" x2="12" y2="4" />
            <line x1="6" y1="20" x2="6" y2="14" />
          </svg>
          Statistiques
        </h3>
        <div class="grid grid-cols-3 gap-3">
          <div class="text-center">
            <div class="text-2xl font-black text-orange-500">{{ profile.stats.all.winRate }}%</div>
            <div class="text-xs font-bold text-stone-400">Victoires</div>
          </div>
          <div class="text-center">
            <div class="text-2xl font-black text-stone-800">
              {{ profile.stats.all.gamesPlayed }}
            </div>
            <div class="text-xs font-bold text-stone-400">Parties</div>
          </div>
          <div class="text-center">
            <div class="text-2xl font-black text-teal-500">
              {{ profile.stats.all.bestScore ?? '–' }}
            </div>
            <div class="text-xs font-bold text-stone-400">Meilleur score</div>
          </div>
        </div>
      </div>

      <!-- Stats Solo -->
      <div
        v-if="profile.stats.solo.gamesPlayed > 0"
        class="bg-white rounded-2xl border border-stone-100 p-4"
      >
        <h3
          class="text-sm font-extrabold text-stone-500 uppercase tracking-wide mb-3 flex items-center gap-2"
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
          class="text-sm font-extrabold text-stone-500 uppercase tracking-wide mb-3 flex items-center gap-2"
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

      <!-- Aucune partie -->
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
        <p class="font-bold">Aucune partie encore</p>
      </div>
    </div>
  </div>
</template>
