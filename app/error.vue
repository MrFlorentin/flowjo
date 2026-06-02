<script setup lang="ts">
const error = useError()
const router = useRouter()

useHead({ title: 'Page introuvable – Flowjo' })

function goHome() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <div class="min-h-dvh bg-amber-50 flex flex-col items-center justify-center px-4">
    <div class="absolute inset-0 pointer-events-none overflow-hidden">
      <div class="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-orange-300/20" />
      <div class="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-teal-300/15" />
    </div>

    <div class="relative flex flex-col items-center gap-6 text-center max-w-xs">
      <!-- Cartes illustrées -->
      <div class="flex items-end justify-center gap-3">
        <div
          class="w-12 h-16 rounded-2xl bg-gradient-to-br from-stone-300 to-stone-400 flex items-center justify-center shadow-md -rotate-12 opacity-60"
        >
          <span class="text-white font-black text-2xl">?</span>
        </div>
        <div
          class="w-14 h-[4.5rem] rounded-2xl bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center shadow-xl scale-110"
        >
          <span class="text-white font-black text-3xl">4</span>
        </div>
        <div
          class="w-12 h-16 rounded-2xl bg-gradient-to-br from-stone-300 to-stone-400 flex items-center justify-center shadow-md rotate-12 opacity-60"
        >
          <span class="text-white font-black text-2xl">?</span>
        </div>
      </div>

      <div>
        <h1 class="text-5xl font-black text-stone-800">404</h1>
        <p class="text-stone-500 font-semibold mt-2">Cette page n'existe pas.</p>
        <p class="text-stone-400 text-sm mt-1">
          {{ error?.statusMessage || 'La page demandée est introuvable.' }}
        </p>
      </div>

      <div class="flex flex-col gap-2.5 w-full">
        <button
          class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 text-white font-extrabold text-base shadow-lg shadow-orange-300/40 hover:from-orange-400 hover:to-rose-400 active:scale-[0.97] transition-all"
          @click="goHome"
        >
          <svg
            class="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          Retour à l'accueil
        </button>
        <button
          class="w-full py-3 rounded-2xl bg-stone-100 text-stone-600 font-bold text-sm hover:bg-stone-200 active:scale-[0.97] transition-all"
          @click="router.back()"
        >
          ← Retour en arrière
        </button>
      </div>
    </div>
  </div>
</template>
