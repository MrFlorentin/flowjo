<script setup lang="ts">
useHead({ title: 'Flowjo – Skyjo' })
const router = useRouter()
const rulesOpen = ref(false)
const menuOpen = ref(false)
const { user, isAuthenticated, displayName, signOut } = useAuth()
</script>

<template>
  <div class="relative flex flex-col min-h-dvh items-center justify-center px-4 overflow-hidden">
    <!-- Bouton utilisateur (coin haut droit) -->
    <div class="absolute top-4 right-4 z-10">
      <!-- Connecté : avatar + menu -->
      <div v-if="isAuthenticated" class="relative">
        <button
          class="flex items-center gap-2 py-1.5 pl-1.5 pr-3 rounded-2xl bg-white border border-stone-100 shadow-sm hover:shadow-md active:scale-95 transition-all"
          @click="menuOpen = !menuOpen"
        >
          <img
            v-if="user?.image"
            :src="user.image"
            :alt="user.name ?? ''"
            referrerpolicy="no-referrer"
            class="w-7 h-7 rounded-xl object-cover"
          />
          <div
            v-else
            class="w-7 h-7 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600 font-black text-sm"
          >
            {{ (user?.name ?? '?')[0].toUpperCase() }}
          </div>
          <span class="text-sm font-bold text-stone-700 max-w-[80px] truncate">{{
            displayName
          }}</span>
          <svg
            class="w-3 h-3 text-stone-400 transition-transform"
            :class="menuOpen ? 'rotate-180' : ''"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
        <!-- Dropdown -->
        <Transition name="dropdown">
          <div
            v-if="menuOpen"
            class="absolute top-full right-0 mt-2 w-44 bg-white rounded-2xl shadow-lg border border-stone-100 overflow-hidden py-1"
          >
            <NuxtLink
              to="/leaderboard"
              class="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-amber-50 transition-colors"
              @click="menuOpen = false"
            >
              <svg
                class="w-4 h-4 shrink-0"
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
            <NuxtLink
              to="/profile"
              class="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-amber-50 transition-colors"
              @click="menuOpen = false"
            >
              <svg
                class="w-4 h-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              Mon profil
            </NuxtLink>
            <hr class="my-1 border-stone-100" />
            <button
              class="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors"
              @click="signOut(); menuOpen = false"
            >
              <svg
                class="w-4 h-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4m7 14l5-5-5-5m5 5H9" />
              </svg>
              Déconnexion
            </button>
          </div>
        </Transition>
      </div>
      <!-- Non connecté : lien login -->
      <NuxtLink
        v-else
        to="/login"
        class="flex items-center gap-1.5 py-2 px-3.5 rounded-2xl bg-white border border-stone-100 shadow-sm text-sm font-bold text-stone-600 hover:shadow-md active:scale-95 transition-all"
      >
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3" />
        </svg>
        Connexion
      </NuxtLink>
    </div>

    <!-- Formes décoratives douces -->
    <div class="absolute inset-0 pointer-events-none overflow-hidden">
      <div class="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-orange-300/25" />
      <div class="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-emerald-300/20" />
      <div class="absolute top-1/3 left-1/5 w-20 h-20 rounded-full bg-rose-300/20" />
      <div class="absolute top-1/4 right-1/5 w-14 h-14 rounded-full bg-sky-300/25" />
    </div>

    <div class="relative flex flex-col items-center gap-10 w-full max-w-xs">
      <!-- Logo -->
      <div class="text-center">
        <!-- Mini cartes illustrées -->
        <div class="flex items-end justify-center gap-2 mb-5">
          <div
            class="w-12 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-300/50 -rotate-6 shrink-0"
          >
            <span class="text-white font-black text-2xl leading-none">2</span>
          </div>
          <div
            class="w-14 h-[72px] rounded-2xl bg-gradient-to-br from-rose-400 to-pink-600 flex items-center justify-center shadow-xl shadow-rose-300/60 z-10 scale-110 shrink-0"
          >
            <span class="text-white font-black text-2xl leading-none">★</span>
          </div>
          <div
            class="w-12 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-300/50 rotate-6 shrink-0"
          >
            <span class="text-white font-black text-2xl leading-none">7</span>
          </div>
        </div>
        <h1 class="text-6xl font-black tracking-tight text-stone-800">
          Flow<span class="text-orange-500">jo</span>
        </h1>
        <p class="mt-2 text-stone-500 text-sm font-semibold">Skyjo · en ligne ou contre l'IA</p>
      </div>

      <!-- Boutons -->
      <div class="flex flex-col w-full gap-3">
        <!-- Multijoueur -->
        <button
          class="group flex items-center gap-3 w-full px-5 py-4 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-400 hover:to-rose-400 active:scale-[0.97] transition-all duration-150 shadow-lg shadow-orange-300/50"
          @click="router.push('/lobby')"
        >
          <span class="flex-none flex items-center justify-center w-10 h-10 rounded-xl bg-white/20">
            <svg class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path
                d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"
              />
            </svg>
          </span>
          <div class="flex-1 text-left">
            <div class="text-white font-extrabold text-base">Multijoueur en ligne</div>
            <div class="text-white/70 text-xs font-semibold">Jusqu'à 8 joueurs</div>
          </div>
          <svg
            class="w-4 h-4 text-white/70 group-hover:translate-x-0.5 transition-transform"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>

        <!-- Solo -->
        <button
          class="group flex items-center gap-3 w-full px-5 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 active:scale-[0.97] transition-all duration-150 shadow-lg shadow-emerald-300/50"
          @click="router.push('/solo')"
        >
          <span class="flex-none flex items-center justify-center w-10 h-10 rounded-xl bg-white/20">
            <svg class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path
                d="M20 9V7c0-1.1-.9-2-2-2h-3c0-1.66-1.34-3-3-3S9 3.34 9 5H6c-1.1 0-2 .9-2 2v2c-1.66 0-3 1.34-3 3s1.34 3 3 3v4c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-4c1.66 0 3-1.34 3-3s-1.34-3-3-3z"
              />
            </svg>
          </span>
          <div class="flex-1 text-left">
            <div class="text-white font-extrabold text-base">Solo contre l'IA</div>
            <div class="text-white/70 text-xs font-semibold">3 niveaux de difficulté</div>
          </div>
          <svg
            class="w-4 h-4 text-white/70 group-hover:translate-x-0.5 transition-transform"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>

      <!-- Règles rapides -->
      <div class="w-full">
        <button
          class="flex items-center gap-2 text-stone-500 hover:text-stone-700 text-sm font-bold transition-colors mx-auto"
          @click="rulesOpen = !rulesOpen"
        >
          <svg
            class="w-4 h-4 transition-transform"
            :class="rulesOpen ? 'rotate-90' : ''"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
          Règles rapides
        </button>
        <Transition name="fade">
          <div
            v-if="rulesOpen"
            class="mt-3 p-4 rounded-2xl bg-white border border-amber-200 text-xs text-stone-600 space-y-1.5 shadow-sm"
          >
            <p class="flex items-center gap-1.5">
              <svg
                class="w-3.5 h-3.5 shrink-0 text-orange-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <path d="M3 9h18" />
                <path d="M9 21V9" />
              </svg>
              <b class="text-stone-800">12 cartes</b> par joueur (4×3), face cachée au départ
            </p>
            <p class="flex items-center gap-1.5">
              <svg
                class="w-3.5 h-3.5 shrink-0 text-stone-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              Retournez <b class="text-stone-800">2 cartes</b> au début
            </p>
            <p class="flex items-center gap-1.5">
              <svg
                class="w-3.5 h-3.5 shrink-0 text-stone-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M1 4v6h6" />
                <path d="M23 20v-6h-6" />
                <path d="M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15" />
              </svg>
              À votre tour : pioche ou défausse → échangez ou retournez
            </p>
            <p class="flex items-center gap-1.5">
              <svg
                class="w-3.5 h-3.5 shrink-0 text-emerald-500"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <polygon
                  points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
                />
              </svg>
              <b class="text-stone-800">3 identiques en colonne</b> → elles disparaissent !
            </p>
            <p class="flex items-center gap-1.5">
              <svg
                class="w-3.5 h-3.5 shrink-0 text-orange-500"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
              Quand quelqu'un tout retourne → dernier tour pour les autres
            </p>
            <p class="flex items-center gap-1.5">
              <svg
                class="w-3.5 h-3.5 shrink-0 text-red-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path
                  d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              Score <b class="text-stone-800">doublé</b> si le déclencheur n'est pas le plus bas
            </p>
            <p class="flex items-center gap-1.5">
              <svg
                class="w-3.5 h-3.5 shrink-0 text-stone-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
                <line x1="4" y1="22" x2="4" y2="15" />
              </svg>
              Partie terminée quand un joueur dépasse le score limite
            </p>
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition:
    opacity 0.2s,
    transform 0.2s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
.dropdown-enter-active,
.dropdown-leave-active {
  transition:
    opacity 0.15s,
    transform 0.15s;
}
.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.97);
}
</style>
