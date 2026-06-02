<script setup lang="ts">
import { useRoomStore } from '~/stores/room'
import { useSocket } from '~/composables/useSocket'
import { useGameStore } from '~/stores/game'
import { getLocalTheme } from '~/utils/themes'
import type { CardTheme } from '~/utils/skyjo/types'

const route = useRoute()
const router = useRouter()
const roomCode = computed(() => (route.params.code as string).toUpperCase())

useHead({ title: `Salle ${roomCode.value} – Flowjo` })

const roomStore = useRoomStore()
const gameStore = useGameStore()
const {
  isConnected,
  isReconnecting,
  connect,
  disconnect,
  send,
  updateTheme,
  chatMessages,
  sendChat,
} = useSocket()

const localTheme = ref<CardTheme>(getLocalTheme())
const { unlockedThemes, loaded, guardTheme } = useUnlockedThemes()
guardTheme(localTheme)

watch(localTheme, (theme) => {
  updateTheme(roomCode.value, theme)
})

onMounted(() => {
  if (!isConnected.value) connect(roomCode.value)
})
onUnmounted(() => disconnect())

const room = computed(() => roomStore.room)
const isHost = computed(() => roomStore.isHost)
const canStart = computed(() => roomStore.canStart)

const codeCopied = ref(false)
const linkCopied = ref(false)
async function copyLink() {
  const url = `${window.location.origin}/lobby/${roomCode.value}`
  await navigator.clipboard.writeText(url)
  linkCopied.value = true
  setTimeout(() => {
    linkCopied.value = false
  }, 2000)
}

watch(
  () => gameStore.state?.phase,
  (phase) => {
    if (phase && phase !== 'waiting') router.push(`/game/${roomCode.value}`)
  },
)

function setReady() {
  send({ type: 'ready', roomCode: roomCode.value, playerId: roomStore.localPlayerId })
}
function startGame() {
  send({ type: 'start-game', roomCode: roomCode.value, playerId: roomStore.localPlayerId })
}
function addAi(difficulty: 'easy' | 'medium' | 'hard') {
  send({ type: 'add-ai', roomCode: roomCode.value, hostId: roomStore.localPlayerId, difficulty })
}
async function copyCode() {
  await navigator.clipboard.writeText(roomCode.value)
  codeCopied.value = true
  setTimeout(() => {
    codeCopied.value = false
  }, 2000)
}

const difficultyLabel: Record<string, string> = {
  easy: 'Facile',
  medium: 'Moyen',
  hard: 'Difficile',
}
</script>

<template>
  <div class="relative flex flex-col min-h-dvh overflow-hidden">
    <!-- Décor -->
    <div class="absolute inset-0 pointer-events-none overflow-hidden">
      <div class="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-orange-300/20" />
      <div class="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-emerald-300/15" />
    </div>

    <div class="relative flex flex-col gap-5 max-w-sm mx-auto w-full px-4 py-6 min-h-dvh">
      <!-- Header -->
      <div class="flex items-center gap-3">
        <NuxtLink
          to="/lobby"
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
        </NuxtLink>
        <div>
          <h2 class="text-xl font-black text-stone-800">Salle d'attente</h2>
          <p class="text-xs text-stone-500 font-semibold">Partage le code à tes amis</p>
        </div>
      </div>

      <!-- Code -->
      <button
        class="flex items-center justify-between bg-white border border-amber-200 rounded-2xl px-5 py-4 shadow-sm hover:bg-amber-50 active:scale-[0.98] transition-all w-full text-left"
        @click="copyCode"
      >
        <div>
          <div class="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1">
            Code de la salle
          </div>
          <div class="text-3xl font-black tracking-[0.25em] text-orange-500 leading-none">
            {{ roomCode }}
          </div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <svg
            v-if="!codeCopied"
            class="w-5 h-5 text-stone-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
          </svg>
          <svg
            v-else
            class="w-5 h-5 text-emerald-500"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <path d="M20 6L9 17l-5-5" />
          </svg>
          <span
            class="text-xs font-bold"
            :class="codeCopied ? 'text-emerald-500' : 'text-stone-400'"
          >
            {{ codeCopied ? 'Copié !' : 'Copier' }}
          </span>
        </div>
      </button>

      <!-- Lien d'invitation -->
      <button
        class="flex items-center justify-between bg-white border border-stone-200 rounded-2xl px-5 py-3 hover:bg-stone-50 active:scale-[0.98] transition-all w-full text-left"
        @click="copyLink"
      >
        <div class="flex items-center gap-2.5">
          <svg
            class="w-4 h-4 text-stone-500 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
          </svg>
          <span class="text-sm font-bold text-stone-600">{{
            linkCopied ? 'Lien copié !' : "Copier le lien d'invitation"
          }}</span>
        </div>
        <svg
          v-if="!linkCopied"
          class="w-4 h-4 text-stone-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
        </svg>
        <svg
          v-else
          class="w-4 h-4 text-emerald-500"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
        >
          <path d="M20 6L9 17l-5-5" />
        </svg>
      </button>

      <!-- Status connexion -->
      <div
        v-if="isReconnecting"
        class="flex items-center gap-2.5 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-amber-700 text-sm font-semibold"
      >
        <svg
          class="w-4 h-4 animate-spin shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M12 2a10 10 0 0110 10" />
        </svg>
        Reconnexion…
      </div>
      <div
        v-else-if="roomStore.connectionError"
        class="bg-red-50 border border-red-100 rounded-2xl px-4 py-3 text-sm text-red-500 font-semibold"
      >
        {{ roomStore.connectionError }}
      </div>

      <!-- Thème de cartes -->
      <div v-if="room" class="bg-white border border-amber-200 rounded-2xl px-4 py-4 shadow-sm">
        <p class="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-3">
          Mon thème de cartes
        </p>
        <ThemePicker v-model="localTheme" :unlocked-themes="unlockedThemes" />
        <p
          v-if="loaded && unlockedThemes.length < 5"
          class="text-[10px] text-stone-400 text-center mt-2.5"
        >
          Joue des parties pour débloquer de nouveaux thèmes
        </p>
      </div>

      <!-- Joueurs -->
      <div v-if="room" class="flex flex-col gap-3 flex-1">
        <div class="flex items-center justify-between">
          <h3 class="text-xs font-black text-stone-500 uppercase tracking-wider">Joueurs</h3>
          <span class="text-xs font-bold text-stone-400"
            >{{ room.players.length }} / {{ room.settings.maxPlayers }}</span
          >
        </div>

        <div
          v-for="player in room.players"
          :key="player.id"
          class="flex items-center gap-3 bg-white border border-amber-200 rounded-2xl px-4 py-3 shadow-sm"
        >
          <div
            class="w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0"
            :class="player.isAI ? 'bg-teal-50' : 'bg-orange-50'"
          >
            <svg
              v-if="player.isAI"
              class="w-5 h-5 text-teal-500"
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
              class="w-5 h-5 text-orange-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <div class="flex-1 min-w-0">
            <p class="font-extrabold text-stone-800 truncate text-sm">
              {{ player.name }}
              <span
                v-if="player.id === roomStore.localPlayerId"
                class="text-orange-400 ml-1 font-bold"
                >(moi)</span
              >
            </p>
            <p v-if="player.isAI" class="text-xs text-stone-400">
              IA · {{ difficultyLabel[player.aiDifficulty ?? 'medium'] }}
            </p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <svg
              v-if="player.isHost"
              class="w-4 h-4 text-amber-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M2 19l3-9 4 4 3-7 3 7 4-4 3 9H2z" />
            </svg>
            <span
              class="w-2.5 h-2.5 rounded-full transition-colors"
              :class="player.isReady || player.isAI ? 'bg-emerald-400' : 'bg-stone-200'"
            />
          </div>
        </div>

        <!-- Ajouter une IA (hôte seulement) -->
        <div
          v-if="isHost && room.players.length < room.settings.maxPlayers"
          class="bg-white border border-dashed border-stone-200 rounded-2xl px-4 py-3"
        >
          <p class="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2.5">
            Ajouter une IA
          </p>
          <div class="flex gap-2">
            <button
              v-for="diff in ['easy', 'medium', 'hard'] as const"
              :key="diff"
              class="flex-1 py-2 rounded-xl text-xs font-bold transition-all border bg-amber-50 border-amber-200 text-stone-500 hover:bg-amber-100 hover:text-stone-700 active:scale-95"
              @click="addAi(diff)"
            >
              {{ difficultyLabel[diff] }}
            </button>
          </div>
        </div>
      </div>

      <!-- Chargement -->
      <div
        v-else
        class="flex items-center gap-3 text-stone-500 text-sm font-semibold bg-white rounded-2xl border border-amber-200 px-4 py-4 shadow-sm"
      >
        <svg
          class="w-4 h-4 animate-spin shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M12 2a10 10 0 0110 10" />
        </svg>
        Connexion à la salle…
      </div>

      <!-- Chat -->
      <div v-if="room" class="bg-white border border-stone-100 rounded-2xl overflow-hidden">
        <div class="px-4 py-2.5 border-b border-stone-100">
          <p class="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Chat</p>
        </div>
        <!-- Messages -->
        <div class="px-3 py-2 flex flex-col gap-1 min-h-[3rem] max-h-[8rem] overflow-y-auto">
          <p
            v-if="chatMessages.length === 0"
            class="text-xs text-stone-300 font-semibold text-center py-2"
          >
            Aucun message
          </p>
          <div v-for="m in chatMessages" :key="m.id" class="flex items-start gap-1.5 text-xs">
            <span class="font-extrabold text-orange-500 shrink-0 truncate max-w-[6rem]">{{
              m.playerName
            }}</span>
            <span class="text-stone-700">{{ m.message }}</span>
          </div>
        </div>
        <!-- Messages prédéfinis -->
        <div class="px-3 py-2 border-t border-stone-100 flex flex-wrap gap-1.5">
          <button
            v-for="preset in ['Bien joué !', 'Aïe !', 'Gg !', 'Prêt ?', 'À toi !']"
            :key="preset"
            class="px-2.5 py-1 rounded-xl bg-stone-100 hover:bg-orange-100 text-stone-600 hover:text-orange-700 text-[11px] font-semibold transition-colors active:scale-95"
            @click="sendChat(roomCode, preset)"
          >
            {{ preset }}
          </button>
        </div>
      </div>

      <!-- Actions -->
      <div class="mt-auto flex flex-col gap-3 pt-2">
        <!-- Prêt (non-hôte) -->
        <button
          v-if="!isHost && room"
          class="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl font-extrabold text-base transition-all duration-150 active:scale-[0.97]"
          :class="
            roomStore.localRoomPlayer?.isReady
              ? 'bg-emerald-50 border-2 border-emerald-400 text-emerald-600'
              : 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-lg shadow-orange-300/50'
          "
          @click="setReady"
        >
          <svg
            class="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <path d="M20 6L9 17l-5-5" />
          </svg>
          {{ roomStore.localRoomPlayer?.isReady ? 'Prêt !' : 'Je suis prêt' }}
        </button>

        <!-- Lancer (hôte) -->
        <button
          v-if="isHost"
          class="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl font-extrabold text-base transition-all duration-150 active:scale-[0.97] bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-lg shadow-orange-300/50 disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
          :disabled="!canStart"
          @click="startGame"
        >
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
          Lancer la partie
        </button>

        <p v-if="isHost && !canStart" class="text-xs text-stone-400 text-center font-semibold">
          Il faut au moins 2 joueurs, tous prêts
        </p>
      </div>
    </div>
  </div>
</template>
