<script setup lang="ts">
definePageMeta({ layout: false })

const { signInWithGoogle, isAuthenticated } = useAuth()

// Rediriger si déjà connecté
watchEffect(() => {
  if (isAuthenticated.value) navigateTo('/')
})

const loading = ref(false)
const error = ref('')

async function handleGoogle() {
  loading.value = true
  error.value = ''
  try {
    await signInWithGoogle('/')
  } catch {
    error.value = 'Connexion impossible. Réessaie.'
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-dvh bg-amber-50 flex items-center justify-center p-4 safe-top safe-bottom">
    <div class="w-full max-w-sm">
      <!-- Logo / titre -->
      <div class="text-center mb-8">
        <div class="mb-4 flex items-center justify-center">
          <div
            class="w-16 h-20 rounded-2xl bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center shadow-lg shadow-orange-200/50"
          >
            <span class="text-white font-black text-3xl leading-none">J</span>
          </div>
        </div>
        <h1 class="text-3xl font-black text-stone-800 tracking-tight">Flowjo</h1>
        <p class="text-stone-500 mt-1 text-sm">Connecte-toi pour accéder aux classements</p>
      </div>

      <!-- Carte login -->
      <div class="bg-white rounded-3xl shadow-sm border border-stone-100 p-6 flex flex-col gap-3">
        <!-- Bouton Google -->
        <button
          :disabled="loading"
          class="flex items-center justify-center gap-3 w-full py-3 px-4 rounded-2xl border border-stone-200 bg-white hover:bg-stone-50 active:scale-[0.98] transition-all font-semibold text-stone-700 disabled:opacity-50 disabled:cursor-not-allowed"
          @click="handleGoogle"
        >
          <svg v-if="!loading" class="w-5 h-5 shrink-0" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          <svg v-else class="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle
              class="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              stroke-width="4"
            />
            <path
              class="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          <span>{{ loading ? 'Connexion…' : 'Continuer avec Google' }}</span>
        </button>

        <!-- Apple — bientôt disponible -->
        <button
          disabled
          class="flex items-center justify-center gap-3 w-full py-3 px-4 rounded-2xl border border-stone-200 bg-stone-50 font-semibold text-stone-400 cursor-not-allowed"
        >
          <svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path
              d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"
            />
          </svg>
          <span>Continuer avec Apple</span>
          <span class="text-xs ml-auto">(bientôt)</span>
        </button>

        <!-- Erreur -->
        <p v-if="error" class="text-red-500 text-sm text-center mt-1">
          {{ error }}
        </p>
      </div>

      <!-- Retour accueil -->
      <div class="text-center mt-5">
        <NuxtLink to="/" class="text-sm text-stone-400 hover:text-stone-600 transition-colors">
          ← Jouer sans compte
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
