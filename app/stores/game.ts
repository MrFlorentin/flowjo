import { defineStore } from 'pinia'
import type { GameState, GameAction, Player } from '~/utils/skyjo/types'
import { applyAction, createInitialState, startNewRound, getWinner } from '~/utils/skyjo/engine'
import type { GameMode } from '~/utils/skyjo/types'
import { computeAiAction } from '~/utils/skyjo/ai'

export const useGameStore = defineStore('game', () => {
  const state = ref<GameState | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Identifiant du joueur local (humain)
  const localPlayerId = ref<string | null>(null)

  // Réactions IA : playerId → emoji affiché
  const aiReactions = reactive<Record<string, string>>({})
  const reactionTimers: Record<string, ReturnType<typeof setTimeout>> = {}

  function setAiReaction(playerId: string, emoji: string) {
    aiReactions[playerId] = emoji
    if (reactionTimers[playerId]) clearTimeout(reactionTimers[playerId])
    reactionTimers[playerId] = setTimeout(() => {
      delete aiReactions[playerId]
    }, 2200)
  }

  function evaluateAiReaction(before: GameState, action: GameAction, after: GameState) {
    const { playerId } = action
    const pb = before.players.find((p) => p.id === playerId)
    const pa = after.players.find((p) => p.id === playerId)
    if (!pb || !pa) return

    // Colonne supprimée → fête !
    const removedBefore = pb.hand.filter((c) => (c as any).removed).length
    const removedAfter = pa.hand.filter((c) => (c as any).removed).length
    if (removedAfter > removedBefore) {
      setAiReaction(playerId, 'combo')
      return
    }

    // A déclenché le dernier tour
    if (pa.hasFinishedRound && !pb.hasFinishedRound) {
      setAiReaction(playerId, 'done')
      return
    }

    // Vient de piocher dans la pioche — seulement les valeurs marquantes
    if (action.type === 'draw-from-deck' && after.drawnCard) {
      const v = after.drawnCard.value
      if (v === 12) setAiReaction(playerId, 'bad')
      else if (v >= 10) setAiReaction(playerId, 'bad')
      else if (v === -2) setAiReaction(playerId, 'nice')
      else if (v === -1) setAiReaction(playerId, 'nice')
      else if (v === 0) setAiReaction(playerId, 'ok')
      // valeurs 1–9 : pas de réaction, c'est banal
      return
    }

    // Vient de prendre la défausse
    if (action.type === 'draw-from-discard' && after.drawnCard) {
      const v = after.drawnCard.value
      if (v <= -1) setAiReaction(playerId, 'nice')
      else if (v === 0) setAiReaction(playerId, 'ok')
      else if (v <= 3) setAiReaction(playerId, 'ok')
      return
    }

    // Résultat après avoir vu la carte piochée
    if ((action.type === 'swap-card' || action.type === 'discard-drawn-flip') && before.drawnCard) {
      const v = before.drawnCard.value
      if (v === 12) setAiReaction(playerId, 'bad')
      else if (v >= 10) setAiReaction(playerId, 'bad')
      else if (v <= -1) setAiReaction(playerId, 'nice')
      else if (action.type === 'discard-drawn-flip' && v >= 5) setAiReaction(playerId, 'meh')
    }
  }

  // ──────────────────────────────────────────────
  //  Computed
  // ──────────────────────────────────────────────

  const currentPlayer = computed(() =>
    state.value ? state.value.players[state.value.currentPlayerIndex] : null,
  )

  const localPlayer = computed(
    () => state.value?.players.find((p) => p.id === localPlayerId.value) ?? null,
  )

  const isLocalPlayerTurn = computed(() => currentPlayer.value?.id === localPlayerId.value)

  const topDiscard = computed(() => state.value?.discardPile.at(-1) ?? null)

  const winner = computed(() => (state.value ? getWinner(state.value) : null))

  // ──────────────────────────────────────────────
  //  Actions
  // ──────────────────────────────────────────────

  /** Initialise une partie solo ou multijoueur local. */
  function initGame(
    players: Pick<Player, 'id' | 'name' | 'isAI' | 'aiDifficulty'>[],
    localId: string,
    maxScore = 100,
    mode: GameMode = 'classic',
  ) {
    const id = crypto.randomUUID()
    state.value = createInitialState(id, players, maxScore, mode)
    localPlayerId.value = localId
    // Déclencher les flips initiaux des IA dès le démarrage
    triggerAiIfNeeded()
  }

  /** Applique une action et, si le prochain joueur est une IA, joue automatiquement. */
  function dispatch(action: GameAction) {
    if (!state.value) return
    state.value = applyAction(state.value, action)
    triggerAiIfNeeded()
  }

  /** Démarre la prochaine manche. */
  function nextRound() {
    if (!state.value) return
    state.value = startNewRound(state.value)
    triggerAiIfNeeded()
  }

  /** Applique directement un état reçu via WebSocket. */
  function setRemoteState(newState: GameState) {
    state.value = newState
    // Pas d'IA en multijoueur réseau
  }

  function reset() {
    state.value = null
    localPlayerId.value = null
    error.value = null
  }

  // ──────────────────────────────────────────────
  //  IA loop
  // ──────────────────────────────────────────────

  let aiTimer: ReturnType<typeof setTimeout> | null = null

  function triggerAiIfNeeded() {
    if (!state.value) return
    const s = state.value

    // ── Phase initiale : tous les joueurs retournent 2 cartes en parallèle ──
    if (s.phase === 'initial-flip') {
      // Trouver le premier joueur IA qui n'a pas encore retourné 2 cartes
      const aiToFlip = s.players.find((p) => p.isAI && (s.initialFlipsDone[p.id] ?? 0) < 2)
      if (!aiToFlip) return
      const delay =
        aiToFlip.aiDifficulty === 'easy' ? 400 : aiToFlip.aiDifficulty === 'hard' ? 900 : 650
      if (aiTimer) clearTimeout(aiTimer)
      aiTimer = setTimeout(() => {
        if (!state.value) return
        const stateBefore = state.value
        const action = computeAiAction(state.value, aiToFlip.id)
        dispatch(action)
        if (state.value) evaluateAiReaction(stateBefore, action, state.value)
      }, delay)
      return
    }

    // ── Phase normale / dernier tour ──
    const cp = s.players[s.currentPlayerIndex]
    if (!cp?.isAI) return
    if (s.phase !== 'playing' && s.phase !== 'last-round') return

    const delay = cp.aiDifficulty === 'easy' ? 600 : cp.aiDifficulty === 'hard' ? 1800 : 1100
    if (aiTimer) clearTimeout(aiTimer)
    aiTimer = setTimeout(() => {
      if (!state.value) return
      const stateBefore = state.value
      const action = computeAiAction(state.value)
      dispatch(action)
      if (state.value) evaluateAiReaction(stateBefore, action, state.value)
    }, delay)
  }

  return {
    state,
    isLoading,
    error,
    localPlayerId,
    aiReactions,
    currentPlayer,
    localPlayer,
    isLocalPlayerTurn,
    topDiscard,
    winner,
    initGame,
    dispatch,
    nextRound,
    setRemoteState,
    reset,
  }
})
