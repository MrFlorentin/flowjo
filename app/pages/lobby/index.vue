<script setup lang="ts">
import { useRoomStore } from '~/stores/room'
import type { GameMode } from '~/utils/skyjo/types'

useHead({ title: 'Multijoueur – Flowjo' })

const router = useRouter()
const roomStore = useRoomStore()

const mode = ref<'choose' | 'create' | 'join'>('choose')
const playerName = ref(roomStore.localPlayerName || '')
const joinCode = ref('')
const maxPlayers = ref(6)
const aiCount = ref(0)
const gameMode = ref<GameMode>('classic')
const errorMsg = ref('')
const isCreating = ref(false)

async function createRoom() {
  const name = playerName.value.trim()
  if (!name) {
    errorMsg.value = 'Entre ton prénom.'
    return
  }
  isCreating.value = true
  errorMsg.value = ''
  try {
    const res = await $fetch<{ code: string }>('/api/room/create', {
      method: 'POST',
      body: {
        playerName: name,
        playerId: roomStore.localPlayerId,
        maxPlayers: maxPlayers.value,
        aiCount: aiCount.value,
        mode: gameMode.value,
      },
    })
    roomStore.setName(name)
    router.push(`/lobby/${res.code}`)
  } catch {
    errorMsg.value = 'Impossible de créer la salle. Réessaie.'
  } finally {
    isCreating.value = false
  }
}

async function joinRoom() {
  const name = playerName.value.trim()
  const code = joinCode.value.trim().toUpperCase()
  if (!name) {
    errorMsg.value = 'Entre ton prénom.'
    return
  }
  if (code.length !== 4) {
    errorMsg.value = 'Code invalide (4 lettres).'
    return
  }
  errorMsg.value = ''
  roomStore.setName(name)
  router.push(`/lobby/${code}`)
}
</script>

<template>
  <div class="relative flex flex-col min-h-dvh items-center justify-center px-4 overflow-hidden">
    <!-- Décor -->
    <div class="absolute inset-0 pointer-events-none overflow-hidden">
      <div class="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-orange-300/25" />
      <div class="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-emerald-300/20" />
      <div class="absolute top-1/3 right-1/4 w-20 h-20 rounded-full bg-rose-300/20" />
    </div>

    <div class="relative w-full max-w-sm">
      <!-- Header -->
      <div class="flex items-center gap-3 mb-6">
        <a
          href="/"
          class="flex items-center justify-center w-9 h-9 rounded-xl text-stone-500 hover:text-stone-800 hover:bg-amber-100 transition-colors"
        >
          <svg
            class="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <path d="M19 12H5m0 0l7 7m-7-7l7-7" />
          </svg>
        </a>
        <h2 class="text-2xl font-black text-stone-800">Multijoueur</h2>
      </div>

      <!-- ── Choix ── -->
      <div v-if="mode === 'choose'" class="flex flex-col gap-3">
        <button
          class="group flex items-center gap-3 w-full px-5 py-4 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-400 hover:to-rose-400 active:scale-[0.97] transition-all duration-150 shadow-lg shadow-orange-300/50"
          @click="mode = 'create'"
        >
          <span class="flex-none flex items-center justify-center w-10 h-10 rounded-xl bg-white/20">
            <svg
              class="w-5 h-5 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
          <div class="flex-1 text-left">
            <div class="text-white font-extrabold text-base">Créer une salle</div>
            <div class="text-white/70 text-xs font-semibold">Configure et invite tes amis</div>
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

        <button
          class="group flex items-center gap-3 w-full px-5 py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 active:scale-[0.97] transition-all duration-150 shadow-lg shadow-teal-300/50"
          @click="mode = 'join'"
        >
          <span class="flex-none flex items-center justify-center w-10 h-10 rounded-xl bg-white/20">
            <svg
              class="w-5 h-5 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
            >
              <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3" />
            </svg>
          </span>
          <div class="flex-1 text-left">
            <div class="text-white font-extrabold text-base">Rejoindre une salle</div>
            <div class="text-white/70 text-xs font-semibold">Entre le code à 4 lettres</div>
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

      <!-- ── Créer ── -->
      <div
        v-else-if="mode === 'create'"
        class="bg-white border border-amber-200 rounded-2xl p-5 flex flex-col gap-5 shadow-lg"
      >
        <div class="flex items-center gap-3">
          <button
            class="flex items-center justify-center w-9 h-9 rounded-xl text-stone-500 hover:text-stone-800 hover:bg-amber-100 transition-colors"
            @click="mode = 'choose'"
          >
            <svg
              class="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
            >
              <path d="M19 12H5m0 0l7 7m-7-7l7-7" />
            </svg>
          </button>
          <h3 class="text-lg font-black text-stone-800">Créer une salle</h3>
        </div>

        <!-- Prénom -->
        <div>
          <label class="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-2"
            >Ton prénom</label
          >
          <input
            v-model="playerName"
            type="text"
            placeholder="Ex: Florentin"
            maxlength="20"
            autofocus
            class="w-full px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-stone-800 placeholder-stone-400 text-sm font-semibold focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-300/40 transition-colors"
          />
        </div>

        <!-- Joueurs max -->
        <div>
          <div class="flex items-center justify-between mb-2">
            <label class="text-xs font-bold text-stone-500 uppercase tracking-wider"
              >Joueurs max</label
            >
            <span class="text-sm font-black text-orange-500">{{ maxPlayers }}</span>
          </div>
          <input
            v-model.number="maxPlayers"
            type="range"
            min="2"
            max="8"
            class="w-full h-1.5 rounded-full appearance-none bg-amber-100 accent-orange-500 cursor-pointer"
          />
          <div class="flex justify-between text-[10px] text-stone-400 font-bold mt-1 px-0.5">
            <span>2</span><span>8</span>
          </div>
        </div>

        <!-- IAs -->
        <div>
          <div class="flex items-center justify-between mb-2">
            <label class="text-xs font-bold text-stone-500 uppercase tracking-wider"
              >IAs dans la salle</label
            >
            <span class="text-sm font-black text-teal-500">{{ aiCount }}</span>
          </div>
          <input
            v-model.number="aiCount"
            type="range"
            min="0"
            :max="maxPlayers - 1"
            class="w-full h-1.5 rounded-full appearance-none bg-amber-100 accent-teal-500 cursor-pointer"
          />
          <div class="flex justify-between text-[10px] text-stone-400 font-bold mt-1 px-0.5">
            <span>0</span><span>{{ maxPlayers - 1 }}</span>
          </div>
        </div>

        <!-- Mode de jeu -->
        <div>
          <label class="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-2"
            >Mode de jeu</label
          >
          <div class="flex gap-2">
            <button
              class="flex-1 py-2 rounded-xl text-sm font-bold transition-all duration-150 border"
              :class="
                gameMode === 'classic'
                  ? 'bg-orange-500 border-orange-400/50 text-white shadow-md shadow-orange-300/50'
                  : 'bg-amber-50 border-amber-200 text-stone-500 hover:text-stone-700 hover:bg-amber-100'
              "
              @click="gameMode = 'classic'"
            >
              Classique
            </button>
            <button
              class="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-bold transition-all duration-150 border"
              :class="
                gameMode === 'joker-maudit'
                  ? 'bg-purple-600 border-purple-500/50 text-white shadow-md shadow-purple-300/50'
                  : 'bg-amber-50 border-amber-200 text-stone-500 hover:text-stone-700 hover:bg-amber-100'
              "
              @click="gameMode = 'joker-maudit'"
            >
              <svg
                class="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" stroke-linecap="round" stroke-width="3" />
              </svg>
              Joker Maudit
            </button>
          </div>
          <p
            v-if="gameMode === 'joker-maudit'"
            class="text-[11px] text-purple-500 font-semibold mt-1.5"
          >
            3 cartes dont la valeur ne se révèle qu'au décompte. Bonne ou mauvaise surprise.
          </p>
        </div>

        <p v-if="errorMsg" class="text-xs text-red-400 text-center -mt-2">{{ errorMsg }}</p>

        <button
          class="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-400 hover:to-rose-400 active:scale-[0.97] text-white font-extrabold text-base transition-all duration-150 shadow-lg shadow-orange-300/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
          :disabled="isCreating"
          @click="createRoom"
        >
          <svg v-if="!isCreating" class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
          <svg
            v-else
            class="w-5 h-5 animate-spin"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M12 2a10 10 0 0110 10" />
          </svg>
          {{ isCreating ? 'Création…' : 'Créer la salle' }}
        </button>
      </div>

      <!-- ── Rejoindre ── -->
      <div
        v-else-if="mode === 'join'"
        class="bg-white border border-amber-200 rounded-2xl p-5 flex flex-col gap-5 shadow-lg"
      >
        <div class="flex items-center gap-3">
          <button
            class="flex items-center justify-center w-9 h-9 rounded-xl text-stone-500 hover:text-stone-800 hover:bg-amber-100 transition-colors"
            @click="mode = 'choose'"
          >
            <svg
              class="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
            >
              <path d="M19 12H5m0 0l7 7m-7-7l7-7" />
            </svg>
          </button>
          <h3 class="text-lg font-black text-stone-800">Rejoindre une salle</h3>
        </div>

        <!-- Prénom -->
        <div>
          <label class="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-2"
            >Ton prénom</label
          >
          <input
            v-model="playerName"
            type="text"
            placeholder="Ex: Florentin"
            maxlength="20"
            class="w-full px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-stone-800 placeholder-stone-400 text-sm font-semibold focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-300/40 transition-colors"
          />
        </div>

        <!-- Code -->
        <div>
          <label class="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-2"
            >Code de la salle</label
          >
          <input
            v-model="joinCode"
            type="text"
            placeholder="ABCD"
            maxlength="4"
            class="w-full px-3.5 py-3 rounded-xl bg-amber-50 border border-amber-200 text-stone-800 placeholder-stone-300 text-2xl font-black tracking-[0.3em] text-center uppercase focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-300/40 transition-colors"
            @keydown.enter="joinRoom"
          />
        </div>

        <p v-if="errorMsg" class="text-xs text-red-400 text-center -mt-2">{{ errorMsg }}</p>

        <button
          class="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 active:scale-[0.97] text-white font-extrabold text-base transition-all duration-150 shadow-lg shadow-teal-300/50"
          @click="joinRoom"
        >
          <svg
            class="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3" />
          </svg>
          Rejoindre
        </button>
      </div>
    </div>
  </div>
</template>
