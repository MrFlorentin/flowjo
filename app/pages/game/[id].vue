<script setup lang="ts">
import { useGameStore } from '~/stores/game'
import type { GameAction } from '~/utils/skyjo/types'

useHead({ title: 'Partie – Flowjo' })

const router = useRouter()
const gameStore = useGameStore()
const { playFlip, playBell, playVictory } = useSound()
const state = computed(() => gameStore.state)

async function fireConfetti() {
  if (!import.meta.client) return
  const { default: confetti } = await import('canvas-confetti')
  confetti({ particleCount: 160, spread: 90, origin: { y: 0.6 } })
}

onMounted(() => {
  if (!state.value) router.replace('/')
})

const localId = computed(() => gameStore.localPlayerId)
const currentPlayer = computed(() => gameStore.currentPlayer)
const isLocalTurn = computed(() => gameStore.isLocalPlayerTurn)
const topDiscard = computed(() => gameStore.topDiscard)
const drawnCard = computed(() => state.value?.drawnCard ?? null)
const phase = computed(() => state.value?.phase)

const canDrawDeck = computed(
  () =>
    isLocalTurn.value &&
    !drawnCard.value &&
    (phase.value === 'playing' || phase.value === 'last-round'),
)
const canTakeDiscard = computed(
  () =>
    isLocalTurn.value &&
    !drawnCard.value &&
    !!topDiscard.value &&
    (phase.value === 'playing' || phase.value === 'last-round'),
)

const opponents = computed(() => state.value?.players.filter((p) => p.id !== localId.value) ?? [])
const localPlayer = computed(() => state.value?.players.find((p) => p.id === localId.value) ?? null)

// ── Message d'action contextuel ──
const actionHint = computed(() => {
  if (!state.value) return null
  const s = state.value
  if (s.phase === 'initial-flip') {
    // Pendant initial-flip le joueur local peut toujours agir (pas de notion de tour)
    const done = s.initialFlipsDone[localId.value!] ?? 0
    if (done < 2) return `Retourne ${2 - done} carte${done === 1 ? '' : 's'}`
    return null
  }
  if (!isLocalTurn.value) return null
  if (!drawnCard.value) return 'Pioche une carte ou prends la défausse'
  if (s.drawnFrom === 'deck') return 'Échange avec une carte · ou · défausse + retourne une cachée'
  return 'Échange la carte prise avec une de tes cartes'
})

const waitingFor = computed(() => {
  if (!state.value) return null
  const s = state.value
  if (s.phase === 'initial-flip') {
    // Afficher un message d'attente seulement si le joueur local a déjà retourné ses 2 cartes
    const localDone = s.initialFlipsDone[localId.value!] ?? 0
    if (localDone < 2) return null
    return 'En attente des autres joueurs…'
  }
  if (isLocalTurn.value) return null
  const cp = currentPlayer.value
  if (!cp) return null
  return `${cp.isAI ? '[IA] ' : ''}${cp.name} joue…`
})

// ── Interaction carte ──
const pendingSwapIndex = ref<number | null>(null)
const showSwapChoice = ref(false)
const choiceCardIndex = ref<number | null>(null)

function onCardClick(playerId: string, cardIndex: number) {
  if (!state.value || playerId !== localId.value) return
  const s = state.value

  if (s.phase === 'initial-flip') {
    dispatch({ type: 'initial-flip', playerId, cardIndex })
    return
  }
  if (!drawnCard.value) return

  const card = s.players.find((p) => p.id === playerId)?.hand[cardIndex]
  if (!card || (card as any).removed) return

  // Si carte cachée + depuis deck → choix : swap ou discard+flip
  if (!card.faceUp && s.drawnFrom === 'deck') {
    choiceCardIndex.value = cardIndex
    showSwapChoice.value = true
  } else {
    dispatch({ type: 'swap-card', playerId, cardIndex })
  }
}

function confirmSwap() {
  if (choiceCardIndex.value === null) return
  dispatch({ type: 'swap-card', playerId: localId.value!, cardIndex: choiceCardIndex.value })
  showSwapChoice.value = false
  choiceCardIndex.value = null
}

function confirmFlip() {
  if (choiceCardIndex.value === null) return
  dispatch({
    type: 'discard-drawn-flip',
    playerId: localId.value!,
    cardIndex: choiceCardIndex.value,
  })
  showSwapChoice.value = false
  choiceCardIndex.value = null
}

function dispatch(action: GameAction) {
  playFlip()
  gameStore.dispatch(action)
}

function nextRound() {
  playFlip()
  gameStore.nextRound()
}
function goHome() {
  gameStore.reset()
  router.push('/')
}

// ── Rejouer ──
function goReplay() {
  // Capturer les valeurs AVANT le reset
  const s = state.value
  const lp = localPlayer.value
  const allOthersAI = !!(s && lp && s.players.filter((p) => p.id !== lp.id).every((p) => p.isAI))
  gameStore.reset()
  router.push(allOthersAI ? '/solo' : '/lobby')
}

// ── Partager le score ──
const shareMessage = computed(() => {
  if (!localPlayer.value) return ''
  return `J'ai terminé une partie Skyjo avec ${localPlayer.value.totalScore} pts sur Flowjo ! flowjo.app`
})
const shareDone = ref(false)
async function shareScore() {
  const text = shareMessage.value
  if (navigator.share) {
    try {
      await navigator.share({ text })
    } catch {
      /* annulé */
    }
  } else {
    await navigator.clipboard.writeText(text)
    shareDone.value = true
    setTimeout(() => {
      shareDone.value = false
    }, 2000)
  }
}

// ── Son au début de chaque tour ──
watch(
  () => state.value?.currentPlayerIndex,
  () => {
    if (isLocalTurn.value && (phase.value === 'playing' || phase.value === 'last-round')) {
      playBell()
    }
  },
)

// ── Sauvegarde du score quand la partie se termine ──
const { isAuthenticated } = useAuth()
const scoreSaved = ref(false)

// Délai avant d'afficher la popup de scoring (pour laisser voir les cartes révélées)
const showScoringOverlay = ref(false)
let scoringTimer: ReturnType<typeof setTimeout> | null = null

watch(phase, (newPhase) => {
  if (newPhase === 'scoring' || newPhase === 'ended') {
    scoringTimer = setTimeout(() => {
      showScoringOverlay.value = true
    }, 2500)
  } else {
    if (scoringTimer) {
      clearTimeout(scoringTimer)
      scoringTimer = null
    }
    showScoringOverlay.value = false
  }
})

watch(phase, async (newPhase) => {
  if (newPhase !== 'ended' || scoreSaved.value) return
  if (!state.value || !localPlayer.value) return

  // Confettis et son de victoire
  if (gameStore.winner?.id === localId.value) {
    playVictory()
    fireConfetti()
  }

  if (!isAuthenticated.value) {
    scoreSaved.value = true
    return
  }

  scoreSaved.value = true
  const s = state.value
  const lp = localPlayer.value
  const allOthersAI = s.players.filter((p) => p.id !== lp.id).every((p) => p.isAI)

  try {
    await $fetch('/api/games', {
      method: 'POST',
      body: {
        totalScore: lp.totalScore,
        isWinner: gameStore.winner?.id === lp.id,
        rounds: s.round,
        gameMode: allOthersAI ? 'solo' : 'online',
      },
    })
  } catch {
    // Score non sauvegardé — silencieux pour ne pas gêner l'UX
  }
})
</script>

<template>
  <div v-if="state" class="relative flex flex-col h-dvh overflow-hidden bg-amber-50">
    <!-- Décor de fond (même vibe que l'accueil) -->
    <div class="absolute inset-0 pointer-events-none overflow-hidden">
      <div class="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-orange-300/20" />
      <div class="absolute -bottom-16 -left-16 w-64 h-64 rounded-full bg-teal-300/15" />
      <div class="absolute top-1/2 right-1/4 w-20 h-20 rounded-full bg-rose-300/15" />
    </div>

    <!-- ── Header ── -->
    <header
      class="relative flex items-center justify-between px-4 py-2.5 border-b border-amber-200 shrink-0 bg-white/70"
    >
      <button
        class="flex items-center justify-center w-8 h-8 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-amber-100 transition-colors"
        @click="goHome"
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
      <div class="flex items-center gap-2">
        <span class="text-sm font-extrabold text-stone-700">Manche {{ state.round }}</span>
        <Transition name="badge">
          <span
            v-if="phase === 'last-round'"
            class="flex items-center gap-1 text-[10px] font-extrabold text-orange-600 bg-orange-100 border border-orange-300 px-1.5 py-0.5 rounded-full"
            ><svg
              class="w-3 h-3"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
            Dernier tour</span
          >
        </Transition>
      </div>
      <div class="w-8" />
    </header>

    <!-- ── Adversaires (scrollable) ── -->
    <div class="relative flex gap-2 px-2 py-2 overflow-x-auto shrink-0">
      <PlayerBoard
        v-for="player in opponents"
        :key="player.id"
        :player="player"
        :is-current-turn="currentPlayer?.id === player.id"
        :is-local="false"
        @card-click="(idx) => onCardClick(player.id, idx)"
      />
    </div>

    <!-- ── Zone centrale : piles + message ── -->
    <div class="flex flex-col items-center justify-center gap-3 flex-1 px-4 min-h-0">
      <!-- Message d'attente / d'action -->
      <div class="flex items-center justify-center">
        <Transition name="hint" mode="out-in">
          <div
            v-if="actionHint"
            key="action"
            class="flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-100 border border-orange-300 shadow-sm"
          >
            <span class="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse shrink-0" />
            <span class="text-xs font-extrabold text-orange-600">{{ actionHint }}</span>
          </div>
          <div
            v-else-if="waitingFor"
            key="wait"
            class="text-xs text-stone-400 italic font-semibold"
          >
            {{ waitingFor }}
          </div>
          <div v-else key="empty" class="h-7" />
        </Transition>
      </div>

      <!-- Pioche (ou carte en main) + Défausse — affichées côte à côte -->
      <div class="flex items-end gap-8 justify-center">
        <!-- Slot gauche : carte en main OU pioche -->
        <div class="flex flex-col items-center gap-1.5">
          <Transition name="pop" mode="out-in">
            <!-- Carte piochée (en main) -->
            <div
              v-if="drawnCard && isLocalTurn"
              key="drawn"
              class="ring-2 ring-orange-400/80 ring-offset-2 ring-offset-amber-50 rounded-2xl"
            >
              <GameCard :card="drawnCard" size="md" :joker-hidden="true" />
            </div>
            <!-- Pioche avec empilement -->
            <div v-else key="deck" class="relative">
              <div class="absolute top-1 left-1 w-12 h-[72px] rounded-2xl bg-stone-200/80" />
              <div class="absolute top-0.5 left-0.5 w-12 h-[72px] rounded-2xl bg-amber-100" />
              <button
                class="relative w-12 h-[72px] rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all duration-150 font-bold shadow-md"
                :class="
                  canDrawDeck
                    ? 'bg-white border-2 border-orange-400 cursor-pointer hover:border-orange-500 hover:scale-105 active:scale-95 shadow-orange-100'
                    : 'bg-stone-100 border border-stone-200 opacity-50 cursor-not-allowed'
                "
                :disabled="!canDrawDeck"
                @click="canDrawDeck && dispatch({ type: 'draw-from-deck', playerId: localId! })"
              >
                <svg
                  class="w-5 h-5"
                  :class="canDrawDeck ? 'text-orange-500' : 'text-stone-300'"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M4 6h16v2H4zm2 5h12v2H6zm3 5h6v2H9z" />
                </svg>
                <span
                  class="text-[10px] font-extrabold tabular-nums"
                  :class="canDrawDeck ? 'text-orange-500' : 'text-stone-300'"
                  >{{ state.deck.length }}</span
                >
              </button>
            </div>
          </Transition>
          <span class="text-[10px] font-bold text-stone-400 uppercase tracking-wide">
            {{ drawnCard && isLocalTurn ? 'En main' : 'Pioche' }}
          </span>
        </div>

        <!-- Défausse -->
        <div class="flex flex-col items-center gap-1.5">
          <div
            class="transition-all duration-150"
            :class="canTakeDiscard ? 'cursor-pointer' : ''"
            @click="canTakeDiscard && dispatch({ type: 'draw-from-discard', playerId: localId! })"
          >
            <GameCard
              v-if="topDiscard"
              :card="topDiscard"
              :interactive="canTakeDiscard"
              :highlighted="canTakeDiscard"
              size="md"
            />
            <div
              v-else
              class="w-12 h-[72px] rounded-2xl border-2 border-dashed border-stone-300 opacity-50"
            />
          </div>
          <span class="text-[10px] font-bold text-stone-400 uppercase tracking-wide">Défausse</span>
        </div>
      </div>
    </div>

    <!-- ── Joueur local (en bas) ── -->
    <div v-if="localPlayer" class="shrink-0 px-2 pb-[max(8px,env(safe-area-inset-bottom))]">
      <PlayerBoard
        :player="localPlayer"
        :is-current-turn="isLocalTurn"
        :is-local="true"
        show-actions
        @card-click="(idx) => onCardClick(localId!, idx)"
      />
    </div>
  </div>

  <!-- Loading -->
  <div v-else class="flex items-center justify-center h-dvh">
    <div class="flex flex-col items-center gap-3">
      <div
        class="w-8 h-8 border-2 border-orange-400 border-t-transparent rounded-full animate-spin"
      />
      <span class="text-sm text-stone-500 font-semibold">Chargement…</span>
    </div>
  </div>

  <!-- ── Modal choix swap/flip ── -->
  <Transition name="fade">
    <div
      v-if="showSwapChoice"
      class="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-end justify-center z-50 p-4"
      @click.self="showSwapChoice = false; choiceCardIndex = null"
    >
      <div
        class="bg-white border border-amber-200 rounded-2xl p-5 w-full max-w-sm flex flex-col gap-2.5 mb-4 shadow-xl shadow-stone-200/80"
      >
        <p class="text-sm text-center text-stone-700 font-extrabold mb-1">Que veux-tu faire ?</p>
        <button
          class="flex items-center gap-3 px-4 py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-400 hover:to-rose-400 active:scale-[0.97] transition-all text-white font-extrabold text-sm shadow-md shadow-orange-200/60"
          @click="confirmSwap"
        >
          <svg
            class="w-4 h-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
          </svg>
          Échanger les deux cartes
        </button>
        <button
          class="flex items-center gap-3 px-4 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 active:scale-[0.97] transition-all text-white font-extrabold text-sm shadow-md shadow-teal-200/60"
          @click="confirmFlip"
        >
          <svg
            class="w-4 h-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path
              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
            />
          </svg>
          Défausser + révéler une cachée
        </button>
        <button
          class="text-stone-400 hover:text-stone-600 text-sm py-1.5 transition-colors font-semibold"
            @click="showSwapChoice = false; choiceCardIndex = null"
        >
          Annuler
        </button>
      </div>
    </div>
  </Transition>

  <!-- ── Overlay scoring / fin ── -->
  <Transition name="fade">
    <div
      v-if="showScoringOverlay"
      class="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <div
        class="bg-white border border-amber-200 rounded-2xl p-6 w-full max-w-sm flex flex-col gap-4 shadow-xl shadow-stone-200/80"
      >
        <h2
          class="text-xl font-black text-center text-stone-800 flex items-center justify-center gap-2"
        >
          <svg
            v-if="phase === 'ended'"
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
          <svg
            v-else
            class="w-5 h-5 text-stone-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <line x1="18" y1="20" x2="18" y2="10" />
            <line x1="12" y1="20" x2="12" y2="4" />
            <line x1="6" y1="20" x2="6" y2="14" />
          </svg>
          {{ phase === 'ended' ? 'Partie terminée !' : 'Fin de manche' }}
        </h2>

        <ScoreBoard :state="state" :local-player-id="localId!" />

        <div
          v-if="phase === 'ended' && gameStore.winner"
          class="text-center text-sm text-stone-500 font-semibold"
        >
          Gagnant :
          <span class="font-extrabold text-orange-500">{{ gameStore.winner.name }}</span> ·
          <span class="font-extrabold text-stone-800">{{ gameStore.winner.totalScore }}</span> pts
        </div>

        <div class="flex gap-2">
          <UButton
            v-if="phase === 'scoring'"
            block
            icon="i-heroicons-arrow-right"
            label="Manche suivante"
            @click="nextRound"
          />
          <UButton
            v-if="phase === 'ended'"
            block
            icon="i-heroicons-arrow-path"
            label="Rejouer"
            @click="goReplay"
          />
          <UButton
            block
            :variant="phase === 'scoring' ? 'outline' : 'solid'"
            color="neutral"
            icon="i-heroicons-home"
            label="Accueil"
            @click="goHome"
          />
        </div>

        <!-- Partager le score -->
        <button
          v-if="phase === 'ended'"
          class="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl border border-stone-200 hover:bg-stone-50 text-stone-500 text-sm font-semibold transition-colors"
          @click="shareScore"
        >
          <svg
            class="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
          {{ shareDone ? 'Copié !' : 'Partager mon score' }}
        </button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.pop-enter-active {
  animation: pop-in 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.pop-leave-active {
  animation: pop-in 0.15s ease reverse;
}
@keyframes pop-in {
  from {
    transform: scale(0.5) translateY(10px);
    opacity: 0;
  }
  to {
    transform: scale(1) translateY(0);
    opacity: 1;
  }
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.hint-enter-active,
.hint-leave-active {
  transition:
    opacity 0.15s,
    transform 0.15s;
}
.hint-enter-from,
.hint-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
.badge-enter-active,
.badge-leave-active {
  transition:
    opacity 0.2s,
    transform 0.2s;
}
.badge-enter-from,
.badge-leave-to {
  opacity: 0;
  transform: scale(0.8);
}
</style>
